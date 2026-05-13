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
    // O backend já manda o formato { cursoNome, modulos }
    return response.data; 
  },

  // Marca (ou desmarca) uma aula como concluída
  marcarAulaConcluida: async (lessonId) => {
    const response = await api.post(`/lessons/${lessonId}/complete`);
    return response.data;
  }
};