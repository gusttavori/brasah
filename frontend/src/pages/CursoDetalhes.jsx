import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronDown, ChevronUp, PlayCircle, CheckCircle2, Circle, Sun, Moon, LogOut } from "lucide-react";
import "./CursoDetalhes.css";

// Dados simulados
const dadosCurso = {
  nome: "Desenvolvimento Web Completo",
  progresso: 45,
  aluno: "Gustavo",
  avatarUrl: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=300",
  modulos: [
    {
      id: 1,
      titulo: "Módulo 1: Fundamentos",
      aulasConcluidas: 3,
      totalAulas: 3,
      aulas: [
        { id: 101, titulo: "Introdução ao HTML", duracao: "15 min", concluida: true },
        { id: 102, titulo: "Estrutura do Documento", duracao: "20 min", concluida: true },
        { id: 103, titulo: "Tags Essenciais", duracao: "25 min", concluida: true },
      ]
    },
    {
      id: 2,
      titulo: "Módulo 2: Estilização Avançada",
      aulasConcluidas: 1,
      totalAulas: 4,
      aulas: [
        { id: 201, titulo: "Introdução ao CSS", duracao: "18 min", concluida: true },
        { id: 202, titulo: "Seletores Avançados", duracao: "22 min", concluida: false },
        { id: 203, titulo: "Box Model", duracao: "20 min", concluida: false },
        { id: 204, titulo: "Flexbox Master", duracao: "30 min", concluida: false },
      ]
    },
    {
      id: 3,
      titulo: "Módulo 3: JavaScript Moderno",
      aulasConcluidas: 0,
      totalAulas: 5,
      aulas: [
        { id: 301, titulo: "Lógica de Programação", duracao: "40 min", concluida: false },
        { id: 302, titulo: "Variáveis e Tipos", duracao: "25 min", concluida: false },
        { id: 303, titulo: "Funções e Escopo", duracao: "35 min", concluida: false },
      ]
    }
  ]
};

export default function CursoDetalhes() {
  const navigate = useNavigate();
  const [temaEscuro, setTemaEscuro] = useState(true);
  
  // Estado para controlar qual módulo está aberto no Acordeão (inicia com o módulo 2 aberto)
  const [moduloAberto, setModuloAberto] = useState(2);

  const toggleTema = () => setTemaEscuro(!temaEscuro);
  const handleLogout = () => navigate("/");

  const toggleModulo = (id) => {
    setModuloAberto(moduloAberto === id ? null : id);
  };

  return (
    <div className={`course-details-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* NAVBAR */}
      <header className="navbar-student-dashboard">
        <div className="logo-text">
          BSH <span className="logo-highlight">FILMES</span>
        </div>
        <nav className="navbar-student-links">
          <Link to="/dashboard" className="nav-student-link">Início</Link>
          <Link to="#" className="nav-student-link active">Cursos</Link>
          <Link to="#" className="nav-student-link">Como funciona</Link>
        </nav>
        <div className="navbar-student-profile">
          <button onClick={toggleTema} className="btn-theme-toggle" title="Alternar Tema">
            {temaEscuro ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <img src={dadosCurso.avatarUrl} alt={dadosCurso.aluno} className="profile-avatar" />
          <div className="profile-info">
            <span className="profile-name">{dadosCurso.aluno}</span>
            <button onClick={handleLogout} className="btn-icon" title="Sair">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="course-details-main fade-in-up">
        
        {/* CABEÇALHO DO CURSO */}
        <div className="course-header-section">
          <button className="btn-back-dashboard" onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={18} />
            Voltar
          </button>
          
          <div className="course-header-content glass-card">
            <div className="course-title-wrapper">
              <h1>{dadosCurso.nome}</h1>
              <p>Domine as ferramentas mais exigidas pelo mercado de ponta a ponta.</p>
            </div>
            
            <div className="course-overall-progress">
              <div className="progress-text-row">
                <span>Progresso do Curso</span>
                <span className="text-gradient font-bold">{dadosCurso.progresso}%</span>
              </div>
              <div className="progress-bar-container large">
                <div className="progress-bar" style={{ width: `${dadosCurso.progresso}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* LISTA DE MÓDULOS (ACORDEÃO) */}
        <div className="modules-section">
          <h2 className="modules-section-title">Conteúdo do Curso</h2>
          
          <div className="accordion-container">
            {dadosCurso.modulos.map((modulo) => {
              const estaAberto = moduloAberto === modulo.id;
              
              return (
                <div key={modulo.id} className={`accordion-item glass-card ${estaAberto ? 'open' : ''}`}>
                  
                  {/* HEADER DO MÓDULO (Clicável) */}
                  <button className="accordion-header" onClick={() => toggleModulo(modulo.id)}>
                    <div className="module-header-info">
                      <h3>{modulo.titulo}</h3>
                      <span className="module-progress-text">
                        {modulo.aulasConcluidas}/{modulo.totalAulas} aulas
                      </span>
                    </div>
                    <div className="module-header-icon">
                      {estaAberto ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                    </div>
                  </button>

                  {/* CONTEÚDO DO MÓDULO (Aulas) */}
                  <div className={`accordion-content ${estaAberto ? 'show' : ''}`}>
                    <ul className="lesson-list">
                      {modulo.aulas.map((aula) => (
                        <li key={aula.id} className="lesson-list-item">
                          <div className="lesson-left">
                            {aula.concluida ? (
                              <CheckCircle2 size={18} className="icon-checked" />
                            ) : (
                              <Circle size={18} className="icon-unchecked" />
                            )}
                            <span className="lesson-name">{aula.titulo}</span>
                          </div>
                          <div className="lesson-right">
                            <span className="lesson-time">{aula.duracao}</span>
                            <button 
                              className="btn-play-lesson"
                              onClick={() => navigate("/aula")}
                            >
                              <PlayCircle size={18} />
                              Assistir
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                </div>
              );
            })}
          </div>
        </div>

      </main>
    </div>
  );
}