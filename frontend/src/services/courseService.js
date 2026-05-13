import api from './api';

export const courseService = {
  // Rota Protegida
  listarTodos: async () => {
    const response = await api.get('/courses');
    return response.data;
  },

  // --- NOVA ROTA PÚBLICA (Landing Page) ---
  listarPublicos: async () => {
    const response = await api.get('/courses/public');
    return response.data;
  },

  criar: async (dadosCurso) => {
    const response = await api.post('/courses', dadosCurso);
    return response.data;
  },

  excluir: async (id) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  }
};