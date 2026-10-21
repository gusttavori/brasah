import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido ou inválido' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    // Busca usuário ativo no banco para garantir que não foi deletado ou bloqueado
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, nome: true, role: true, status: true }
    });

    if (!user) {
      return res.status(401).json({ error: 'Usuário não encontrado ou sessão inválida' });
    }

    if (user.status === 'Bloqueado') {
      return res.status(403).json({ error: 'Sua conta está bloqueada. Entre em contato com o suporte da BRASAH.' });
    }

    req.userId = user.id;
    req.userRole = user.role;
    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Token expirado ou inválido' });
  }
};

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    if (!roles.includes(req.userRole)) {
      return res.status(403).json({ error: 'Acesso negado: permissão insuficiente para realizar esta operação' });
    }

    return next();
  };
};

export const requireAdmin = requireRole('ADMIN');