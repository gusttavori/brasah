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

  // Busca curso por ID
  obterPorId: async (id) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  criar: async (dadosCurso) => {
    const response = await api.post('/courses', dadosCurso);
    return response.data;
  },

  atualizar: async (id, dadosCurso) => {
    const response = await api.put(`/courses/${id}`, dadosCurso);
    return response.data;
  },

  excluir: async (id) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },

  // Conteúdo completo de aulas do curso
  obterConteudo: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/lessons`);
    return response.data;
  },

  // Conteúdo público para visualização antes de matricular
  obterConteudoPublico: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/lessons/public`);
    return response.data;
  }
};