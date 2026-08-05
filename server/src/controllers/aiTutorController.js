import { getDb } from '../db/index.js';
import { flashcards, quizzes, quizAttempts, chatMessages, subjects, topics, userSettings } from '../db/schema.js';
import { eq, and, desc } from 'drizzle-orm';
import {
  generateTopicNotes,
  generateFlashcards,
  generateQuiz,
  chatWithTutor
} from '../services/geminiService.js';

export async function getNotes(req, res) {
  const { db } = getDb();
  const { subjectId, topicId } = req.query;

  try {
    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, req.user.id));
    const userApiKey = settingsRes[0]?.geminiApiKey;

    let subName = 'General Subject';
    let topTitle = 'General Topic';
    let topDesc = '';

    if (subjectId) {
      const sub = await db.select().from(subjects).where(eq(subjects.id, parseInt(subjectId)));
      if (sub[0]) subName = sub[0].name;
    }
    if (topicId) {
      const top = await db.select().from(topics).where(eq(topics.id, parseInt(topicId)));
      if (top[0]) {
        topTitle = top[0].title;
        topDesc = top[0].description || '';
        if (top[0].notes) {
          return res.json({ notes: top[0].notes, isCached: true });
        }
      }
    }

    const notesContent = await generateTopicNotes({
      subjectName: subName,
      topicTitle: topTitle,
      topicDescription: topDesc,
      customApiKey: userApiKey
    });

    if (topicId) {
      await db.update(topics).set({ notes: notesContent }).where(eq(topics.id, parseInt(topicId)));
    }

    return res.json({ notes: notesContent, isCached: false });
  } catch (err) {
    console.error('Notes Generation Error:', err);
    return res.status(500).json({ error: err.message || 'Failed to generate notes.' });
  }
}

export async function getFlashcards(req, res) {
  const { db } = getDb();
  const { subjectId, topicId } = req.query;

  try {
    const existingCards = await db.select().from(flashcards).where(
      and(
        eq(flashcards.userId, req.user.id),
        topicId ? eq(flashcards.topicId, parseInt(topicId)) : undefined
      )
    );

    if (existingCards.length > 0) {
      return res.json(existingCards);
    }

    // Otherwise generate using Gemini
    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, req.user.id));
    const userApiKey = settingsRes[0]?.geminiApiKey;

    let subName = 'General Subject';
    let topTitle = 'Core Concepts';

    if (subjectId) {
      const sub = await db.select().from(subjects).where(eq(subjects.id, parseInt(subjectId)));
      if (sub[0]) subName = sub[0].name;
    }
    if (topicId) {
      const top = await db.select().from(topics).where(eq(topics.id, parseInt(topicId)));
      if (top[0]) topTitle = top[0].title;
    }

    const generated = await generateFlashcards({
      subjectName: subName,
      topicTitle: topTitle,
      count: 6,
      customApiKey: userApiKey
    });

    const insertedCards = [];
    for (const card of generated) {
      const res = await db.insert(flashcards).values({
        userId: req.user.id,
        subjectId: subjectId ? parseInt(subjectId) : null,
        topicId: topicId ? parseInt(topicId) : null,
        front: card.front,
        back: card.back,
        mastered: false
      }).returning();
      insertedCards.push(res[0]);
    }

    return res.json(insertedCards);
  } catch (err) {
    console.error('Flashcard Error:', err);
    return res.status(500).json({ error: 'Failed to fetch or generate flashcards.' });
  }
}

