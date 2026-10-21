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

  // SEGURANÇA: Sempre cadastra como STUDENT. Ninguém pode se auto-promover a ADMIN pelo cadastro público!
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

  if (user.status === 'Bloqueado') {
    const error = new Error('Sua conta está bloqueada. Entre em contato com o suporte da BRASAH.');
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
// RECUPERAÇÃO REAL DE SENHA (ANTI-ENUMERAÇÃO + CRIPTOGRAFIA SEGURA)
// ====================================================================
export const requestPasswordReset = async (email) => {
  if (!email || !email.includes('@')) {
    return {
      message: 'Se o endereço estiver cadastrado, as instruções de recuperação foram enviadas para o seu e-mail.'
    };
  }

  const normalizedEmail = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail }
  });

  // Resposta genérica constante para evitar enumeração de usuários
  const genericResponse = {
    message: 'Se o endereço estiver cadastrado, as instruções de recuperação foram enviadas para o seu e-mail.'
  };

  if (!user || user.status === 'Bloqueado') {
    return genericResponse;
  }

  // Gera token seguro e seu hash SHA-256
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutos

  // Invalida tokens anteriores não usados
  await prisma.passwordResetToken.updateMany({
    where: { email: normalizedEmail, used: false },
    data: { used: true }
  });

  // Salva no banco de dados
  await prisma.passwordResetToken.create({
    data: {
      tokenHash,
      email: normalizedEmail,
      userId: user.id,
      expiresAt,
      used: false
    }
  });

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const resetUrl = `${frontendUrl}/redefinir-senha?token=${rawToken}`;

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

  const resetRecord = await prisma.passwordResetToken.findUnique({
    where: { tokenHash }
  });

  if (!resetRecord || resetRecord.used) {
    const error = new Error('Este link de recuperação já foi utilizado ou é inválido. Solicite uma nova recuperação.');
    error.statusCode = 400;
    throw error;
  }

  if (new Date() > new Date(resetRecord.expiresAt)) {
    const error = new Error('Este link de recuperação expirou (validade: 30 minutos). Solicite uma nova recuperação.');
    error.statusCode = 400;
    throw error;
  }

  // Criptografa nova senha
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  // Atualiza senha do usuário
  await prisma.user.update({
    where: { email: resetRecord.email },
    data: { password: hash }
  });

  // Marca token como consumido (impede reutilização)
  await prisma.passwordResetToken.update({
    where: { id: resetRecord.id },
    data: { used: true }
  });

  return {
    message: 'Senha redefinida com sucesso! Você já pode fazer login na BRASAH.'
  };
};