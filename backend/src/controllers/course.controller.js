import * as courseService from '../services/course.service.js';
import { catchAsync } from '../utils/catchAsync.js';
import { prisma } from '../config/prisma.js';

const parseCoursePrice = (rawPrice) => {
  if (rawPrice === undefined || rawPrice === null || rawPrice === '') return undefined;
  const normalized =
    typeof rawPrice === 'string'
      ? Number(rawPrice.replace(/[^\d.,-]/g, '').replace(',', '.'))
      : Number(rawPrice);
  if (Number.isNaN(normalized) || normalized < 0) return 0;
  return Number(normalized.toFixed(2));
};

const fetchBonusSettings = async () => {
  const platformSettings = await prisma.platformSettings
    .findUnique({
      where: { id: 'default' },
      select: {
        bonusTitle: true,
        bonusDescription: true,
        bonusCoverUrl: true,
        bonusUrl: true,
      }
    })
    .catch(() => null);

  return {
    bonusTitle: platformSettings?.bonusTitle || null,
    bonusDescription: platformSettings?.bonusDescription || null,
    bonusCoverUrl: platformSettings?.bonusCoverUrl || null,
    bonusUrl: platformSettings?.bonusUrl || null,
  };
};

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

  const role = req.userRole?.toUpperCase();
  if (role === 'ADMIN' || role === 'INSTRUCTOR') {
    const bonusData = await fetchBonusSettings();
    return res.status(200).json({ ...course, isEnrolled: true, ...bonusData });
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      userId: req.userId,
      courseId: id,
      status: 'ACTIVE'
    }
  });

  if (enrollment) {
    const bonusData = await fetchBonusSettings();
    return res.status(200).json({ ...course, isEnrolled: true, ...bonusData });
  }

  const sanitizedCourse = {
    ...course,
    isEnrolled: false,
    modules: course.modules?.map((mod) => ({
      ...mod,
      lessons: mod.lessons?.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        duration: lesson.duration,
        order: lesson.order,
        moduleId: lesson.moduleId,
        courseId: lesson.courseId,
        locked: true
      }))
    })),
    lessons: course.lessons?.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      description: lesson.description,
      duration: lesson.duration,
      order: lesson.order,
      moduleId: lesson.moduleId,
      courseId: lesson.courseId,
      locked: true
    }))
  };

  return res.status(200).json(sanitizedCourse);
});

export const create = catchAsync(async (req, res) => {
  if (!req.body.title || !req.body.title.trim()) {
    return res.status(400).json({ error: 'O título do curso é obrigatório' });
  }

  const parsedPrice = parseCoursePrice(req.body.price);

  const created = await courseService.createCourse(
    {
      ...req.body,
      ...(parsedPrice !== undefined ? { price: parsedPrice } : {})
    },
    req.userId
  );

  if (parsedPrice !== undefined && created?.id) {
    const updatedCourse = await prisma.course.update({
      where: { id: created.id },
      data: { price: parsedPrice }
    });
    return res.status(201).json(updatedCourse);
  }

  res.status(201).json(created);
});

export const update = catchAsync(async (req, res) => {
  const { id } = req.params;
  const parsedPrice = parseCoursePrice(req.body.price);

  const course = await courseService.updateCourse(id, {
    ...req.body,
    ...(parsedPrice !== undefined ? { price: parsedPrice } : {})
  });

  if (parsedPrice !== undefined) {
    const updatedCourse = await prisma.course.update({
      where: { id },
      data: { price: parsedPrice }
    });
    return res.status(200).json(updatedCourse);
  }

  res.status(200).json(course);
});

export const remove = catchAsync(async (req, res) => {
  const { id } = req.params;
  await courseService.deleteCourse(id);
  res.status(204).send();
});