import { Router } from 'express';
import { 
  createModule, 
  createLesson, 
  completeLesson,
  updateModule,
  deleteModule,
  updateLesson,
  deleteLesson
} from '../controllers/lesson.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

// ================= MÓDULOS =================
router.post('/modules', authenticate, createModule);
router.put('/modules/:moduleId', authenticate, updateModule);
router.delete('/modules/:moduleId', authenticate, deleteModule);

// ================= AULAS ===================
router.post('/lessons', authenticate, createLesson);
router.put('/lessons/:lessonId', authenticate, updateLesson);
router.delete('/lessons/:lessonId', authenticate, deleteLesson);

// ================= PROGRESSO ===============
router.post('/lessons/:lessonId/complete', authenticate, completeLesson);

export default router;