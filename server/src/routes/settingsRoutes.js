import express from 'express';
import { getSettings, updateSettings, updateSettingsSchema } from '../controllers/settingsController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getSettings);
router.put('/', validate(updateSettingsSchema), updateSettings);

export default router;
