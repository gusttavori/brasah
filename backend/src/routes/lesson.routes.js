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
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// ================= PROGRESSO & REPRODUÇÃO (ALUNO / AUTENTICADO) ===============
router.post('/lessons/:lessonId/complete', authenticate, completeLesson);
router.post('/lessons/:lessonId/progress', authenticate, updatePlaybackProgress);
router.get('/lessons/:lessonId/progress', authenticate, getLessonProgress);

// ================= MÓDULOS (ADMINISTRADOR) =================
router.post('/modules', authenticate, requireAdmin, createModule);
router.put('/modules/reorder', authenticate, requireAdmin, reorderModules);
router.put('/modules/:moduleId', authenticate, requireAdmin, updateModule);
router.delete('/modules/:moduleId', authenticate, requireAdmin, deleteModule);

// ================= AULAS (ADMINISTRADOR) ===================
router.post('/lessons', authenticate, requireAdmin, createLesson);
router.put('/lessons/:lessonId', authenticate, requireAdmin, updateLesson);
router.delete('/lessons/:lessonId', authenticate, requireAdmin, deleteLesson);

export default router;