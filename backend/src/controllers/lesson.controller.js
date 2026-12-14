import { prisma } from '../config/prisma.js';
import { catchAsync } from '../utils/catchAsync.js';

// 1. Criar Módulo (ADMIN)
export const createModule = catchAsync(async (req, res) => {
  const { title, courseId } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'O título do módulo é obrigatório' });
  }

  // Define ordem como o próximo após os existentes
  const count = await prisma.module.count({ where: { courseId } });
  const module = await prisma.module.create({
    data: { 
      title: title.trim(), 
      courseId,
      order: count 
    }
  });
  res.status(201).json(module);
});

// 2. Criar Aula (ADMIN)
export const createLesson = catchAsync(async (req, res) => {
  const { title, videoUrl, duration, moduleId, courseId, description, content } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'O título da aula é obrigatório' });
  }

  const count = await prisma.lesson.count({ where: { moduleId } });
  const lesson = await prisma.lesson.create({
    data: {
      title: title.trim(),
      videoUrl: videoUrl || '',
      duration: duration || '',
      description: description || null,
      content: content || null,
      moduleId,
      courseId,
      order: count
    }
  });
  res.status(201).json(lesson);
});

// 3. Buscar Conteúdo do Curso (Módulos + Aulas + Progresso + Retomada + Bônus)
export const getCourseContent = catchAsync(async (req, res) => {
  const { courseId } = req.params;
  const userId = req.userId;
  const userRole = req.userRole;
  const isPublicRoute = req.originalUrl.includes('/public');

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, title: true, description: true, thumbnail: true }
  });

  if (!course) {
    return res.status(404).json({ error: 'Curso não encontrado' });
  }

  // Se não for rota pública, valida autorização do aluno
  if (!isPublicRoute && userId && userRole !== 'ADMIN') {
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId
        }
      }
    });

    if (!enrollment || enrollment.status !== 'ACTIVE') {
      return res.status(403).json({ 
        error: 'Acesso restrito. Você ainda não possui matrícula ativa neste curso.',
        cursoId: courseId,
        matriculado: false
      });
    }
  }

  const content = await prisma.module.findMany({
    where: { courseId },
    include: {
      lessons: { orderBy: { order: 'asc' } }
    },
    orderBy: { order: 'asc' } 
  });

  // Busca progresso do aluno logado
  let progressMap = new Map();
  if (userId) {
    const progressList = await prisma.lessonProgress.findMany({
      where: { userId }
    });
    for (const prog of progressList) {
      progressMap.set(prog.lessonId, prog);
    }
  }

  // Busca o Módulo Bônus apenas para rotas autenticadas (nunca expõe o link do Drive na rota pública)
  let bonusData = {};
  if (!isPublicRoute) {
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

    bonusData = {
      bonusTitle: platformSettings?.bonusTitle || null,
      bonusDescription: platformSettings?.bonusDescription || null,
      bonusCoverUrl: platformSettings?.bonusCoverUrl || null,
      bonusUrl: platformSettings?.bonusUrl || null,
    };
  }

  // Formata os módulos com dados de conclusão e playback
  const formattedModules = content.map(module => ({
    id: module.id,
    title: module.title,
    order: module.order,
    courseId: module.courseId,
    lessons: module.lessons.map(lesson => {
      const prog = progressMap.get(lesson.id);
      return {
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        content: lesson.content,
        videoUrl: isPublicRoute ? null : lesson.videoUrl, // Oculta URL se for rota pública de vitrine
        duration: lesson.duration,
        order: lesson.order,
        moduleId: lesson.moduleId,
        courseId: lesson.courseId,
        concluida: prog ? prog.completed : false,
        lastPosition: prog ? prog.lastPosition || 0 : 0,
        percent: prog ? prog.percent || 0 : 0
      };
    })
  }));

  res.status(200).json({
    cursoId: course.id,
    cursoNome: course.title,
    cursoDescricao: course.description,
    cursoThumbnail: course.thumbnail,
    ...bonusData,
    modulos: formattedModules
  });
});

// 4. Marcar/Desmarcar Aula como Concluída (Toggle Inteligente)
export const completeLesson = catchAsync(async (req, res) => {
  const { lessonId } = req.params;
  const userId = req.userId;

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, courseId: true }
  });

  if (!lesson) {
    return res.status(404).json({ error: 'Aula não encontrada' });
  }

  const existingProgress = await prisma.lessonProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId } }
  });

  let newStatus;
  let updatedProgress;

  if (existingProgress) {
    newStatus = !existingProgress.completed;
    updatedProgress = await prisma.lessonProgress.update({
      where: { userId_lessonId: { userId, lessonId } },
      data: { 
        completed: newStatus, 
        completedAt: newStatus ? new Date() : null,
        percent: newStatus ? 100 : existingProgress.percent
      }
    });
  } else {
    newStatus = true;
    updatedProgress = await prisma.lessonProgress.create({
      data: { 
        userId, 
        lessonId, 
        completed: true, 
        completedAt: new Date(),
        percent: 100,
        lastPosition: 0
      }
    });
  }

  // Estatísticas atualizadas do curso
  const totalLessons = await prisma.lesson.count({ where: { courseId: lesson.courseId } });
  const completedLessons = await prisma.lessonProgress.count({
    where: {
      userId,
      completed: true,
      lesson: { courseId: lesson.courseId }
    }
  });
  const courseProgressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  
  res.status(200).json({ 
    message: "Progresso atualizado com sucesso", 
    concluida: newStatus,
    progress: updatedProgress,
    cursoId: lesson.courseId,
    totalAulas: totalLessons,
    aulasConcluidas: completedLessons,
    progressoCurso: courseProgressPercent
  });
});

