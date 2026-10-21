import * as courseService from '../services/course.service.js';
import { catchAsync } from '../utils/catchAsync.js';
import { prisma } from '../config/prisma.js';

export const getPublicCourses = catchAsync(async (req, res) => {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { lessons: true }
      }
    }
  });
  res.status(200).json(courses);
});

export const getAll = catchAsync(async (req, res) => {
  const courses = await courseService.getAllCourses();
  res.status(200).json(courses);
});

export const getById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const course = await courseService.getCourseById(id);
  if (!course) {
    return res.status(404).json({ error: 'Curso não encontrado' });
  }
  res.status(200).json(course);
});


export const create = catchAsync(async (req, res) => {
  if (!req.body.title || !req.body.title.trim()) {
    return res.status(400).json({ error: 'O título do curso é obrigatório' });
  }
  const course = await courseService.createCourse(req.body, req.userId);
  res.status(201).json(course);
});

export const update = catchAsync(async (req, res) => {
  const { id } = req.params;
  const course = await courseService.updateCourse(id, req.body);
  res.status(200).json(course);
});

export const remove = catchAsync(async (req, res) => {
  const { id } = req.params;
  await courseService.deleteCourse(id);
  res.status(204).send();
});