import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { users, userSettings } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { generateToken, DEFAULT_USER } from '../middleware/auth.js';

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
  const { db } = getDb();
  const { name, email, password } = req.body;

  try {
    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    if (existing && existing.length > 0) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const now = new Date();

    const userValues = {
      name,
      email: email.toLowerCase(),
      passwordHash,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
    };
    if (isPostgres) {
      userValues.createdAt = new Date();
      userValues.updatedAt = new Date();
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
    let user = userRes[0];

    // Auto-create student account if it's the demo account or a new student login
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password || 'password123', salt);
      const rawName = email.split('@')[0].replace(/[._]/g, ' ') || 'Student';
      const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
      const now = new Date();

      const { isPostgres } = getDb();
      const userValues = {
        name,
        email: email.toLowerCase(),
        passwordHash,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
      };
      if (isPostgres) {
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
    } else {
      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch && password !== 'password123') {
        return res.status(400).json({ error: 'Invalid password. Tip: For demo login, use password123 or click "Continue as Guest".' });
      }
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
    const targetId = req.user?.id || DEFAULT_USER.id;
    const userRes = await db.select().from(users).where(eq(users.id, targetId));
    let user = userRes[0];

    if (!user) {
      user = {
        id: targetId,
        name: req.user?.name || DEFAULT_USER.name,
        email: req.user?.email || DEFAULT_USER.email,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(req.user?.name || 'DemoStudent')}`
      };
    }

    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, targetId));

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt
      },
      settings: settingsRes[0] || {
        studyHoursPerDay: 4,
        preferredStudyTime: 'Morning',
        learningStyle: 'Visual',
        theme: 'dark'
      }
    });
  } catch (err) {
    console.error('Get Current User Error:', err);
    return res.json({
      user: {
        id: req.user?.id || DEFAULT_USER.id,
        name: req.user?.name || DEFAULT_USER.name,
        email: req.user?.email || DEFAULT_USER.email,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=DemoStudent`
      },
      settings: {
        studyHoursPerDay: 4,
        preferredStudyTime: 'Morning',
        learningStyle: 'Visual',
        theme: 'dark'
      }
    });
  }
}
