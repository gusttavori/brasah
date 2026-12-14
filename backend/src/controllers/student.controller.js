import { prisma } from '../config/prisma.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendWelcomeEmail } from '../services/email.service.js';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// ====================================================================
// 1. Dashboard do Aluno
// ====================================================================
export const getDashboard = catchAsync(async (req, res) => {
  const userId = req.userId;

  const enrollments = await prisma.enrollment.findMany({
    where: { userId, status: 'ACTIVE' },
    include: {
      course: {
        include: {
          lessons: {
            select: { id: true, title: true, duration: true },
            orderBy: { order: 'asc' }
          }
        }
      }
    },
    orderBy: { updatedAt: 'desc' }
  });

  const userProgress = await prisma.lessonProgress.findMany({
    where: { userId }
  });

  const progressMap = new Map();
  userProgress.forEach(p => progressMap.set(p.lessonId, p));

  const todosOsCursos = enrollments.map(enrol => {
    const totalAulas = enrol.course.lessons.length;
    const aulasConcluidas = enrol.course.lessons.filter(l => {
      const p = progressMap.get(l.id);
      return p && p.completed;
    }).length;

    const proximaAula = enrol.course.lessons.find(l => {
      const p = progressMap.get(l.id);
      return !p || !p.completed;
    }) || enrol.course.lessons[0] || null;

    return {
      id: enrol.course.id,
      nome: enrol.course.title,
      descricao: enrol.course.description,
      aulasConcluidas,
      totalAulas,
      proximaAulaId: proximaAula ? proximaAula.id : null,
      imagemUrl: enrol.course.thumbnail || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600"
    };
  });

  const cursosMatriculados = todosOsCursos.length;
  const progressoMedio = cursosMatriculados > 0
    ? Math.round(todosOsCursos.reduce((acc, curr) => acc + (curr.totalAulas > 0 ? (curr.aulasConcluidas / curr.totalAulas) * 100 : 0), 0) / cursosMatriculados)
    : 0;

  const platformSettings = cursosMatriculados > 0
    ? await prisma.platformSettings
        .findUnique({
          where: { id: 'default' },
          select: {
            bonusTitle: true,
            bonusDescription: true,
            bonusCoverUrl: true,
            bonusUrl: true,
            vipGroupTitle: true,
            vipGroupDescription: true,
            vipGroupUrl: true,
          }
        })
        .catch(() => null)
    : null;

  res.status(200).json({
    cursosMatriculados,
    progressoMedio,
    ultimoAcesso: "Hoje",
    bonusTitle: platformSettings?.bonusTitle || null,
    bonusDescription: platformSettings?.bonusDescription || null,
    bonusCoverUrl: platformSettings?.bonusCoverUrl || null,
    bonusUrl: platformSettings?.bonusUrl || null,
    vipGroupTitle: platformSettings?.vipGroupTitle || null,
    vipGroupDescription: platformSettings?.vipGroupDescription || null,
    vipGroupUrl: platformSettings?.vipGroupUrl || null,
    cursoParaContinuar: todosOsCursos.length > 0 ? todosOsCursos[0] : null,
    todosOsCursos
  });
});

