import * as courseService from '../services/course.service.js';
import { catchAsync } from '../utils/catchAsync.js';
import { prisma } from '../config/prisma.js'; // <-- Importado para a rota pública

export const getPublicCourses = catchAsync(async (req, res) => {
  // Retorna os cursos para a Landing Page sem exigir que o usuário esteja logado
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: 'desc' }
  });
  res.status(200).json(courses);
});

export const getAll = catchAsync(async (req, res) => {
  const courses = await courseService.getAllCourses();
  res.status(200).json(courses);
});

export const create = catchAsync(async (req, res) => {
  const course = await courseService.createCourse(req.body, req.userId);
  res.status(201).json(course);
});

export const remove = catchAsync(async (req, res) => {
  const { id } = req.params;
  await courseService.deleteCourse(id);
  res.status(204).send();
});