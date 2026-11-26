import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../config/prisma.js';
import { generateToken } from '../utils/jwt.js';
import { sendPasswordResetEmail } from './email.service.js';

export const registerUser = async ({ email, password, nome }) => {
  if (!email || !email.includes('@')) {
    const error = new Error('Endereço de e-mail inválido');
    error.statusCode = 400;
    throw error;
  }

  if (!password || password.length < 6) {
    const error = new Error('A senha deve conter no mínimo 6 caracteres');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const userExists = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (userExists) {
    const error = new Error('Este e-mail já está cadastrado');
    error.statusCode = 400;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      nome: nome ? nome.trim() : null,
      password: hash,
      role: 'STUDENT',
      status: 'Ativo'
    },
  });

  user.password = undefined;
  const token = generateToken({ id: user.id, role: user.role });

  return { user, token };
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    const error = new Error('E-mail e senha são obrigatórios');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    const error = new Error('Credenciais inválidas. Verifique seu e-mail e senha.');
    error.statusCode = 401;
    throw error;
  }

  const statusNormalizado = user.status?.toUpperCase();
  if (statusNormalizado === 'BLOQUEADO' || statusNormalizado === 'BLOCKED') {
    const error = new Error('Sua conta está bloqueada. Entre em contato com o suporte.');
    error.statusCode = 403;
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
      enrollments: {
        include: {
          course: {
            select: { id: true, title: true, thumbnail: true }
          }
        }
      },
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

// ====================================================================
// RECUPERAÇÃO REAL DE SENHA (1 HORA DE VALIDADE + HASH SHA-256)
// ====================================================================
export const requestPasswordReset = async (email) => {
  const genericResponse = {
    message: 'Se o endereço estiver cadastrado, as instruções de recuperação foram enviadas para o seu e-mail.'
  };

  if (!email || !email.includes('@')) {
    return genericResponse;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail }
  });

  const statusNormalizado = user?.status?.toUpperCase();
  if (!user || statusNormalizado === 'BLOQUEADO' || statusNormalizado === 'BLOCKED') {
    return genericResponse;
  }

  // Gera token seguro e armazena apenas o hash SHA-256 no banco
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: tokenHash,
        resetPasswordExpires: expiresAt
      }
    });
  } catch (err) {
    console.warn('Não foi possível gravar resetPasswordToken na tabela User, tentando fallback:', err.message);
  }

  try {
    await prisma.passwordResetToken.updateMany({
      where: { email: normalizedEmail, used: false },
      data: { used: true }
    });
    await prisma.passwordResetToken.create({
      data: {
        tokenHash,
        email: normalizedEmail,
        userId: user.id,
        expiresAt,
        used: false
      }
    });
  } catch {
    // Ignora se a tabela não for utilizada
  }

  const frontendUrl = process.env.FRONTEND_URL;
  if (!frontendUrl && process.env.NODE_ENV === 'production') {
    throw new Error('FRONTEND_URL environment variable is required in production');
  }
  const resetUrl = `${frontendUrl || 'http://localhost:5173'}/redefinir-senha/${rawToken}`;

  try {
    await sendPasswordResetEmail(user.email, user.nome, resetUrl);
  } catch (emailErr) {
    console.error('Falha ao disparar e-mail de recuperação:', emailErr);
  }

  return genericResponse;
};

export const resetPasswordWithToken = async ({ token, password }) => {
  if (!token) {
    const error = new Error('Token de redefinição não informado');
    error.statusCode = 400;
    throw error;
  }

  if (!password || password.length < 6) {
    const error = new Error('A nova senha deve possuir no mínimo 6 caracteres');
    error.statusCode = 400;
    throw error;
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  // 1. Busca usuário pelo hash SHA-256 gravado no model User
  let user = null;
  try {
    user = await prisma.user.findFirst({
      where: { resetPasswordToken: tokenHash }
    });
  } catch (err) {
    console.warn('Busca de resetPasswordToken em User falhou:', err.message);
  }

  let resetRecord = null;
  // Fallback: busca na tabela PasswordResetToken via SHA-256
  if (!user) {
    try {
      resetRecord = await prisma.passwordResetToken.findUnique({
        where: { tokenHash }
      });
      if (resetRecord && !resetRecord.used) {
        user = await prisma.user.findUnique({
          where: { email: resetRecord.email }
        });
      }
    } catch {
      // Ignora erro de fallback
    }
  }

  if (!user) {
    const error = new Error('Este link de recuperação é inválido ou já foi utilizado. Solicite um novo.');
    error.statusCode = 400;
    throw error;
  }

  // Validação de expiração (1 hora)
  const expirationDate = user.resetPasswordExpires || (resetRecord ? resetRecord.expiresAt : null);
  if (expirationDate && new Date() > new Date(expirationDate)) {
    const error = new Error('Este link de recuperação expirou (validade: 1 hora). Solicite uma nova recuperação.');
    error.statusCode = 400;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hash,
      resetPasswordToken: null,
      resetPasswordExpires: null
    }
  });

  if (resetRecord) {
    try {
      await prisma.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { used: true }
      });
    } catch {}
  }

  return {
    message: 'Senha redefinida com sucesso! Você já pode fazer login na plataforma.'
  };
};