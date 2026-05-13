import { Router } from 'express';
import { kiwifyWebhook } from '../controllers/webhook.controller.js';

const router = Router();

// POST /webhooks/kiwify/:courseId
// Não usamos middleware "authenticate" porque quem faz o POST é a Kiwify, não o front-end logado.
router.post('/kiwify/:courseId', kiwifyWebhook);

export default router;