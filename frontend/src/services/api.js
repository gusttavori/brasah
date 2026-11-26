import axios from 'axios';

// Conexão base configurável via variável de ambiente VITE_API_URL
const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: rawBaseUrl.replace(/\/+$/, ''),
});

// Interceptador: anexa o token de autenticação JWT da ABSOLUTE MOBILE
api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem('@AbsoluteMobile:token') ||
    localStorage.getItem('@BSHFilmes:token') ||
    localStorage.getItem('@Brasah:token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Interceptador de resposta: trata expiração de token e bloqueio imediato de conta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const errorMsg = (
      error.response?.data?.error ||
      error.response?.data?.message ||
      ''
    ).toLowerCase();

    const isLoginRequest = error.config?.url?.includes('/auth/login');
    const isBlocked = status === 403 && errorMsg.includes('bloqueada');
    const isUnauthorized = status === 401 && !isLoginRequest;

    if (isBlocked || isUnauthorized) {
      ['@AbsoluteMobile', '@BSHFilmes', '@Brasah', '@Absolute'].forEach((prefix) => {
        localStorage.removeItem(`${prefix}:token`);
        localStorage.removeItem(`${prefix}:user`);
      });

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;