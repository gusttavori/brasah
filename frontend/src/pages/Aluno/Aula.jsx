import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Play, CheckCircle2, Circle, LogOut, Sun, Moon, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { studentService } from "../../services/studentService";
import "./Aula.css";

export default function Aula() {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const { usuario, temaEscuro, toggleTema, logout } = useAuth();
  
  const [modulos, setModulos] = useState([]);
  const [cursoNome, setCursoNome] = useState("Carregando curso...");
  const [aulaAtiva, setAulaAtiva] = useState(null);
  const [moduloAberto, setModuloAberto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [salvandoProgresso, setSalvandoProgresso] = useState(false);

  useEffect(() => {
    carregarConteudo();
    // eslint-disable-next-line
  }, [courseId]);

  async function carregarConteudo() {
    try {
      setLoading(true);
      const dados = await studentService.getConteudoCurso(courseId);
      
      setCursoNome(dados.cursoNome || "Curso sem nome");
      
      const listaDeModulos = dados.modulos || [];
      setModulos(listaDeModulos);

      if (listaDeModulos.length > 0 && listaDeModulos[0].lessons?.length > 0) {
        setAulaAtiva(listaDeModulos[0].lessons[0]);
        setModuloAberto(listaDeModulos[0].id);
      }
    } catch (error) {
      console.error("Erro ao carregar aulas", error);
      alert("Não foi possível carregar o conteúdo deste curso.");
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleModulo = (modId) => {
    setModuloAberto(moduloAberto === modId ? null : modId);
  };

  const selecionarAula = (aula, modId) => {
    setAulaAtiva(aula);
    if (moduloAberto !== modId) {
      setModuloAberto(modId);
    }
  };

  const handleMarcarConcluida = async () => {
    if (!aulaAtiva || salvandoProgresso) return;
    
    setSalvandoProgresso(true);
    try {
      // Recebe a resposta do backend (se agora é true ou false)
      const response = await studentService.marcarAulaConcluida(aulaAtiva.id);
      
      const novosModulos = modulos.map(mod => ({
        ...mod,
        lessons: mod.lessons?.map(aula => 
          aula.id === aulaAtiva.id ? { ...aula, concluida: response.concluida } : aula
        ) || []
      }));
      
      setModulos(novosModulos);
      setAulaAtiva({ ...aulaAtiva, concluida: response.concluida });
      
    } catch (error) {
      console.error("Erro ao marcar aula:", error);
      alert("Erro ao salvar progresso.");
    } finally {
      setSalvandoProgresso(false);
    }
  };

  // Função inteligente para converter qualquer link do YouTube em Embed
  const getEmbedUrl = (url) => {
    if (!url) return "";
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}`;
    }
    return url;
  };

  const listaModulos = Array.isArray(modulos) ? modulos : [];
  
  const totalAulas = listaModulos.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0);
  const aulasConcluidas = listaModulos.reduce((acc, mod) => 
    acc + (mod.lessons?.filter(aula => aula.concluida).length || 0), 0
  );
  const porcentagemProgresso = totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;

  if (loading) {
    return (
      <div className={`classroom-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`} style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
        <Loader2 className="spinner-icon" size={50} color="#c952ff" />
      </div>
    );
  }

  return (
    <div className={`classroom-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      <header className="navbar-student-dashboard">
        <div className="logo-text">
          BSH <span className="logo-highlight">FILMES</span>
        </div>
        <div className="navbar-student-profile">
          <button onClick={toggleTema} className="btn-theme-toggle" title="Alternar Tema">
            {temaEscuro ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <img src={usuario?.avatarUrl || "https://ui-avatars.com/api/?name=User&background=c952ff&color=fff"} alt={usuario?.nome} className="profile-avatar" />
          <div className="profile-info">
            <span className="profile-name">{usuario?.nome || "Aluno"}</span>
            <button onClick={handleLogout} className="btn-icon" title="Sair">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="classroom-main fade-in-up">
        
        <div className="classroom-header">
          <button className="btn-back-dashboard" onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={18} />
            Voltar ao Dashboard
          </button>
          
          <div className="classroom-title-area">
            <h1 className="classroom-course-title">{cursoNome}</h1>
            <div className="classroom-progress-wrapper">
              <span className="progress-text">Progresso: {porcentagemProgresso}%</span>
              <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${porcentagemProgresso}%`, transition: 'width 0.5s ease' }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="classroom-grid">
          
          <div className="classroom-content-left">
            <div className="video-player-wrapper glass-card">
              {aulaAtiva?.videoUrl ? (
                <iframe 
                  src={getEmbedUrl(aulaAtiva.videoUrl)} 
                  title="Player de Vídeo"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="video-iframe"
                ></iframe>
              ) : (
                <div className="video-placeholder">
                  <button className="video-play-btn">
                    <Play fill="currentColor" size={36} />
                  </button>
                  <span style={{position: 'absolute', bottom: '20px', color: 'var(--text-secondary)'}}>Vídeo não disponível</span>
                </div>
              )}
            </div>

            <div className="lesson-details-card glass-card">
              <div className="lesson-info">
                <h2>{aulaAtiva ? aulaAtiva.title || aulaAtiva.titulo : "Selecione uma aula"}</h2>
                <p>{aulaAtiva?.description || "Acompanhe o vídeo com atenção e pratique os exercícios propostos para fixar o conhecimento."}</p>
              </div>
              
              <button 
                className={`btn-primary btn-concluir ${aulaAtiva?.concluida ? 'concluida' : ''}`}
                onClick={handleMarcarConcluida}
                disabled={!aulaAtiva || salvandoProgresso}
                style={{ minWidth: '220px' }}
              >
                {salvandoProgresso ? (
                  <Loader2 size={20} className="spinner-icon" />
                ) : (
                  <CheckCircle2 size={20} />
                )}
                {aulaAtiva?.concluida ? "Desmarcar aula" : "Marcar como concluída"}
              </button>
            </div>
          </div>

          <aside className="classroom-sidebar glass-card">
            <h3 className="sidebar-title">Conteúdo do curso</h3>
            <div className="playlist-container">
              {listaModulos.length === 0 && <p style={{padding: '20px', textAlign: 'center', color: 'var(--text-secondary)'}}>Nenhum módulo cadastrado.</p>}
              
              {listaModulos.map((modulo) => {
                const estaAberto = moduloAberto === modulo.id;
                
                return (
                  <div key={modulo.id} className="module-accordion">
                    <button className="module-header" onClick={() => toggleModulo(modulo.id)}>
                      <div className="module-header-text">
                        <span className="module-title">{modulo.title || modulo.titulo}</span>
                        <span className="module-stats">
                          {modulo.lessons?.filter(a => a.concluida).length || 0}/{modulo.lessons?.length || 0} aulas
                        </span>
                      </div>
                      {estaAberto ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>

                    <div className={`module-lessons-list ${estaAberto ? 'open' : ''}`}>
                      {(!modulo.lessons || modulo.lessons.length === 0) && (
                        <span style={{padding: '10px 16px', fontSize: '13px', color: 'var(--text-secondary)'}}>Sem aulas.</span>
                      )}
                      
                      {modulo.lessons && modulo.lessons.map((aula) => (
                        <button 
                          key={aula.id}
                          className={`playlist-item ${aulaAtiva?.id === aula.id ? 'active' : ''}`}
                          onClick={() => selecionarAula(aula, modulo.id)}
                        >
                          <div className="playlist-item-icon">
                            {aula.concluida ? (
                              <CheckCircle2 size={18} className="icon-checked" style={{ color: '#c952ff' }} />
                            ) : (
                              <Circle size={18} className="icon-unchecked" />
                            )}
                          </div>
                          <div className="playlist-item-text">
                            <span className="lesson-title">{aula.title || aula.titulo}</span>
                            {aula.duration && <span className="lesson-duration">{aula.duration} min</span>}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

        </div>
      </main>
    </div>
  );
}