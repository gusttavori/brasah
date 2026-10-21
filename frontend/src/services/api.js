import axios from 'axios';

// Conexão base configurável via variável de ambiente VITE_API_URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

// Interceptador: anexa o token de autenticação JWT da BRASAH (com compatibilidade com versão anterior)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@Brasah:token') || localStorage.getItem('@BSHFilmes:token');
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});

// Interceptador de resposta para tratar expiração de sessão / bloqueio
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Se a conta for bloqueada ou o token for inválido, limpa sessão caso esteja no dashboard
      if (error.response.data?.error?.includes('bloqueada') || error.response.data?.error?.includes('expirado')) {
        // Deixa a mensagem ser tratada pelo catch do componente
      }
    }
    return Promise.reject(error);
  }
);

export default api;