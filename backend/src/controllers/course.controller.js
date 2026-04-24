import prisma from '../prisma.js';

export const createCourse = async (req, res) => {
  try {
    const { title, description } = req.body;
    
    // Optional: Check if user is ADMIN to create course
    // if (req.userRole !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });

    const course = await prisma.course.create({
      data: {
        title,
        description,
        authorId: req.userId,
      },
    });

    return res.status(201).json(course);
  } catch (err) {
    return res.status(400).json({ error: 'Failed to create course' });
  }
};

export const getCourses = async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        author: {
          select: { id: true, email: true },
        },
        lessons: true,
      },
    });

    return res.json(courses);
  } catch (err) {
    return res.status(400).json({ error: 'Failed to list courses' });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, email: true } },
        lessons: true,
      },
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    return res.json(course);
  } catch (err) {
    return res.status(400).json({ error: 'Failed to get course' });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    const course = await prisma.course.findUnique({ where: { id } });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.authorId !== req.userId && req.userRole !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const updatedCourse = await prisma.course.update({
      where: { id },
      data: { title, description },
    });

    return res.json(updatedCourse);
  } catch (err) {
    return res.status(400).json({ error: 'Failed to update course' });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await prisma.course.findUnique({ where: { id } });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.authorId !== req.userId && req.userRole !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await prisma.course.delete({ where: { id } });

    return res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to delete course' });
  }
};
