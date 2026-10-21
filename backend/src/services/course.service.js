import { prisma } from '../config/prisma.js';

export const getAllCourses = async () => {
  return await prisma.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { lessons: true }
      }
    }
  });
};

export const getCourseById = async (courseId) => {
  return await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        orderBy: { order: 'asc' },
        include: {
          lessons: {
            orderBy: { order: 'asc' }
          }
        }
      },
      _count: {
        select: { lessons: true, enrollments: true }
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
      price: courseData.price ? parseFloat(courseData.price) : 0,
      authorId: authorId
    }
  });
};

export const updateCourse = async (courseId, courseData) => {
  const data = {};
  if (courseData.title !== undefined) data.title = courseData.title;
  if (courseData.description !== undefined) data.description = courseData.description;
  if (courseData.thumbnail !== undefined) data.thumbnail = courseData.thumbnail;
  if (courseData.price !== undefined) data.price = parseFloat(courseData.price);

  return await prisma.course.update({
    where: { id: courseId },
    data
  });
};

export const deleteCourse = async (courseId) => {
  return await prisma.course.delete({
    where: { id: courseId }
  });
};