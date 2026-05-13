import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js'; // <-- Correção feita aqui: adicionei as chaves {}
import { generateToken } from '../utils/jwt.js';

export const registerUser = async ({ email, password, role }) => {
  const userExists = await prisma.user.findUnique({ where: { email } });
  
  if (userExists) {
    const error = new Error('Usuário já existe');
    error.statusCode = 400;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  const user = await prisma.user.create({
    data: {
      email,
      password: hash,
      role: role || 'STUDENT',
    },
  });

  user.password = undefined;
  const token = generateToken({ id: user.id, role: user.role });

  return { user, token };
};

export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    const error = new Error('Credenciais inválidas');
    error.statusCode = 401;
    throw error;
  }

  user.password = undefined;
  const token = generateToken({ id: user.id, role: user.role });

  return { user, token };
};

export const getUserProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      enrollments: true,
      progress: true
    }
  });

  if (!user) {
    const error = new Error('Usuário não encontrado');
    error.statusCode = 404;
    throw error;
  }

  user.password = undefined;
  return user;
};