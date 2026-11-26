import { Router } from 'express';
import { 
  createModule, 
  createLesson, 
  completeLesson,
  updatePlaybackProgress,
  getLessonProgress,
  updateModule,
  reorderModules,
  deleteModule,
  updateLesson,
  deleteLesson
} from '../controllers/lesson.controller.js';
import { authenticate, isAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// ================= PROGRESSO & REPRODUÇÃO (ALUNO / AUTENTICADO) ===============
router.post('/lessons/:lessonId/complete', authenticate, completeLesson);
router.post('/lessons/:lessonId/progress', authenticate, updatePlaybackProgress);
router.get('/lessons/:lessonId/progress', authenticate, getLessonProgress);

// ================= MÓDULOS (ADMINISTRADOR) =================
router.post('/modules', authenticate, isAdmin, createModule);
router.put('/modules/reorder', authenticate, isAdmin, reorderModules);
router.put('/modules/:moduleId', authenticate, isAdmin, updateModule);
router.delete('/modules/:moduleId', authenticate, isAdmin, deleteModule);

// ================= AULAS (ADMINISTRADOR) ===================
router.post('/lessons', authenticate, isAdmin, createLesson);
router.put('/lessons/:lessonId', authenticate, isAdmin, updateLesson);
router.delete('/lessons/:lessonId', authenticate, isAdmin, deleteLesson);

export default router;
