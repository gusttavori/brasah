import api from './api';

export const studentService = {
  // Busca os dados do Dashboard
  getDashboard: async () => {
    const response = await api.get('/student/dashboard');
    return response.data;
  },

  // Busca a árvore completa de Módulos e Aulas do curso
  getConteudoCurso: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/lessons`); 
    return response.data; 
  },

  // Busca a visualização pública da grade de um curso
  getConteudoPublico: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/lessons/public`);
    return response.data;
  },

  // Marca (ou desmarca) uma aula como concluída
  marcarAulaConcluida: async (lessonId) => {
    const response = await api.post(`/lessons/${lessonId}/complete`);
    return response.data;
  },

  // Salva o progresso contínuo de reprodução (segundos assistidos e percentual)
  salvarProgressoReproducao: async (lessonId, { lastPosition, percent, completed }) => {
    const response = await api.post(`/lessons/${lessonId}/progress`, { 
      lastPosition, 
      percent, 
      completed 
    });
    return response.data;
  },

  // Obtém o progresso salvo da aula para retomar a reprodução
  obterProgressoAula: async (lessonId) => {
    const response = await api.get(`/lessons/${lessonId}/progress`);
    return response.data;
  }
};