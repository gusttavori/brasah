import { prisma } from '../config/prisma.js';

export const getAllCourses = async () => {
  return await prisma.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { lessons: true } // Opcional: já traz a contagem de aulas
      }
    }
  });
};

export const createCourse = async (courseData, authorId) => {
  return await prisma.course.create({
    data: {
      title: courseData.title,
      description: courseData.description,
      thumbnail: courseData.thumbnail,
      authorId: authorId
    }
  });
};

export const deleteCourse = async (courseId) => {
  return await prisma.course.delete({
    where: { id: courseId }
  });
};