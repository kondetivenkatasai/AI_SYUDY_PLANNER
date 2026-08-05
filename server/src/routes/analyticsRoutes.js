import express from 'express';
import { getDashboardAnalytics } from '../controllers/analyticsController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/dashboard', authMiddleware, getDashboardAnalytics);

export default router;
