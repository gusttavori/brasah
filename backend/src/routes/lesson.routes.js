import { Router } from 'express';
import { createLesson, getLessons, getLessonById, updateLesson, deleteLesson } from '../controllers/lesson.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

// Retrieve lessons for a specific course (e.g. GET /lessons/course/:courseId)
router.get('/course/:courseId', getLessons);
router.get('/:id', getLessonById);

// Protected routes
router.use(authenticate);
router.post('/', authorize(['ADMIN', 'INSTRUCTOR']), createLesson);
router.put('/:id', authorize(['ADMIN', 'INSTRUCTOR']), updateLesson);
router.delete('/:id', authorize(['ADMIN', 'INSTRUCTOR']), deleteLesson);

export default router;
