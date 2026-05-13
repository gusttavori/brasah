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

// FUNÇÃO ATUALIZADA: Agora salva a foto (avatarUrl)
export const updateProfile = catchAsync(async (req, res) => {
  try {
    const userId = req.userId;
    const { nome, password, avatarUrl } = req.body;

    const updateData = {};
    
    if (nome) updateData.nome = nome; 

    // ✅ CORREÇÃO: Salva a foto no banco se ela for enviada
    if (avatarUrl) {
      updateData.avatarUrl = avatarUrl;
    }

    if (password && password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(200).json({ message: "Nenhuma alteração foi feita." });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      // ✅ CORREÇÃO: Pede para o banco devolver a foto nova também
      select: { id: true, nome: true, email: true, role: true, avatarUrl: true } 
    });

    res.status(200).json({
      message: "Perfil atualizado com sucesso!",
      user: updatedUser
    });

  } catch (error) {
    console.error("❌ ERRO NO UPDATE PROFILE:", error);
    res.status(500).json({ error: "Erro interno ao atualizar o perfil." });
  }
});