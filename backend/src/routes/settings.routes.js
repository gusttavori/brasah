import { Router } from 'express';
import { getSettings, getPublicSettings, updateSettings } from '../controllers/settings.controller.js';
import { authenticate, isAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Consulta pública segura (apenas logoUrl e supportEmail para o frontend)
router.get('/public', getPublicSettings);

// Consulta e atualização completas exclusivas para administradores autenticados
router.get('/', authenticate, isAdmin, getSettings);
router.put('/', authenticate, isAdmin, updateSettings);

export default router;
