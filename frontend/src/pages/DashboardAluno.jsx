import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpenText, TrendingUp, Clock3, PlayCircle, LogOut, Sun, Moon } from "lucide-react";
import "./DashboardAluno.css";

// Dados simulados para o Dashboard
const dadosDoAluno = {
  nome: "Gustavo",
  avatarUrl: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=300",
  cursosMatriculados: 2,
  progressoMedio: 60,
  ultimoAcesso: "Hoje",
  cursoParaContinuar: {
    id: 1,
    nome: "Desenvolvimento Web Completo",
    aulasConcluidas: 22,
    totalAulas: 48,
    imagemUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600",
  },
  todosOsCursos: [
    {
      id: 1,
      nome: "Desenvolvimento Web Completo",
      aulasConcluidas: 22,
      totalAulas: 48,
      imagemUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600",
    },
    {
      id: 2,
      nome: "Marketing Digital Avançado",
      aulasConcluidas: 27,
      totalAulas: 36,
      imagemUrl: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?q=80&w=600",
    },
    {
      id: 3,
      nome: "UI e UX COM IA",
      aulasConcluidas: 27,
      totalAulas: 36,
      imagemUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=600",
    },
  ],
};

export default function DashboardAluno() {
  const navigate = useNavigate();
  // Estado para controlar o tema (inicia como escuro)
  const [temaEscuro, setTemaEscuro] = useState(true);

  const calcularProgresso = (concluidas, total) => {
    return Math.round((concluidas / total) * 100);
  };

  const handleLogout = () => {
    navigate("/");
  };

  const toggleTema = () => {
    setTemaEscuro(!temaEscuro);
  };

  return (
    // A classe principal muda dinamicamente baseada no estado
    <div className={`dashboard-aluno-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* 1. NAVBAR DO ALUNO */}
      <header className="navbar-student-dashboard">
        <div className="logo-text">
          BSH <span className="logo-highlight">FILMES</span>
        </div>

        <nav className="navbar-student-links">
          <Link to="/dashboard" className="nav-student-link active">Início</Link>
          <Link to="#" className="nav-student-link">Cursos</Link>
          <Link to="#" className="nav-student-link">Como funciona</Link>
        </nav>

        <div className="navbar-student-profile">
          {/* Botão de Troca de Tema */}
          <button onClick={toggleTema} className="btn-theme-toggle" title="Alternar Tema">
            {temaEscuro ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Link para o Perfil adicionado na imagem do avatar */}
          <Link to="/perfil">
            <img 
              src={dadosDoAluno.avatarUrl} 
              alt={dadosDoAluno.nome} 
              className="profile-avatar" 
              style={{cursor: 'pointer'}} 
            />
          </Link>
          <div className="profile-info">
            <span className="profile-name">{dadosDoAluno.nome}</span>
            <button onClick={handleLogout} className="btn-icon" title="Sair">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. CABAÇALHO DE SAUDAÇÃO */}
      <section className="dashboard-student-header fade-in-up">
        <h1 className="greeting-title-dashboard">
          Olá, <span className="text-gradient">{dadosDoAluno.nome}!</span>
        </h1>
        <p className="sub-greeting-dashboard">Continue de onde parou e evolua seus conhecimentos</p>
      </section>

      {/* 3. GRID DE ESTATÍSTICAS (GLASS CARDS) */}
      <section className="stats-grid-dashboard fade-in-up" style={{ animationDelay: "0.1s" }}>
        <div className="stat-card-dashboard glass-card">
          <div className="stat-icon-wrapper">
            <BookOpenText className="lucide-icon" size={24} />
          </div>
          <div className="stat-info-wrapper">
            <span className="stat-title">Cursos Matriculados</span>
            <span className="stat-value">{dadosDoAluno.cursosMatriculados}</span>
          </div>
        </div>

        <div className="stat-card-dashboard glass-card">
          <div className="stat-icon-wrapper">
            <TrendingUp className="lucide-icon" size={24} />
          </div>
          <div className="stat-info-wrapper">
            <span className="stat-title">Progresso Médio</span>
            <span className="stat-value">{dadosDoAluno.progressoMedio}%</span>
          </div>
        </div>

        <div className="stat-card-dashboard glass-card">
          <div className="stat-icon-wrapper">
            <Clock3 className="lucide-icon" size={24} />
          </div>
          <div className="stat-info-wrapper">
            <span className="stat-title">Último acesso</span>
            <span className="stat-value">{dadosDoAluno.ultimoAcesso}</span>
          </div>
        </div>
      </section>

      {/* 4. SEÇÃO "CONTINUE ASSISTINDO" (DESTAQUE) */}
      <section className="continue-watching-dashboard fade-in-up" style={{ animationDelay: "0.2s" }}>
        <div className="continue-watching-card-dashboard glass-card">
          <img 
            src={dadosDoAluno.cursoParaContinuar.imagemUrl} 
            alt={dadosDoAluno.cursoParaContinuar.nome} 
            className="continue-watching-image" 
          />
          <div className="continue-watching-info">
            <span className="continue-label">Continue assistindo</span>
            <h2 className="course-name">{dadosDoAluno.cursoParaContinuar.nome}</h2>
            
            <div className="progress-bar-container">
              <div 
                className="progress-bar" 
                style={{ width: `${calcularProgresso(dadosDoAluno.cursoParaContinuar.aulasConcluidas, dadosDoAluno.cursoParaContinuar.totalAulas)}%` }}
              ></div>
            </div>
            
            <span className="progress-info-dashboard">
              {dadosDoAluno.cursoParaContinuar.aulasConcluidas} de {dadosDoAluno.cursoParaContinuar.totalAulas} aulas concluídas
            </span>
          </div>
          
          {/* ---> REDIRECIONAMENTO AQUI (Vai direto para o player) <--- */}
          <button 
            className="btn-primary btn-continue-dashboard"
            onClick={() => navigate("/aula")}
          >
            <PlayCircle size={20} />
            Continuar
          </button>
        </div>
      </section>

      {/* 5. SEÇÃO "MEUS CURSOS" (GRID) */}
      <section className="student-courses-section-dashboard fade-in-up" style={{ animationDelay: "0.3s" }}>
        <h2 className="student-courses-title-dashboard">Meus <span className="text-gradient">Cursos</span></h2>
        
        <div className="student-courses-grid-dashboard">
          {dadosDoAluno.todosOsCursos.map((curso) => {
            const progresso = calcularProgresso(curso.aulasConcluidas, curso.totalAulas);
            return (
              <div key={curso.id} className="student-course-card-dashboard glass-card">
                <img src={curso.imagemUrl} alt={curso.nome} className="student-course-image" />
                <div className="student-course-card-footer">
                  <h3 className="course-title-dashboard">{curso.nome}</h3>
                  <span className="progress-info-dashboard">
                    {curso.aulasConcluidas} de {curso.totalAulas} aulas concluídas
                  </span>
                  <div className="progress-bar-container small-bar-dashboard">
                    <div className="progress-bar" style={{ width: `${progresso}%` }}></div>
                  </div>
                  
                  {/* ---> REDIRECIONAMENTO ATUALIZADO AQUI (Vai para a visão geral) <--- */}
                  <button 
                    className="btn-primary-small btn-continue-dashboard-small"
                    onClick={() => navigate("/curso")}
                  >
                    Ver Módulos
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}