// ====================================================================
// 2. Lista de Alunos (Painel Admin - Dados Reais com Progresso Real)
// ====================================================================
export const getAllStudents = catchAsync(async (req, res) => {
  const users = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    select: {
      id: true,
      nome: true,
      email: true,
      avatarUrl: true,
      status: true,
      createdAt: true,
      enrollments: {
        where: { status: 'ACTIVE' },
        include: {
          course: {
            include: {
              lessons: { select: { id: true } }
            }
          }
        }
      },
      progress: {
        where: { completed: true },
        select: { lessonId: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const formattedStudents = users.map(student => {
    const totalAulasGeral = student.enrollments.reduce((acc, curr) => acc + curr.course.lessons.length, 0);
    const aulasConcluidas = student.progress.length;
    const progressoReal = totalAulasGeral > 0
      ? Math.min(100, Math.round((aulasConcluidas / totalAulasGeral) * 100))
      : 0;

    const cursoNome = student.enrollments.length > 0
      ? student.enrollments[0].course.title + (student.enrollments.length > 1 ? ` (+${student.enrollments.length - 1})` : '')
      : "Sem matrícula";

    return {
      id: student.id,
      nome: student.nome || "Aluno",
      email: student.email,
      avatarUrl: student.avatarUrl,
      curso: cursoNome,
      progresso: progressoReal,
      status: student.status || "Ativo",
      createdAt: student.createdAt
    };
  });

  res.status(200).json(formattedStudents);
});

// ====================================================================
// 2.1 Cadastrar / Matricular Aluno Manualmente (ADMIN)
// ====================================================================
export const createStudentManual = catchAsync(async (req, res) => {
  const { nome, email, courseId, password, sendEmail = true } = req.body;

  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'O e-mail do aluno é obrigatório.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Informe um endereço de e-mail válido.' });
  }

  const cleanName = nome?.trim() || normalizedEmail.split('@')[0];

  let selectedCourse = null;
  if (courseId) {
    selectedCourse = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, title: true }
    });

    if (!selectedCourse) {
      return res.status(404).json({ error: 'Curso selecionado não encontrado.' });
    }
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      enrollments: {
        where: { status: 'ACTIVE' },
        include: { course: { select: { title: true } } }
      }
    }
  });

  if (existingUser) {
    if (existingUser.role !== 'STUDENT') {
      return res.status(400).json({
        error: 'Este e-mail pertence a uma conta administrativa ou de instrutor.'
      });
    }

    if (!selectedCourse) {
      return res.status(409).json({
        error: 'Já existe um aluno cadastrado com este e-mail. Selecione um curso para adicionar matrícula.'
      });
    }

    const alreadyEnrolled = existingUser.enrollments.some(
      (enrol) => enrol.courseId === selectedCourse.id
    );

    if (alreadyEnrolled) {
      return res.status(409).json({
        error: 'Este aluno já possui matrícula ativa neste curso.'
      });
    }

    await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: existingUser.id,
          courseId: selectedCourse.id
        }
      },
      update: { status: 'ACTIVE', amountPaid: 0, source: 'MANUAL' },
      create: {
        userId: existingUser.id,
        courseId: selectedCourse.id,
        status: 'ACTIVE',
        amountPaid: 0,
        source: 'MANUAL'
      }
    });

    const totalCursosAtivos = existingUser.enrollments.length + 1;
    const cursoLabel =
      selectedCourse.title + (totalCursosAtivos > 1 ? ` (+${totalCursosAtivos - 1})` : '');

    return res.status(200).json({
      message: 'Aluno já possuía cadastro. Nova matrícula ativada com sucesso!',
      isNewUser: false,
      emailSent: false,
      student: {
        id: existingUser.id,
        nome: existingUser.nome || cleanName,
        email: existingUser.email,
        avatarUrl: existingUser.avatarUrl,
        curso: cursoLabel,
        progresso: 0,
        status: existingUser.status || 'Ativo',
        createdAt: existingUser.createdAt
      }
    });
  }

  const plainPassword = password?.trim() || `Abs@${crypto.randomBytes(3).toString('hex')}`;
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const newUser = await prisma.user.create({
    data: {
      nome: cleanName,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'STUDENT',
      status: 'Ativo',
      ...(selectedCourse
        ? {
            enrollments: {
              create: {
                courseId: selectedCourse.id,
                status: 'ACTIVE',
                amountPaid: 0,
                source: 'MANUAL'
              }
            }
          }
        : {})
    }
  });

  let emailSent = false;
  if (sendEmail !== false) {
    try {
      const courseTitleForEmail = selectedCourse?.title || 'Formação ABSOLUTE MOBILE';
      const mailResult = await sendWelcomeEmail(
        newUser.email,
        plainPassword,
        courseTitleForEmail
      );
      emailSent = Boolean(mailResult && !mailResult.skipped);
    } catch (mailError) {
      console.error('❌ Erro ao enviar e-mail de boas-vindas ao cadastrar aluno:', mailError.message);
    }
  }

  return res.status(201).json({
    message: emailSent
      ? 'Aluno cadastrado e e-mail de acesso enviado com sucesso!'
      : 'Aluno cadastrado com sucesso!',
    isNewUser: true,
    temporaryPassword: plainPassword,
    emailSent,
    student: {
      id: newUser.id,
      nome: newUser.nome,
      email: newUser.email,
      avatarUrl: newUser.avatarUrl,
      curso: selectedCourse ? selectedCourse.title : 'Sem matrícula',
      progresso: 0,
      status: newUser.status,
      createdAt: newUser.createdAt
    }
  });
});

// ====================================================================
// 3. Atualizar Status (Bloquear/Liberar Aluno)
// ====================================================================
export const updateStudentStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Ativo', 'Bloqueado'].includes(status)) {
    return res.status(400).json({ error: 'Status inválido. Permitido: Ativo ou Bloqueado' });
  }

  if (id === req.userId) {
    return res.status(400).json({ error: 'Você não pode alterar o status da sua própria conta' });
  }

  const targetUser = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true }
  });

  if (!targetUser) {
    return res.status(404).json({ error: 'Aluno não encontrado' });
  }

  if (targetUser.role === 'ADMIN') {
    return res.status(403).json({ error: 'Não é permitido alterar o status de contas administrativas por este painel' });
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: { status },
    select: { id: true, nome: true, email: true, status: true }
  });

  res.status(200).json(updatedUser);
});

