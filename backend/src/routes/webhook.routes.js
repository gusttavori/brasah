import { Router } from 'express';
import { kiwifyWebhook } from '../controllers/webhook.controller.js';

const router = Router();

// URL Global recomendada (usa o mapeamento de produtos configurado no Admin)
router.post('/kiwify', kiwifyWebhook);

// Compatibilidade com URL específica por curso
router.post('/kiwify/:courseId', kiwifyWebhook);

export default router;