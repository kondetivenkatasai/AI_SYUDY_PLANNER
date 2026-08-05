import { z } from 'zod';
import { getDb } from '../db/index.js';
import { subjects, topics } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

export const subjectSchema = z.object({
  name: z.string().min(1, 'Subject name is required'),
  color: z.string().optional().default('#6366f1'),
  icon: z.string().optional().default('BookOpen'),
  priority: z.enum(['High', 'Medium', 'Low']).optional().default('Medium'),
  examDate: z.string().optional().nullable()
});

export const topicSchema = z.object({
  subjectId: z.number().int(),
  title: z.string().min(1, 'Topic title is required'),
  description: z.string().optional().nullable(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional().default('Medium'),
  estimatedHours: z.number().optional().default(2),
  status: z.enum(['Not Started', 'In Progress', 'Mastered']).optional().default('Not Started'),
  notes: z.string().optional().nullable()
});

export async function getSubjects(req, res) {
  const { db } = getDb();
  try {
    const userSubjects = await db.select().from(subjects).where(eq(subjects.userId, req.user.id));
    const userTopics = await db.select().from(topics).where(eq(topics.userId, req.user.id));

    const subjectsWithTopics = userSubjects.map(sub => ({
      ...sub,
      topics: userTopics.filter(top => top.subjectId === sub.id)
    }));

    return res.json(subjectsWithTopics);
  } catch (err) {
    console.error('Fetch Subjects Error:', err);
    return res.status(500).json({ error: 'Failed to fetch subjects.' });
  }
}

export async function createSubject(req, res) {
  const { db } = getDb();
  try {
    const inserted = await db.insert(subjects).values({
      userId: req.user.id,
      name: req.body.name,
      color: req.body.color,
      icon: req.body.icon,
      priority: req.body.priority,
      examDate: req.body.examDate
    }).returning();

    return res.status(201).json(inserted[0]);
  } catch (err) {
    console.error('Create Subject Error:', err);
    return res.status(500).json({ error: 'Failed to create subject.' });
  }
}

export async function updateSubject(req, res) {
  const { db } = getDb();
  const subjectId = parseInt(req.params.id);

  try {
    const updated = await db.update(subjects)
      .set({
        name: req.body.name,
        color: req.body.color,
        icon: req.body.icon,
        priority: req.body.priority,
        examDate: req.body.examDate
      })
      .where(and(eq(subjects.id, subjectId), eq(subjects.userId, req.user.id)))
      .returning();

    if (!updated.length) return res.status(404).json({ error: 'Subject not found' });
    return res.json(updated[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update subject.' });
  }
}

export async function deleteSubject(req, res) {
  const { db } = getDb();
  const subjectId = parseInt(req.params.id);

  try {
    await db.delete(subjects).where(and(eq(subjects.id, subjectId), eq(subjects.userId, req.user.id)));
    return res.json({ message: 'Subject deleted successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete subject.' });
  }
}

export async function createTopic(req, res) {
  const { db } = getDb();
  try {
    const inserted = await db.insert(topics).values({
      userId: req.user.id,
      subjectId: req.body.subjectId,
      title: req.body.title,
      description: req.body.description,
      difficulty: req.body.difficulty,
      estimatedHours: req.body.estimatedHours,
      status: req.body.status,
      notes: req.body.notes
    }).returning();

    return res.status(201).json(inserted[0]);
  } catch (err) {
    console.error('Create Topic Error:', err);
    return res.status(500).json({ error: 'Failed to create topic.' });
  }
}

export async function updateTopic(req, res) {
  const { db } = getDb();
  const topicId = parseInt(req.params.id);

  try {
    const updated = await db.update(topics)
      .set({
        title: req.body.title,
        description: req.body.description,
        difficulty: req.body.difficulty,
        estimatedHours: req.body.estimatedHours,
        status: req.body.status,
        notes: req.body.notes
      })
      .where(and(eq(topics.id, topicId), eq(topics.userId, req.user.id)))
      .returning();

    if (!updated.length) return res.status(404).json({ error: 'Topic not found' });
    return res.json(updated[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update topic.' });
  }
}

export async function deleteTopic(req, res) {
  const { db } = getDb();
  const topicId = parseInt(req.params.id);

  try {
    await db.delete(topics).where(and(eq(topics.id, topicId), eq(topics.userId, req.user.id)));
    return res.json({ message: 'Topic deleted successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete topic.' });
  }
}
