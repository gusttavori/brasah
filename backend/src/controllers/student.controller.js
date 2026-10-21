import { prisma } from '../config/prisma.js';
import { catchAsync } from '../utils/catchAsync.js';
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

    // Encontra a primeira aula pendente ou a primeira do curso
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

  res.status(200).json({
    cursosMatriculados,
    progressoMedio,
    ultimoAcesso: "Hoje",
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
    // Calcula progresso real através das matrículas e aulas concluídas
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
// 3. Atualizar Status (Bloquear/Liberar Aluno)
// ====================================================================
export const updateStudentStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Ativo', 'Bloqueado'].includes(status)) {
    return res.status(400).json({ error: 'Status inválido. Permitido: Ativo ou Bloqueado' });
  }

  // Previne que o administrador altere o status da sua própria conta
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
  // Contagem de Alunos reais
  const totalAlunos = await prisma.user.count({
    where: { role: 'STUDENT' }
  });

  // Novas Matrículas (Últimos 30 dias)
  const trintaDiasAtras = new Date();
  trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);
  const novasMatriculas = await prisma.enrollment.count({
    where: { createdAt: { gte: trintaDiasAtras } }
  });

  // Matrículas ativas e receita
  const matriculasAtivas = await prisma.enrollment.findMany({
    where: { status: 'ACTIVE' },
    include: { course: true }
  });
  
  const receitaBruta = matriculasAtivas.reduce((acc, curr) => acc + (curr.course.price || 0), 0);
  const receitaFormatada = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(receitaBruta);

  // Aulas Concluídas no total
  const aulasConcluidas = await prisma.lessonProgress.count({
    where: { completed: true }
  });

  // Últimas Transações baseadas nas matrículas reais
  const ultimasMatriculas = await prisma.enrollment.findMany({
    take: 8,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { nome: true, email: true } },
      course: { select: { title: true, price: true } }
    }
  });

  const transacoesFormatadas = ultimasMatriculas.map(matricula => {
    let statusTexto = "Pendente";
    if (matricula.status === "ACTIVE" || matricula.status === "COMPLETED") statusTexto = "Aprovado";
    if (matricula.status === "CANCELLED") statusTexto = "Reembolsado";

    const valorCurso = matricula.course.price || 0;

    return {
      id: `TRX-${matricula.id.substring(0, 8).toUpperCase()}`,
      aluno: matricula.user.nome || "Aluno",
      email: matricula.user.email,
      curso: matricula.course.title,
      data: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(matricula.createdAt),
      valor: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valorCurso),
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

  // Gera token criptográfico seguro
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hora de validade

  // Invalida tokens anteriores não usados
  await prisma.passwordResetToken.updateMany({
    where: { email: student.email, used: false },
    data: { used: true }
  });

  // Salva novo token
  await prisma.passwordResetToken.create({
    data: {
      tokenHash,
      email: student.email,
      userId: student.id,
      expiresAt,
      used: false
    }
  });

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const resetLink = `${frontendUrl}/redefinir-senha?token=${rawToken}`;

  res.status(200).json({
    message: 'Link de redefinição de senha gerado com sucesso',
    resetLink,
    alunoNome: student.nome || 'Aluno',
    alunoEmail: student.email,
    expiresIn: '60 minutos'
  });
});