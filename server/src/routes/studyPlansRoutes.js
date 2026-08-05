import express from 'express';
import {
  generatePlan,
  getPlans,
  getSessions,
  updateSessionStatus,
  createCustomSession,
  generatePlanSchema,
  updateSessionSchema
} from '../controllers/studyPlansController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/generate', validate(generatePlanSchema), generatePlan);
router.get('/', getPlans);
router.get('/sessions', getSessions);
router.post('/sessions', createCustomSession);
router.patch('/sessions/:id', validate(updateSessionSchema), updateSessionStatus);

export default router;
