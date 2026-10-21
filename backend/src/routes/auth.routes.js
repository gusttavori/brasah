import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { 
  register, 
  login, 
  getMe, 
  updateProfile, 
  forgotPassword, 
  resetPassword 
} from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

// Proteção contra brute-force no login (10 tentativas por 15 min por IP)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas tentativas de login. Por favor, tente novamente em 15 minutos.' }
});

// Proteção contra abuso na recuperação de senha (5 solicitações por 15 min por IP)
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Limite de solicitações de recuperação atingido. Tente novamente mais tarde.' }
});

router.post('/register', register);
router.post('/login', loginLimiter, login);
router.post('/forgot-password', passwordResetLimiter, forgotPassword);
router.post('/reset-password', passwordResetLimiter, resetPassword);

router.get('/me', authenticate, getMe);
router.put('/update-profile', authenticate, updateProfile);

export default router;