import { prisma } from '../config/prisma.js';
import { catchAsync } from '../utils/catchAsync.js';

// 1. Criar Módulo
export const createModule = catchAsync(async (req, res) => {
  const { title, courseId } = req.body;
  const module = await prisma.module.create({
    data: { title, courseId }
  });
  res.status(201).json(module);
});

// 2. Criar Aula
export const createLesson = catchAsync(async (req, res) => {
  const { title, videoUrl, duration, moduleId, courseId } = req.body;
  const lesson = await prisma.lesson.create({
    data: {
      title,
      videoUrl,
      duration,
      moduleId,
      courseId,
      order: 0
    }
  });
  res.status(201).json(lesson);
});

// 3. Buscar Conteúdo do Curso (Módulos + Aulas + Nome do Curso + PROGRESSO)
export const getCourseContent = catchAsync(async (req, res) => {
  const { courseId } = req.params;
  const userId = req.userId; // Pega o aluno logado

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { title: true }
  });

  const content = await prisma.module.findMany({
    where: { courseId },
    include: {
      lessons: { orderBy: { order: 'asc' } }
    },
    orderBy: { order: 'asc' } 
  });

  // Busca quais aulas ESSE aluno logado já concluiu
  let userProgressIds = [];
  if (userId) {
    const progress = await prisma.lessonProgress.findMany({
      where: { userId, completed: true }
    });
    userProgressIds = progress.map(p => p.lessonId);
  }

  // Injeta a propriedade "concluida: true/false" em cada aula
  const formattedModules = content.map(module => ({
    ...module,
    lessons: module.lessons.map(lesson => ({
      ...lesson,
      concluida: userProgressIds.includes(lesson.id)
    }))
  }));

  res.status(200).json({
    cursoNome: course ? course.title : "Curso Sem Nome",
    modulos: formattedModules
  });
});

// 4. Marcar/Desmarcar Aula como Concluída (Toggle Inteligente)
export const completeLesson = catchAsync(async (req, res) => {
  const { lessonId } = req.params;
  const userId = req.userId;

  const existingProgress = await prisma.lessonProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId } }
  });

  let newStatus;

  if (existingProgress) {
    // Se já existia, inverte o status
    newStatus = !existingProgress.completed;
    await prisma.lessonProgress.update({
      where: { userId_lessonId: { userId, lessonId } },
      data: { completed: newStatus, completedAt: newStatus ? new Date() : null }
    });
  } else {
    // Se não existia, cria marcando como concluída
    newStatus = true;
    await prisma.lessonProgress.create({
      data: { userId, lessonId, completed: true, completedAt: new Date() }
    });
  }
  
  // Retorna o novo status para o frontend atualizar a tela
  res.status(200).json({ message: "Progresso atualizado", concluida: newStatus });
});

// ==========================================
// FUNÇÕES: FASE 1 (EDITAR E EXCLUIR)
// ==========================================

// 5. Editar Módulo
export const updateModule = catchAsync(async (req, res) => {
  const { moduleId } = req.params;
  const { title } = req.body;
  
  const updatedModule = await prisma.module.update({
    where: { id: moduleId },
    data: { title }
  });
  res.status(200).json(updatedModule);
});

// 6. Excluir Módulo
export const deleteModule = catchAsync(async (req, res) => {
  const { moduleId } = req.params;
  await prisma.module.delete({
    where: { id: moduleId }
  });
  res.status(204).send();
});

// 7. Editar Aula
export const updateLesson = catchAsync(async (req, res) => {
  const { lessonId } = req.params;
  const { title, videoUrl, duration } = req.body;
  
  const updatedLesson = await prisma.lesson.update({
    where: { id: lessonId },
    data: { title, videoUrl, duration }
  });
  res.status(200).json(updatedLesson);
});

// 8. Excluir Aula
export const deleteLesson = catchAsync(async (req, res) => {
  const { lessonId } = req.params;
  await prisma.lesson.delete({
    where: { id: lessonId }
  });
  res.status(204).send();
});