// ====================================================================
// 4. Estatísticas e Transações Reais para o Admin Dashboard
// ====================================================================
export const getAdminDashboardStats = catchAsync(async (req, res) => {
  const totalAlunos = await prisma.user.count({
    where: { role: 'STUDENT' }
  });

  const trintaDiasAtras = new Date();
  trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);
  const novasMatriculas = await prisma.enrollment.count({
    where: { createdAt: { gte: trintaDiasAtras } }
  });

  const matriculasAtivas = await prisma.enrollment.findMany({
    where: { status: 'ACTIVE' }
  });

  const receitaBruta = matriculasAtivas.reduce(
    (acc, curr) => acc + (Number(curr.amountPaid) || 0),
    0
  );
  const receitaFormatada = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(receitaBruta);

  const progressosConcluidos = await prisma.lessonProgress.findMany({
    where: { completed: true }
  });

  const aulasConcluidas = progressosConcluidos.length;

  const diasLabels = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const agora = new Date();
  const diaSemanaAtual = agora.getDay();
  const diffParaSegunda = diaSemanaAtual === 0 ? -6 : 1 - diaSemanaAtual;

  const inicioSemana = new Date(agora);
  inicioSemana.setDate(agora.getDate() + diffParaSegunda);
  inicioSemana.setHours(0, 0, 0, 0);

  const fimSemana = new Date(inicioSemana);
  fimSemana.setDate(inicioSemana.getDate() + 6);
  fimSemana.setHours(23, 59, 59, 999);

  const contagemPorDia = [0, 0, 0, 0, 0, 0, 0];
  progressosConcluidos.forEach((item) => {
    const dataRef = item.completedAt || item.updatedAt || item.createdAt;
    if (!dataRef) return;
    const d = new Date(dataRef);
    if (d >= inicioSemana && d <= fimSemana) {
      const idx = d.getDay() === 0 ? 6 : d.getDay() - 1;
      contagemPorDia[idx] += 1;
    }
  });

  const maxAulasDia = Math.max(...contagemPorDia, 1);
  const engajamentoSemanal = diasLabels.map((dia, idx) => {
    const total = contagemPorDia[idx];
    return {
      dia,
      total,
      valor: total > 0 ? Math.round((total / maxAulasDia) * 100) : 0
    };
  });

  const ultimasMatriculas = await prisma.enrollment.findMany({
    take: 8,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { nome: true, email: true } },
      course: { select: { title: true } }
    }
  });

  const transacoesFormatadas = ultimasMatriculas.map(matricula => {
    let statusTexto = "Pendente";
    if (matricula.status === "ACTIVE" || matricula.status === "COMPLETED") {
      statusTexto = matricula.source === "MANUAL" ? "Manual" : "Aprovado";
    }
    if (matricula.status === "CANCELLED") statusTexto = "Reembolsado";

    const valorPago = Number(matricula.amountPaid) || 0;

    return {
      id: matricula.orderId
        ? `#${matricula.orderId.substring(0, 10).toUpperCase()}`
        : `TRX-${matricula.id.substring(0, 8).toUpperCase()}`,
      aluno: matricula.user.nome || "Aluno",
      email: matricula.user.email,
      curso: matricula.course.title,
      data: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(matricula.createdAt),
      valor: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valorPago),
      status: statusTexto
    };
  });

  res.status(200).json({
    stats: {
      totalAlunos,
      novasMatriculas,
      receitaMensal: receitaFormatada,
      aulasConcluidas
    },
    engajamentoSemanal,
    transacoes: transacoesFormatadas
  });
});

// ====================================================================
// 5. Gerar Link de Redefinição de Senha Seguro para o Aluno (ADMIN)
// ====================================================================
export const generateStudentResetLink = catchAsync(async (req, res) => {
  const { id } = req.params;

  const student = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, nome: true }
  });

  if (!student) {
    return res.status(404).json({ error: 'Aluno não encontrado' });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.user.update({
    where: { id: student.id },
    data: {
      resetPasswordToken: tokenHash,
      resetPasswordExpires: expiresAt
    }
  });

  await prisma.passwordResetToken.updateMany({
    where: { email: student.email, used: false },
    data: { used: true }
  });

  await prisma.passwordResetToken.create({
    data: {
      tokenHash,
      email: student.email,
      userId: student.id,
      expiresAt,
      used: false
    }
  });

  const configuredFrontendUrl = process.env.FRONTEND_URL;
  if (!configuredFrontendUrl && process.env.NODE_ENV === 'production') {
    throw new Error('FRONTEND_URL environment variable is required in production');
  }
  const frontendUrl = configuredFrontendUrl || 'http://localhost:5173';
  const resetLink = `${frontendUrl}/redefinir-senha/${rawToken}`;

  res.status(200).json({
    message: 'Link de redefinição de senha gerado com sucesso',
    resetLink,
    alunoNome: student.nome || 'Aluno',
    alunoEmail: student.email,
    expiresIn: '60 minutos'
  });
});