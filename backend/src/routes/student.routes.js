import { Router } from 'express';
import { 
  getDashboard, 
  getAllStudents, 
  updateStudentStatus,
  getAdminDashboardStats,
  generateStudentResetLink
} from '../controllers/student.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// ==========================================
// ROTAS DO ALUNO (Área do Aluno)
// ==========================================
router.get('/dashboard', authenticate, getDashboard);

// ==========================================
// ROTAS DO ADMINISTRADOR (Exclusivas ADMIN)
// ==========================================
router.get('/admin-dashboard', authenticate, requireAdmin, getAdminDashboardStats);
router.get('/', authenticate, requireAdmin, getAllStudents);
router.put('/:id/status', authenticate, requireAdmin, updateStudentStatus);
router.post('/:id/reset-link', authenticate, requireAdmin, generateStudentResetLink);

export default router;