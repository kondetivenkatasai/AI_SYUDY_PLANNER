import { z } from 'zod';
import { getDb } from '../db/index.js';
import { studyPlans, studySessions, subjects, topics, userSettings } from '../db/schema.js';
import { eq, and, gte, lte } from 'drizzle-orm';
import { generateStudyPlan } from '../services/geminiService.js';

export const generatePlanSchema = z.object({
  title: z.string().optional().default('AI Exam Prep Plan'),
  targetExamDate: z.string().optional().nullable(),
  dailyHours: z.number().min(1).max(16).optional().default(4),
});

export const updateSessionSchema = z.object({
  status: z.enum(['Pending', 'Completed', 'Skipped']),
  notes: z.string().optional().nullable()
});

export async function generatePlan(req, res) {
  const { db } = getDb();
  const userId = req.user.id;

  try {
    // 1. Fetch user settings for API Key & preferences
    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    const settings = settingsRes[0] || {};

    // 2. Fetch user subjects and topics
    const userSubjects = await db.select().from(subjects).where(eq(subjects.userId, userId));
    const userTopics = await db.select().from(topics).where(eq(topics.userId, userId));

    if (userSubjects.length === 0) {
      return res.status(400).json({
        error: 'Please add at least one Subject and Topic before generating an AI Study Plan.'
      });
    }

    // 3. Call Gemini AI service
    const planResult = await generateStudyPlan({
      examDate: req.body.targetExamDate,
      dailyHours: req.body.dailyHours || settings.studyHoursPerDay || 4,
      subjects: userSubjects,
      topics: userTopics,
      learningStyle: settings.learningStyle || 'Visual',
      customApiKey: settings.geminiApiKey
    });

    // 4. Save Study Plan to DB
    const insertedPlan = await db.insert(studyPlans).values({
      userId,
      title: req.body.title || 'AI Master Study Plan',
      targetExamDate: req.body.targetExamDate || null,
      dailyHours: req.body.dailyHours || 4,
      aiStrategySummary: planResult.strategySummary
    }).returning();

    const planId = insertedPlan[0].id;

    // 5. Save Study Sessions to DB
    const sessionsToInsert = [];
    for (const sess of planResult.sessions) {
      // Find matching subject & topic ID if available
      const matchedSubject = userSubjects.find(s => s.name.toLowerCase().includes(sess.subjectName.toLowerCase())) || userSubjects[0];
      const matchedTopic = userTopics.find(t => t.title.toLowerCase().includes(sess.topicTitle.toLowerCase()));

      sessionsToInsert.push({
        studyPlanId: planId,
        userId,
        subjectId: matchedSubject ? matchedSubject.id : null,
        topicId: matchedTopic ? matchedTopic.id : null,
        title: sess.title || `${sess.subjectName}: ${sess.topicTitle}`,
        date: sess.date,
        startTime: sess.startTime || '09:00',
        endTime: sess.endTime || '10:00',
        durationMinutes: sess.durationMinutes || 60,
        status: 'Pending',
        notes: sess.notes || ''
      });
    }

    let createdSessions = [];
    if (sessionsToInsert.length > 0) {
      createdSessions = await db.insert(studySessions).values(sessionsToInsert).returning();
    }

    return res.status(201).json({
      plan: insertedPlan[0],
      weeklyMilestones: planResult.weeklyMilestones || [],
      sessions: createdSessions
    });
  } catch (err) {
    console.error('Generate Plan Error:', err);
    return res.status(500).json({ error: err.message || 'Failed to generate AI study plan.' });
  }
}

export async function getPlans(req, res) {
  const { db } = getDb();
  try {
    const plans = await db.select().from(studyPlans).where(eq(studyPlans.userId, req.user.id));
    return res.json(plans);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch study plans.' });
  }
}

export async function getSessions(req, res) {
  const { db } = getDb();
  const { startDate, endDate } = req.query;

  try {
    let query = db.select({
      id: studySessions.id,
      studyPlanId: studySessions.studyPlanId,
      userId: studySessions.userId,
      subjectId: studySessions.subjectId,
      topicId: studySessions.topicId,
      title: studySessions.title,
      date: studySessions.date,
      startTime: studySessions.startTime,
      endTime: studySessions.endTime,
      durationMinutes: studySessions.durationMinutes,
      status: studySessions.status,
      notes: studySessions.notes,
      subjectName: subjects.name,
      subjectColor: subjects.color
    })
    .from(studySessions)
    .leftJoin(subjects, eq(studySessions.subjectId, subjects.id))
    .where(eq(studySessions.userId, req.user.id));

    const sessionsList = await query;
    return res.json(sessionsList);
  } catch (err) {
    console.error('Fetch Sessions Error:', err);
    return res.status(500).json({ error: 'Failed to fetch study sessions.' });
  }
}

export async function updateSessionStatus(req, res) {
  const { db } = getDb();
  const sessionId = parseInt(req.params.id);

  try {
    const updated = await db.update(studySessions)
      .set({
        status: req.body.status,
        notes: req.body.notes !== undefined ? req.body.notes : undefined
      })
      .where(and(eq(studySessions.id, sessionId), eq(studySessions.userId, req.user.id)))
      .returning();

    if (!updated.length) return res.status(404).json({ error: 'Session not found' });
    return res.json(updated[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update session.' });
  }
}

export async function createCustomSession(req, res) {
  const { db } = getDb();
  try {
    const inserted = await db.insert(studySessions).values({
      userId: req.user.id,
      subjectId: req.body.subjectId || null,
      topicId: req.body.topicId || null,
      title: req.body.title,
      date: req.body.date,
      startTime: req.body.startTime || '09:00',
      endTime: req.body.endTime || '10:00',
      durationMinutes: req.body.durationMinutes || 60,
      status: 'Pending',
      notes: req.body.notes || ''
    }).returning();

    return res.status(201).json(inserted[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create session.' });
  }
}
