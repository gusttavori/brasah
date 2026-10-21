import * as authService from '../services/auth.service.js';
import { catchAsync } from '../utils/catchAsync.js';
import { prisma } from '../config/prisma.js';
import bcrypt from 'bcryptjs';

export const register = catchAsync(async (req, res) => {
  const result = await authService.registerUser(req.body);
  res.status(201).json(result);
});

export const login = catchAsync(async (req, res) => {
  const result = await authService.loginUser(req.body);
  res.status(200).json(result);
});

export const getMe = catchAsync(async (req, res) => {
  const user = await authService.getUserProfile(req.userId);
  res.status(200).json(user);
});

export const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  const result = await authService.requestPasswordReset(email);
  res.status(200).json(result);
});

export const resetPassword = catchAsync(async (req, res) => {
  const { token, password } = req.body;
  const result = await authService.resetPasswordWithToken({ token, password });
  res.status(200).json(result);
});

export const updateProfile = catchAsync(async (req, res) => {
  const userId = req.userId;
  const { nome, password, avatarUrl } = req.body;

  const updateData = {};
  
  if (nome && nome.trim()) {
    updateData.nome = nome.trim();
  }

  if (avatarUrl !== undefined) {
    updateData.avatarUrl = avatarUrl;
  }

  if (password && password.trim() !== "") {
    if (password.length < 6) {
      return res.status(400).json({ error: "A nova senha deve possuir no mínimo 6 caracteres." });
    }
    const salt = await bcrypt.genSalt(10);
    updateData.password = await bcrypt.hash(password, salt);
  }

  if (Object.keys(updateData).length === 0) {
    return res.status(200).json({ message: "Nenhuma alteração foi realizada." });
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: { id: true, nome: true, email: true, role: true, avatarUrl: true, status: true } 
  });

  res.status(200).json({
    message: "Perfil atualizado com sucesso!",
    user: updatedUser
  });
});