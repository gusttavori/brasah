import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Play, CheckCircle2, Circle, LogOut, Sun, Moon } from "lucide-react";
import "./Aula.css";

// Dados simulados da aula
const dadosCurso = {
  nome: "Desenvolvimento Web Completo",
  progresso: 45,
  aluno: "Gustavo",
  avatarUrl: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=300"
};

const listaAulasMock = [
  { id: 1, titulo: "Introdução ao HTML", duracao: "15 min", concluida: true },
  { id: 2, titulo: "Estrutura de um documento HTML", duracao: "20 min", concluida: true },
  { id: 3, titulo: "Tags HTML essenciais", duracao: "25 min", concluida: false },
  { id: 4, titulo: "Introdução ao CSS", duracao: "18 min", concluida: false },
  { id: 5, titulo: "Seletores CSS", duracao: "22 min", concluida: false },
  { id: 6, titulo: "Box Model", duracao: "20 min", concluida: false },
  { id: 7, titulo: "Flexbox", duracao: "30 min", concluida: false },
  { id: 8, titulo: "Grid Layout", duracao: "28 min", concluida: false },
];

export default function Aula() {
  const navigate = useNavigate();
  const [temaEscuro, setTemaEscuro] = useState(true);
  const [aulaAtiva, setAulaAtiva] = useState(1);
  const [aulas, setAulas] = useState(listaAulasMock);

  const toggleTema = () => setTemaEscuro(!temaEscuro);
  const handleLogout = () => navigate("/");

  const aulaAtual = aulas.find((a) => a.id === aulaAtiva);

  const marcarComoConcluida = () => {
    setAulas(aulas.map(aula => 
      aula.id === aulaAtiva ? { ...aula, concluida: !aula.concluida } : aula
    ));
  };

  return (
    <div className={`classroom-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* NAVBAR (Mesma do Dashboard para consistência) */}
      <header className="navbar-student-dashboard">
        <div className="logo-text">
          BSH <span className="logo-highlight">FILMES</span>
        </div>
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

      <main className="classroom-main fade-in-up">
        
        {/* CABEÇALHO DA AULA (Voltar, Título e Progresso) */}
        <div className="classroom-header">
          <button className="btn-back-dashboard" onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={18} />
            Voltar ao Dashboard
          </button>
          
          <div className="classroom-title-area">
            <h1 className="classroom-course-title">{dadosCurso.nome}</h1>
            <div className="classroom-progress-wrapper">
              <span className="progress-text">Progresso: {dadosCurso.progresso}%</span>
              <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${dadosCurso.progresso}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* LAYOUT PRINCIPAL: VÍDEO (Esq) + PLAYLIST (Dir) */}
        <div className="classroom-grid">
          
          {/* Lado Esquerdo: Player e Detalhes */}
          <div className="classroom-content-left">
            
            {/* Player de Vídeo Fake */}
            <div className="video-player-wrapper glass-card">
              <div className="video-placeholder">
                <button className="video-play-btn">
                  <Play fill="currentColor" size={36} />
                </button>
              </div>
            </div>

            {/* Detalhes da Aula */}
            <div className="lesson-details-card glass-card">
              <div className="lesson-info">
                <h2>{aulaAtual?.titulo}</h2>
                <p>Nesta aula você vai aprender os conceitos fundamentais sobre o tema abordado. Acompanhe o vídeo com atenção e pratique os exercícios propostos para fixar o conhecimento.</p>
              </div>
              <button 
                className={`btn-primary btn-concluir ${aulaAtual?.concluida ? 'concluida' : ''}`}
                onClick={marcarComoConcluida}
              >
                <CheckCircle2 size={20} />
                {aulaAtual?.concluida ? "Aula Concluída" : "Marcar como concluída"}
              </button>
            </div>
          </div>

          {/* Lado Direito: Playlist (Sidebar) */}
          <aside className="classroom-sidebar glass-card">
            <h3 className="sidebar-title">Aulas do curso</h3>
            <div className="playlist-container">
              {aulas.map((aula) => (
                <button 
                  key={aula.id}
                  className={`playlist-item ${aulaAtiva === aula.id ? 'active' : ''}`}
                  onClick={() => setAulaAtiva(aula.id)}
                >
                  <div className="playlist-item-icon">
                    {aula.concluida ? (
                      <CheckCircle2 size={18} className="icon-checked" />
                    ) : (
                      <Circle size={18} className="icon-unchecked" />
                    )}
                  </div>
                  <div className="playlist-item-text">
                    <span className="lesson-title">{aula.titulo}</span>
                    <span className="lesson-duration">{aula.duracao}</span>
                  </div>
                </button>
              ))}
            </div>
          </aside>

        </div>
      </main>
    </div>
  );
}