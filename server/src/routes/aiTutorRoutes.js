import express from 'express';
import {
  getNotes,
  getFlashcards,
  toggleFlashcardMastered,
  createQuiz,
  submitQuizAttempt,
  getChatHistory,
  sendChatMessage
} from '../controllers/aiTutorController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/notes', getNotes);
router.get('/flashcards', getFlashcards);
router.patch('/flashcards/:id/mastered', toggleFlashcardMastered);
router.post('/quiz', createQuiz);
router.post('/quiz/attempt', submitQuizAttempt);
router.get('/chat', getChatHistory);
router.post('/chat', sendChatMessage);

export default router;
