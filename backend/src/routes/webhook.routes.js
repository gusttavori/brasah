import { Router } from 'express';
import { handleKiwifyPayment } from '../controllers/webhook.controller.js';

const router = Router();

// Endpoint matching the configured webhook in Kiwify
router.post('/kiwify', handleKiwifyPayment);

export default router;
