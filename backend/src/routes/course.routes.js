import { Router } from 'express';
import { getAll, create, remove, getPublicCourses } from '../controllers/course.controller.js';
import { getCourseContent } from '../controllers/lesson.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

// ==========================================
// ROTAS PÚBLICAS (Acesso livre para a Landing Page)
// ==========================================
router.get('/public', getPublicCourses);
router.get('/:courseId/lessons/public', getCourseContent);

// ==========================================
// ROTAS PROTEGIDAS (Acesso via Token/Admin)
// ==========================================
router.get('/', authenticate, getAll);
router.post('/', authenticate, create);
router.delete('/:id', authenticate, remove);

// Rota que o aluno/admin usa para ver as aulas de um curso específico por dentro
router.get('/:courseId/lessons', authenticate, getCourseContent);

export default router;