import express from 'express';
import {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  createTopic,
  updateTopic,
  deleteTopic,
  subjectSchema,
  topicSchema
} from '../controllers/subjectsController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getSubjects);
router.post('/', validate(subjectSchema), createSubject);
router.put('/:id', validate(subjectSchema.partial()), updateSubject);
router.delete('/:id', deleteSubject);

router.post('/topics', validate(topicSchema), createTopic);
router.put('/topics/:id', validate(topicSchema.partial()), updateTopic);
router.delete('/topics/:id', deleteTopic);

export default router;
