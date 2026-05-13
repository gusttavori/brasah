import { Router } from 'express';
import { getDashboard } from '../controllers/student.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

// GET /student/dashboard -> Carrega a tela do aluno com seus cursos
router.get('/dashboard', authenticate, getDashboard);

export default router;