import { Router } from 'express';
import { 
  getDashboard, 
  getAllStudents, 
  createStudentManual,
  updateStudentStatus,
  getAdminDashboardStats,
  generateStudentResetLink
} from '../controllers/student.controller.js';
import { authenticate, isAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// ==========================================
// ROTAS DO ALUNO (Área do Aluno)
// ==========================================
router.get('/dashboard', authenticate, getDashboard);

// ==========================================
// ROTAS DO ADMINISTRADOR (Exclusivas ADMIN)
// ==========================================
router.get('/admin-dashboard', authenticate, isAdmin, getAdminDashboardStats);
router.get('/', authenticate, isAdmin, getAllStudents);
router.post('/', authenticate, isAdmin, createStudentManual);
router.put('/:id/status', authenticate, isAdmin, updateStudentStatus);
router.post('/:id/reset-link', authenticate, isAdmin, generateStudentResetLink);

export default router;