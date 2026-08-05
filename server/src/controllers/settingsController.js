import { getDb } from '../db/index.js';
import { userSettings } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

export const updateSettingsSchema = z.object({
  studyHoursPerDay: z.number().min(1).max(16).optional(),
  preferredStudyTime: z.string().optional(),
  learningStyle: z.string().optional(),
  notificationsEnabled: z.boolean().optional(),
  theme: z.string().optional(),
  geminiApiKey: z.string().optional().nullable()
});

export async function getSettings(req, res) {
  const { db } = getDb();
  try {
    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, req.user.id));
    if (!settingsRes[0]) {
      const created = await db.insert(userSettings).values({ userId: req.user.id }).returning();
      return res.json(created[0]);
    }
    return res.json(settingsRes[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch settings.' });
  }
}

export async function updateSettings(req, res) {
  const { db } = getDb();
  try {
    const existing = await db.select().from(userSettings).where(eq(userSettings.userId, req.user.id));
    
    let updated;
    if (!existing[0]) {
      updated = await db.insert(userSettings).values({
        userId: req.user.id,
        ...req.body
      }).returning();
    } else {
      updated = await db.update(userSettings)
        .set(req.body)
        .where(eq(userSettings.userId, req.user.id))
        .returning();
    }

    return res.json(updated[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update settings.' });
  }
}
