import { prisma } from '../config/prisma.js';
import { catchAsync } from '../utils/catchAsync.js';

// Busca os dados consolidados para o Dashboard do Aluno
export const getDashboard = catchAsync(async (req, res) => {
  const userId = req.userId;

  // 1. Busca todas as matrículas do usuário
  const enrollments = await prisma.enrollment.findMany({
    where: { userId, status: 'ACTIVE' },
    include: {
      course: {
        include: {
          lessons: { select: { id: true } } // Só precisamos do ID para contar o total
        }
      }
    },
    orderBy: { updatedAt: 'desc' } // Mantém os acessados mais recentemente no topo
  });

  // 2. Busca todas as aulas que esse usuário já marcou como concluída
  const userProgress = await prisma.lessonProgress.findMany({
    where: { userId, completed: true }
  });

  // 3. Molda os dados exatamente no formato que o Frontend espera
  const todosOsCursos = enrollments.map(enrol => {
    const totalAulas = enrol.course.lessons.length;
    
    // Conta quantas aulas deste curso específico o aluno já concluiu
    const aulasConcluidas = userProgress.filter(p => 
      enrol.course.lessons.some(l => l.id === p.lessonId)
    ).length;

    return {
      id: enrol.course.id,
      nome: enrol.course.title,
      aulasConcluidas,
      totalAulas,
      imagemUrl: enrol.course.thumbnail || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600"
    };
  });

  const cursosMatriculados = todosOsCursos.length;
  
  // Calcula o progresso médio
  const progressoMedio = cursosMatriculados > 0 
    ? Math.round(todosOsCursos.reduce((acc, curr) => acc + (curr.totalAulas > 0 ? (curr.aulasConcluidas / curr.totalAulas) * 100 : 0), 0) / cursosMatriculados)
    : 0;

  // Define o curso para continuar
  const cursoParaContinuar = todosOsCursos.length > 0 ? todosOsCursos[0] : null;

  res.status(200).json({
    cursosMatriculados,
    progressoMedio,
    ultimoAcesso: "Hoje",
    cursoParaContinuar,
    todosOsCursos
  });
});