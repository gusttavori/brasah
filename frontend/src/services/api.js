import axios from 'axios';

// Cria a conexão base apontando para o seu backend Node.js
const api = axios.create({
  baseURL: 'http://localhost:3000',
});

// Interceptador: Antes de qualquer requisição sair do React, ele pega o Token e anexa.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@BSHFilmes:token');
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});

export default api;