import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { users, userSettings } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { generateToken } from '../middleware/auth.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128)
});

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export const googleAuthSchema = z.object({
  credential: z.string().min(10, 'Google ID token credential is required')
});

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt
  };
}

export async function registerUser(req, res) {
  const { db, isPostgres } = getDb();
  const { name, email, password } = req.body;
  const normalizedEmail = email.toLowerCase();

  try {
    const existing = await db.select().from(users).where(eq(users.email, normalizedEmail));
    if (existing && existing.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const userValues = {
      name,
      email: normalizedEmail,
      passwordHash,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
    };
    if (isPostgres) {
      const now = new Date();
      userValues.createdAt = now;
      userValues.updatedAt = now;
    }

    const inserted = await db.insert(users).values(userValues).returning();
    const newUser = inserted[0];

    await db.insert(userSettings).values({
      userId: newUser.id,
      studyHoursPerDay: 4,
      preferredStudyTime: 'Morning',
      learningStyle: 'Visual',
      theme: 'dark'
    });

    const token = generateToken({ id: newUser.id, email: newUser.email, name: newUser.name });

    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: sanitizeUser(newUser)
    });
  } catch (err) {
    console.error('Registration Error:', err);
    return res.status(500).json({ error: 'Server error during registration.' });
  }
}

export async function loginUser(req, res) {
  const { db } = getDb();
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase();

  try {
    const userRes = await db.select().from(users).where(eq(users.email, normalizedEmail));
    const user = userRes[0];

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken({ id: user.id, email: user.email, name: user.name });

    return res.json({
      message: 'Login successful',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({ error: 'Server error during login.' });
  }
}

/**
 * Verifies a Google Identity Services ID token with Google's OAuth2 tokeninfo endpoint,
 * enforces verified email and audience (when GOOGLE_CLIENT_ID is configured),
 * and issues a signed application JWT.
 */
export async function googleAuth(req, res) {
  const { db, isPostgres } = getDb();
  const { credential } = req.body;

  try {
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );

    if (!verifyRes.ok) {
      return res.status(401).json({ error: 'Google token verification failed.' });
    }

    const payload = await verifyRes.json();

    if (process.env.GOOGLE_CLIENT_ID && payload.aud !== process.env.GOOGLE_CLIENT_ID) {
      return res.status(401).json({ error: 'Google token audience mismatch.' });
    }

    const isEmailVerified = payload.email_verified === true || payload.email_verified === 'true';
    if (!payload.email || !isEmailVerified) {
      return res.status(401).json({ error: 'Google account email is not verified.' });
    }

    const normalizedEmail = payload.email.toLowerCase();
    const displayName = payload.name || normalizedEmail.split('@')[0];
    const avatarUrl =
      payload.picture ||
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayName)}`;

    const existingRes = await db.select().from(users).where(eq(users.email, normalizedEmail));
    let user = existingRes[0];

    if (!user) {
      // Generate a high-entropy random password hash for OAuth-only accounts
      const randomSecret = crypto.randomBytes(32).toString('hex');
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(randomSecret, salt);

      const userValues = {
        name: displayName,
        email: normalizedEmail,
        passwordHash,
        avatarUrl
      };
      if (isPostgres) {
        const now = new Date();
        userValues.createdAt = now;
        userValues.updatedAt = now;
      }

      const inserted = await db.insert(users).values(userValues).returning();
      user = inserted[0];

      await db.insert(userSettings).values({
        userId: user.id,
        studyHoursPerDay: 4,
        preferredStudyTime: 'Morning',
        learningStyle: 'Visual',
        theme: 'dark'
      });
    }

    const token = generateToken({ id: user.id, email: user.email, name: user.name });

    return res.json({
      message: 'Google Sign-In successful',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Google Auth Error:', err);
    return res.status(500).json({ error: 'Failed to authenticate with Google.' });
  }
}

export async function getCurrentUser(req, res) {
  const { db } = getDb();
  try {
    const userRes = await db.select().from(users).where(eq(users.id, req.user.id));
    const user = userRes[0];

    if (!user) {
      return res.status(401).json({ error: 'User account no longer exists.' });
    }

    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, user.id));

    return res.json({
      user: sanitizeUser(user),
      settings: settingsRes[0] || {
        studyHoursPerDay: 4,
        preferredStudyTime: 'Morning',
        learningStyle: 'Visual',
        theme: 'dark'
      }
    });
  } catch (err) {
    console.error('Get Current User Error:', err);
    return res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
}
