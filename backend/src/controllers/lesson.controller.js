import prisma from '../prisma.js';

export const createLesson = async (req, res) => {
  try {
    const { title, content, courseId } = req.body;

    const course = await prisma.course.findUnique({ where: { id: courseId } });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.authorId !== req.userId && req.userRole !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const lesson = await prisma.lesson.create({
      data: {
        title,
        content,
        courseId,
      },
    });

    return res.status(201).json(lesson);
  } catch (err) {
    return res.status(400).json({ error: 'Failed to create lesson' });
  }
};

export const getLessons = async (req, res) => {
  try {
    const { courseId } = req.params;

    const lessons = await prisma.lesson.findMany({
      where: { courseId },
    });

    return res.json(lessons);
  } catch (err) {
    return res.status(400).json({ error: 'Failed to list lessons' });
  }
};

export const getLessonById = async (req, res) => {
  try {
    const { id } = req.params;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
    });

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    return res.json(lesson);
  } catch (err) {
    return res.status(400).json({ error: 'Failed to get lesson' });
  }
};

export const updateLesson = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    const lesson = await prisma.lesson.findUnique({ 
      where: { id },
      include: { course: true } 
    });

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (lesson.course.authorId !== req.userId && req.userRole !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const updatedLesson = await prisma.lesson.update({
      where: { id },
      data: { title, content },
    });

    return res.json(updatedLesson);
  } catch (err) {
    return res.status(400).json({ error: 'Failed to update lesson' });
  }
};

export const deleteLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const lesson = await prisma.lesson.findUnique({ 
      where: { id },
      include: { course: true }
    });

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (lesson.course.authorId !== req.userId && req.userRole !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await prisma.lesson.delete({ where: { id } });

    return res.json({ message: 'Lesson deleted successfully' });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to delete lesson' });
  }
};