export async function toggleFlashcardMastered(req, res) {
  const { db } = getDb();
  const cardId = parseInt(req.params.id);

  try {
    const cardRes = await db.select().from(flashcards).where(and(eq(flashcards.id, cardId), eq(flashcards.userId, req.user.id)));
    if (!cardRes[0]) return res.status(404).json({ error: 'Flashcard not found' });

    const updated = await db.update(flashcards)
      .set({ mastered: !cardRes[0].mastered })
      .where(eq(flashcards.id, cardId))
      .returning();

    return res.json(updated[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to toggle flashcard state.' });
  }
}

export async function createQuiz(req, res) {
  const { db } = getDb();
  const { subjectId, topicId, count = 5 } = req.body;

  try {
    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, req.user.id));
    const userApiKey = settingsRes[0]?.geminiApiKey;

    let subName = 'General Knowledge';
    let topTitle = 'Key Fundamentals';

    if (subjectId) {
      const sub = await db.select().from(subjects).where(eq(subjects.id, parseInt(subjectId)));
      if (sub[0]) subName = sub[0].name;
    }
    if (topicId) {
      const top = await db.select().from(topics).where(eq(topics.id, parseInt(topicId)));
      if (top[0]) topTitle = top[0].title;
    }

    const generatedQuestions = await generateQuiz({
      subjectName: subName,
      topicTitle: topTitle,
      count,
      customApiKey: userApiKey
    });

    const inserted = await db.insert(quizzes).values({
      userId: req.user.id,
      subjectId: subjectId ? parseInt(subjectId) : null,
      topicId: topicId ? parseInt(topicId) : null,
      title: `${subName}: ${topTitle} Quiz`,
      questions: generatedQuestions
    }).returning();

    return res.status(201).json(inserted[0]);
  } catch (err) {
    console.error('Quiz Generation Error:', err);
    return res.status(500).json({ error: 'Failed to generate quiz.' });
  }
}

export async function submitQuizAttempt(req, res) {
  const { db } = getDb();
  const { quizId, answers, score, totalQuestions } = req.body;

  try {
    const inserted = await db.insert(quizAttempts).values({
      quizId,
      userId: req.user.id,
      score,
      totalQuestions,
      answers
    }).returning();

    return res.status(201).json(inserted[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save quiz attempt.' });
  }
}

export async function getChatHistory(req, res) {
  const { db } = getDb();
  const { subjectId, topicId } = req.query;

  try {
    const messages = await db.select().from(chatMessages).where(
      and(
        eq(chatMessages.userId, req.user.id),
        topicId ? eq(chatMessages.topicId, parseInt(topicId)) : undefined
      )
    ).orderBy(chatMessages.createdAt);

    return res.json(messages);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch chat history.' });
  }
}

export async function sendChatMessage(req, res) {
  const { db } = getDb();
  const { subjectId, topicId, message } = req.body;

  try {
    // 1. Fetch user settings for API key
    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, req.user.id));
    const userApiKey = settingsRes[0]?.geminiApiKey;

    // 2. Fetch context names
    let subName = 'General Subject';
    let topTitle = 'General Topic';

    if (subjectId) {
      const sub = await db.select().from(subjects).where(eq(subjects.id, parseInt(subjectId)));
      if (sub[0]) subName = sub[0].name;
    }
    if (topicId) {
      const top = await db.select().from(topics).where(eq(topics.id, parseInt(topicId)));
      if (top[0]) topTitle = top[0].title;
    }

    // 3. Fetch past 10 chat messages for context
    const history = await db.select().from(chatMessages).where(
      and(
        eq(chatMessages.userId, req.user.id),
        topicId ? eq(chatMessages.topicId, parseInt(topicId)) : undefined
      )
    ).orderBy(desc(chatMessages.createdAt)).limit(10);

    // Save user message to DB
    await db.insert(chatMessages).values({
      userId: req.user.id,
      subjectId: subjectId ? parseInt(subjectId) : null,
      topicId: topicId ? parseInt(topicId) : null,
      sender: 'user',
      message
    });

    // 4. Generate Gemini AI Tutor response
    const aiReply = await chatWithTutor({
      subjectName: subName,
      topicTitle: topTitle,
      history: history.reverse(),
      userMessage: message,
      customApiKey: userApiKey
    });

    // Save AI message to DB
    const insertedAiMsg = await db.insert(chatMessages).values({
      userId: req.user.id,
      subjectId: subjectId ? parseInt(subjectId) : null,
      topicId: topicId ? parseInt(topicId) : null,
      sender: 'ai',
      message: aiReply
    }).returning();

    return res.json(insertedAiMsg[0]);
  } catch (err) {
    console.error('Chat Error:', err);
    return res.status(500).json({ error: 'AI Tutor failed to process message.' });
  }
}
