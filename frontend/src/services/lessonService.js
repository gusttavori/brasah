import api from './api';

export const lessonService = {
  // Rota Protegida
  listarPorCurso: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/lessons`);
    return response.data;
  },

  // Rota Pública (Landing Page / Vitrine)
  listarPorCursoPublico: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/lessons/public`);
    return response.data;
  },

  // ================= MÓDULOS =================
  criarModulo: async (dadosModulo) => {
    const response = await api.post('/modules', dadosModulo);
    return response.data;
  },
  
  atualizarModulo: async (moduleId, dados) => {
    const response = await api.put(`/modules/${moduleId}`, dados);
    return response.data;
  },

  reordenarModulos: async (moduleIds) => {
    const response = await api.put('/modules/reorder', { moduleIds });
    return response.data;
  },

  excluirModulo: async (moduleId) => {
    const response = await api.delete(`/modules/${moduleId}`);
    return response.data;
  },

  // ================= AULAS ===================
  criarAula: async (dadosAula) => {
    const response = await api.post('/lessons', dadosAula);
    return response.data;
  },

  atualizarAula: async (lessonId, dados) => {
    const response = await api.put(`/lessons/${lessonId}`, dados);
    return response.data;
  },

  excluirAula: async (lessonId) => {
    const response = await api.delete(`/lessons/${lessonId}`);
    return response.data;
  }
};