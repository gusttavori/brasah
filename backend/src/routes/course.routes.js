import express from 'express';
import prisma from '../prisma.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js'; // Importando os SEUS middlewares

const router = express.Router();

// ==========================================
// ROTAS PROTEGIDAS (Apenas ADMIN e INSTRUCTOR)
// ==========================================

// 1. CRIAR um novo curso
router.post('/', authenticate, authorize(['ADMIN', 'INSTRUCTOR']), async (req, res) => {
  try {
    const { title, description, price } = req.body;

    const course = await prisma.course.create({
      data: {
        title,
        description,
        price,
        authorId: req.userId // O ID que o seu middleware 'authenticate' injetou na requisição!
      }
    });

    res.status(201).json({ message: 'Curso criado com sucesso!', course });
  } catch (error) {
    console.error("Erro ao criar curso:", error);
    res.status(500).json({ error: 'Erro interno ao criar o curso.' });
  }
});

// 2. ATUALIZAR um curso existente
router.put('/:id', authenticate, authorize(['ADMIN', 'INSTRUCTOR']), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price } = req.body;

    const course = await prisma.course.update({
      where: { id },
      data: { title, description, price }
    });

    res.json({ message: 'Curso atualizado com sucesso!', course });
  } catch (error) {
    console.error("Erro ao atualizar curso:", error);
    res.status(500).json({ error: 'Erro ao atualizar o curso. Verifique se o ID está correto.' });
  }
});

// 3. DELETAR um curso
router.delete('/:id', authenticate, authorize(['ADMIN', 'INSTRUCTOR']), async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.course.delete({
      where: { id }
    });

    res.json({ message: 'Curso deletado com sucesso!' });
  } catch (error) {
    console.error("Erro ao deletar curso:", error);
    res.status(500).json({ error: 'Erro ao deletar o curso.' });
  }
});

// ==========================================
// ROTAS DE LEITURA (Podem ser acessadas por alunos logados também)
// ==========================================

// 4. LISTAR todos os cursos
router.get('/', authenticate, async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        _count: {
          select: { lessons: true, enrollments: true } // Traz a contagem de aulas e alunos matriculados
        }
      }
    });
    
    res.json(courses);
  } catch (error) {
    console.error("Erro ao listar cursos:", error);
    res.status(500).json({ error: 'Erro ao buscar cursos.' });
  }
});

// 5. BUSCAR um curso específico com seus módulos/aulas
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        lessons: {
          orderBy: { order: 'asc' } // Traz as aulas ordenadas para o player
        }
      }
    });

    if (!course) {
      return res.status(404).json({ error: 'Curso não encontrado.' });
    }

    res.json(course);
  } catch (error) {
    console.error("Erro ao buscar curso:", error);
    res.status(500).json({ error: 'Erro ao buscar os detalhes do curso.' });
  }
});

export default router;