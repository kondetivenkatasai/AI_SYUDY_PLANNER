import { getDb } from '../db/index.js';
import { subjects, topics, studySessions, flashcards, quizAttempts, userSettings } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { generateAdaptiveRecommendations } from '../services/geminiService.js';

export async function getDashboardAnalytics(req, res) {
  const { db } = getDb();
  const userId = req.user.id;

  try {
    const userSubjects = await db.select().from(subjects).where(eq(subjects.userId, userId));
    const userTopics = await db.select().from(topics).where(eq(topics.userId, userId));
    const sessions = await db.select().from(studySessions).where(eq(studySessions.userId, userId));
    const userCards = await db.select().from(flashcards).where(eq(flashcards.userId, userId));
    const attempts = await db.select().from(quizAttempts).where(eq(quizAttempts.userId, userId));
    const settingsRes = await db.select().from(userSettings).where(eq(userSettings.userId, userId));

    const totalTopics = userTopics.length;
    const masteredTopics = userTopics.filter(t => t.status === 'Mastered').length;
    const topicCompletionRate = totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

    const totalSessions = sessions.length;
    const completedSessions = sessions.filter(s => s.status === 'Completed').length;
    const sessionCompletionRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

    const totalStudyMinutes = sessions
      .filter(s => s.status === 'Completed')
      .reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);

    const masteredFlashcards = userCards.filter(c => c.mastered).length;

    let averageQuizScore = 0;
    if (attempts.length > 0) {
      const totalScorePercent = attempts.reduce((acc, curr) => acc + ((curr.score / curr.totalQuestions) * 100), 0);
      averageQuizScore = Math.round(totalScorePercent / attempts.length);
    }

    // Dynamic AI adaptive recommendation
    const aiRecommendations = await generateAdaptiveRecommendations({
      completedCount: completedSessions,
      totalSessions,
      quizScores: attempts.map(a => Math.round((a.score / a.totalQuestions) * 100)),
      customApiKey: settingsRes[0]?.geminiApiKey
    });

    return res.json({
      metrics: {
        totalSubjects: userSubjects.length,
        totalTopics,
        masteredTopics,
        topicCompletionRate,
        totalSessions,
        completedSessions,
        sessionCompletionRate,
        totalStudyHours: parseFloat((totalStudyMinutes / 60).toFixed(1)),
        totalFlashcards: userCards.length,
        masteredFlashcards,
        totalQuizAttempts: attempts.length,
        averageQuizScore,
        currentStreakDays: completedSessions > 0 ? Math.min(completedSessions, 7) : 0
      },
      aiRecommendations
    });
  } catch (err) {
    console.error('Analytics Error:', err);
    return res.status(500).json({ error: 'Failed to generate analytics.' });
  }
}
