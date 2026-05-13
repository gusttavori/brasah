import { prisma } from '../config/prisma.js';

export const getLessonsByCourse = async (courseId) => {
  return await prisma.lesson.findMany({
    where: { courseId },
    orderBy: { order: 'asc' }
  });
};

export const markLessonAsCompleted = async (userId, lessonId) => {
  return await prisma.lessonProgress.upsert({
    where: {
      userId_lessonId: { userId, lessonId }
    },
    update: { completed: true, completedAt: new Date() },
    create: { userId, lessonId, completed: true, completedAt: new Date() }
  });
};