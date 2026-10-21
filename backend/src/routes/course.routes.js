import { Router } from 'express';
import { getAll, getById, create, update, remove, getPublicCourses } from '../controllers/course.controller.js';
import { getCourseContent } from '../controllers/lesson.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// ==========================================
// ROTAS PÚBLICAS (Acesso livre para a Vitrine / Landing Page)
// ==========================================
router.get('/public', getPublicCourses);
router.get('/:courseId/lessons/public', getCourseContent);

// ==========================================
// ROTAS DO ALUNO / AUTENTICADAS
// ==========================================
router.get('/', authenticate, getAll);
router.get('/:courseId/lessons', authenticate, getCourseContent);
router.get('/:id', authenticate, getById);


// ==========================================
// ROTAS DO ADMINISTRADOR (Exclusivas ADMIN)
// ==========================================
router.post('/', authenticate, requireAdmin, create);
router.put('/:id', authenticate, requireAdmin, update);
router.delete('/:id', authenticate, requireAdmin, remove);

export default router;