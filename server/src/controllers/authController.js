import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { users, userSettings } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { generateToken } from '../middleware/auth.js';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export async function registerUser(req, res) {
  const { db, isPostgres } = getDb();
  const { name, email, password } = req.body;

  try {
    // Check existing user
    let existingUser;
    if (isPostgres) {
      const res = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
      existingUser = res[0];
    } else {
      const res = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
      existingUser = res[0];
    }

    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let newUser;
    const now = new Date();
    if (isPostgres) {
      const inserted = await db.insert(users).values({
        name,
        email: email.toLowerCase(),
        passwordHash,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
        createdAt: now,
        updatedAt: now
      }).returning();
      newUser = inserted[0];

      await db.insert(userSettings).values({
        userId: newUser.id,
        studyHoursPerDay: 4,
        preferredStudyTime: 'Morning',
        learningStyle: 'Visual',
        theme: 'dark'
      });
    } else {
      const inserted = await db.insert(users).values({
        name,
        email: email.toLowerCase(),
        passwordHash,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
        createdAt: now,
        updatedAt: now
      }).returning();
      newUser = inserted[0];

      await db.insert(userSettings).values({
        userId: newUser.id,
        studyHoursPerDay: 4,
        preferredStudyTime: 'Morning',
        learningStyle: 'Visual',
        theme: 'dark'
      });
    }

    const token = generateToken({ id: newUser.id, email: newUser.email, name: newUser.name });

    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatarUrl: newUser.avatarUrl
      }
    });
  } catch (err) {
    console.error('Registration Error:', err);
    return res.status(500).json({ error: 'Server error during registration.' });
  }
}

export async function loginUser(req, res) {
  const { db } = getDb();
  const { email, password } = req.body;

  try {
    const userRes = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    const user = userRes[0];

    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken({ id: user.id, email: user.email, name: user.name });

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl
      }
    });
  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({ error: 'Server error during login.' });
  }
}

export async function getCurrentUser(req, res) {
  const { db } = getDb();
  try {
    const userRes = await db.select().from(users).where(eq(users.id, req.user.id));
    const user = userRes[0];
    if (!user) return res.status(404).json({ error: 'User not found' });

    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, req.user.id));

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt
      },
      settings: settingsRes[0] || {}
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
}
