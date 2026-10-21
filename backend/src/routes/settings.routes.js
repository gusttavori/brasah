import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Apenas administradores autenticados podem consultar e alterar configurações da plataforma
router.get('/', authenticate, requireAdmin, getSettings);
router.put('/', authenticate, requireAdmin, updateSettings);

export default router;
