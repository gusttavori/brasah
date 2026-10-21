import api from './api';

export const authService = {
  // Lida com o Login
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  // Busca os dados do usuário usando o Token
  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Envia os dados novos do Perfil para o servidor
  updateProfile: async (dados) => {
    const response = await api.put('/auth/update-profile', dados);
    return response.data;
  },

  // Solicita recuperação de senha
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Redefine a senha com o token
  resetPassword: async ({ token, password }) => {
    const response = await api.post('/auth/reset-password', { token, password });
    return response.data;
  }
};