// 5. Salvar Progresso de Reprodução em Tempo Real (Retomada, Upsert e Percentual)
export const updatePlaybackProgress = catchAsync(async (req, res) => {
  const { lessonId } = req.params;
  const userId = req.userId;
  const { lastPosition, percent, completed } = req.body;

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, courseId: true }
  });

  if (!lesson) {
    return res.status(404).json({ error: 'Aula não encontrada' });
  }

  const positionFloat = parseFloat(lastPosition) || 0;
  let percentInt = Math.min(100, Math.max(0, parseInt(percent, 10) || 0));

  // Se completed for explicitamente informado ou se percentual for >= 90
  const isCompleted = completed !== undefined ? Boolean(completed) : (percentInt >= 90);
  if (isCompleted && percentInt === 0) {
    percentInt = 100;
  }

  const progress = await prisma.lessonProgress.upsert({
    where: {
      userId_lessonId: { userId, lessonId }
    },
    update: {
      lastPosition: positionFloat,
      percent: percentInt,
      completed: isCompleted,
      completedAt: isCompleted ? new Date() : null
    },
    create: {
      userId,
      lessonId,
      lastPosition: positionFloat,
      percent: percentInt,
      completed: isCompleted,
      completedAt: isCompleted ? new Date() : null
    }
  });

  // Calcula progresso consolidado do curso
  const totalLessons = await prisma.lesson.count({ where: { courseId: lesson.courseId } });
  const completedLessons = await prisma.lessonProgress.count({
    where: {
      userId,
      completed: true,
      lesson: { courseId: lesson.courseId }
    }
  });
  const courseProgressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  res.status(200).json({
    message: "Progresso atualizado com sucesso",
    concluida: progress.completed,
    progress,
    cursoId: lesson.courseId,
    totalAulas: totalLessons,
    aulasConcluidas: completedLessons,
    progressoCurso: courseProgressPercent
  });
});

// 6. Consultar Progresso Específico de uma Aula
export const getLessonProgress = catchAsync(async (req, res) => {
  const { lessonId } = req.params;
  const userId = req.userId;

  const progress = await prisma.lessonProgress.findUnique({
    where: {
      userId_lessonId: { userId, lessonId }
    }
  });

  res.status(200).json({
    lastPosition: progress?.lastPosition || 0,
    percent: progress?.percent || 0,
    completed: progress?.completed || false
  });
});

// 7. Editar Módulo (ADMIN)
export const updateModule = catchAsync(async (req, res) => {
  const { moduleId } = req.params;
  const { title } = req.body;
  
  const updatedModule = await prisma.module.update({
    where: { id: moduleId },
    data: { title: title.trim() }
  });
  res.status(200).json(updatedModule);
});

// 8. Reordenar Módulos (ADMIN)
export const reorderModules = catchAsync(async (req, res) => {
  const { moduleIds } = req.body; // array de IDs ordenados
  if (!Array.isArray(moduleIds)) {
    return res.status(400).json({ error: 'moduleIds deve ser um array de IDs' });
  }

  await prisma.$transaction(
    moduleIds.map((id, index) => 
      prisma.module.update({
        where: { id },
        data: { order: index }
      })
    )
  );

  res.status(200).json({ message: 'Ordem dos módulos atualizada com sucesso' });
});

// 9. Excluir Módulo (ADMIN)
export const deleteModule = catchAsync(async (req, res) => {
  const { moduleId } = req.params;
  await prisma.module.delete({
    where: { id: moduleId }
  });
  res.status(204).send();
});

// 10. Editar Aula (ADMIN)
export const updateLesson = catchAsync(async (req, res) => {
  const { lessonId } = req.params;
  const { title, videoUrl, duration, description, content } = req.body;
  
  const data = {};
  if (title !== undefined) data.title = title.trim();
  if (videoUrl !== undefined) data.videoUrl = videoUrl;
  if (duration !== undefined) data.duration = duration;
  if (description !== undefined) data.description = description;
  if (content !== undefined) data.content = content;

  const updatedLesson = await prisma.lesson.update({
    where: { id: lessonId },
    data
  });
  res.status(200).json(updatedLesson);
});

// 11. Excluir Aula (ADMIN)
export const deleteLesson = catchAsync(async (req, res) => {
  const { lessonId } = req.params;
  await prisma.lesson.delete({
    where: { id: lessonId }
  });
  res.status(204).send();
});