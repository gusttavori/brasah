import api from './api';

export const adminService = {
  // Busca todos os alunos cadastrados no banco
  listarAlunos: async () => {
    const response = await api.get('/student');
    return response.data;
  },

  // Altera o status do aluno no banco (Ativo <-> Bloqueado)
  alterarStatusAluno: async (alunoId, novoStatus) => {
    const response = await api.put(`/student/${alunoId}/status`, { status: novoStatus });
    return response.data;
  },

  // Gera link de redefinição seguro para o aluno
  gerarLinkReset: async (alunoId) => {
    const response = await api.post(`/student/${alunoId}/reset-link`);
    return response.data;
  },

  // Busca os dados reais do Dashboard (Métricas e Transações)
  obterEstatisticasDashboard: async () => {
    const response = await api.get('/student/admin-dashboard');
    return response.data;
  },

  // Busca os cursos cadastrados para mapeamento na integração Kiwify
  listarCursos: async () => {
    const response = await api.get('/courses');
    return response.data;
  },

  // Busca as configurações globais da plataforma (Admin)
  obterConfiguracoes: async () => {
    const response = await api.get('/settings');
    return response.data;
  },

  // Atualiza as configurações globais da plataforma (Admin)
  salvarConfiguracoes: async (dadosConfiguracao) => {
    const response = await api.put('/settings', dadosConfiguracao);
    return response.data;
  }
};