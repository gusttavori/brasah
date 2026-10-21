import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { 
  ArrowLeft, Play, Pause, Volume2, VolumeX, Maximize, 
  CheckCircle2, Circle, LogOut, Sun, Moon, ChevronDown, 
  ChevronUp, Loader2, RotateCcw, FastForward, Clock
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { studentService } from "../../services/studentService";
import toast from "react-hot-toast";
import "./Aula.css";

export default function Aula() {
  const { id: courseId } = useParams();
  const [searchParams] = useSearchParams();
  const requestedLessonId = searchParams.get('lessonId');
  const navigate = useNavigate();
  const { usuario, temaEscuro, toggleTema, logout } = useAuth();
  
  const [modulos, setModulos] = useState([]);
  const [cursoNome, setCursoNome] = useState("Carregando curso...");
  const [aulaAtiva, setAulaAtiva] = useState(null);
  const [moduloAberto, setModuloAberto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [salvandoProgresso, setSalvandoProgresso] = useState(false);

  // Estados do Player de Vídeo Customizado
  const videoRef = useRef(null);
  const playerContainerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [retomadoAviso, setRetomadoAviso] = useState(null);
  const lastSavedPositionRef = useRef(0);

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
        let aulaEscolhida = null;
        let modIdEncontrado = listaDeModulos[0].id;

        // Se um lessonId foi solicitado pela URL, tenta encontrá-lo
        if (requestedLessonId) {
          for (const mod of listaDeModulos) {
            const aulaRequerida = mod.lessons?.find(a => a.id === requestedLessonId);
            if (aulaRequerida) {
              aulaEscolhida = aulaRequerida;
              modIdEncontrado = mod.id;
              break;
            }
          }
        }

        // Fallback: encontra primeira aula não concluída ou a primeira do curso
        if (!aulaEscolhida) {
          for (const mod of listaDeModulos) {
            const aulaPendente = mod.lessons?.find(a => !a.concluida);
            if (aulaPendente) {
              aulaEscolhida = aulaPendente;
              modIdEncontrado = mod.id;
              break;
            }
          }
        }

        if (!aulaEscolhida) {
          aulaEscolhida = listaDeModulos[0].lessons[0];
        }

        setAulaAtiva(aulaEscolhida);
        setModuloAberto(modIdEncontrado);
      }
    } catch (error) {
      console.error("Erro ao carregar aulas", error);
      const msg = error.response?.data?.error || "Não foi possível carregar o conteúdo deste curso.";
      toast.error(msg);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }

  // Quando a aula ativa mudar, prepara o player e retoma a posição salva
  useEffect(() => {
    if (!aulaAtiva) return;

    setIsPlaying(false);
    setCurrentTime(0);
    lastSavedPositionRef.current = 0;

    const posAnterior = aulaAtiva.lastPosition || 0;
    if (posAnterior > 5) {
      const min = Math.floor(posAnterior / 60);
      const sec = Math.floor(posAnterior % 60);
      const tempoFormatado = `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
      setRetomadoAviso(`Reprodução retomada a partir de ${tempoFormatado}`);
      setTimeout(() => setRetomadoAviso(null), 5000);
    } else {
      setRetomadoAviso(null);
    }
  }, [aulaAtiva?.id]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleModulo = (modId) => {
    setModuloAberto(moduloAberto === modId ? null : modId);
  };

  const selecionarAula = (aula, modId) => {
    // Salva a posição da aula atual antes de trocar
    if (aulaAtiva && isPlaying && videoRef.current) {
      salvarProgressoSilencioso(videoRef.current.currentTime);
    }

    setAulaAtiva(aula);
    if (moduloAberto !== modId) {
      setModuloAberto(modId);
    }
  };

  // Salva no backend periodicamente ou ao pausar
  const salvarProgressoSilencioso = async (posicaoSegundos) => {
    if (!aulaAtiva) return;
    const duracaoTotal = videoRef.current?.duration || duration || 1;
    const percent = Math.min(100, Math.round((posicaoSegundos / duracaoTotal) * 100));

    try {
      await studentService.salvarProgressoReproducao(aulaAtiva.id, {
        lastPosition: posicaoSegundos,
        percent,
        completed: percent >= 95
      });
      lastSavedPositionRef.current = posicaoSegundos;
    } catch (err) {
      console.warn("Falha ao salvar progresso de reprodução:", err);
    }
  };

  const handleMarcarConcluida = async () => {
    if (!aulaAtiva || salvandoProgresso) return;
    
    setSalvandoProgresso(true);
    try {
      const response = await studentService.marcarAulaConcluida(aulaAtiva.id);
      
      const novosModulos = modulos.map(mod => ({
        ...mod,
        lessons: mod.lessons?.map(aula => 
          aula.id === aulaAtiva.id ? { ...aula, concluida: response.concluida } : aula
        ) || []
      }));
      
      setModulos(novosModulos);
      setAulaAtiva(prev => ({ ...prev, concluida: response.concluida }));
      
      if (response.concluida) {
        toast.success("Aula concluída com sucesso! 🎉");
      } else {
        toast("Aula desmarcada.", { icon: "↩️" });
      }
    } catch (error) {
      console.error("Erro ao marcar aula:", error);
      toast.error("Erro ao salvar progresso no servidor.");
    } finally {
      setSalvandoProgresso(false);
    }
  };

  // Controles do Vídeo HTML5
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      salvarProgressoSilencioso(videoRef.current.currentTime);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(e => console.log(e));
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    setCurrentTime(current);

    // Salva periodicamente a cada 10 segundos
    if (Math.abs(current - lastSavedPositionRef.current) >= 10) {
      salvarProgressoSilencioso(current);
    }
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    const dur = videoRef.current.duration;
    setDuration(dur);

    // Retoma da posição anterior se existir
    const pos = aulaAtiva?.lastPosition || 0;
    if (pos > 5 && pos < dur - 5) {
      videoRef.current.currentTime = pos;
      setCurrentTime(pos);
    }
  };

  const handleSeek = (e) => {
    if (!videoRef.current) return;
    const novoTempo = parseFloat(e.target.value);
    videoRef.current.currentTime = novoTempo;
    setCurrentTime(novoTempo);
  };

  const handleVolumeChange = (e) => {
    const novoVolume = parseFloat(e.target.value);
    setVolume(novoVolume);
    setIsMuted(novoVolume === 0);
    if (videoRef.current) {
      videoRef.current.volume = novoVolume;
      videoRef.current.muted = (novoVolume === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    videoRef.current.muted = nextMute;
  };

  const handleSpeedChange = (e) => {
    const speed = parseFloat(e.target.value);
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().catch(err => console.log(err));
    } else {
      document.exitFullscreen().catch(err => console.log(err));
    }
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Identificação do tipo de vídeo (YouTube embed vs Arquivo direto)
  const isYouTubeUrl = (url) => {
    if (!url) return false;
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  const getYouTubeEmbedUrl = (url, startPosition = 0) => {
    if (!url) return "";
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const startParam = startPosition > 5 ? `&start=${Math.floor(startPosition)}` : '';
    
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=0&enablejsapi=1${startParam}`;
    }
    return url;
  };

  const isDirectVideo = (url) => {
    if (!url) return false;
    return url.endsWith('.mp4') || url.endsWith('.webm') || url.includes('/uploads/');
  };

  const listaModulos = Array.isArray(modulos) ? modulos : [];
  const totalAulas = listaModulos.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0);
  const aulasConcluidas = listaModulos.reduce((acc, mod) => 
    acc + (mod.lessons?.filter(aula => aula.concluida).length || 0), 0
  );
  const porcentagemProgresso = totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;

  // Renderização do Skeleton no carregamento inicial
  if (loading) {
    return (
      <div className={`classroom-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
        <header className="navbar-student-dashboard">
          <div className="logo-text" style={{ fontSize: '22px', fontWeight: '900', letterSpacing: '1.5px', color: '#ffffff' }}>
            BRASAH
          </div>
        </header>
        <main className="classroom-main fade-in-up" style={{ padding: '40px 5%' }}>
          <div className="skeleton-box" style={{ width: '220px', height: '32px', marginBottom: '24px' }}></div>
          <div className="classroom-grid">
            <div className="classroom-content-left">
              <div className="skeleton-box" style={{ width: '100%', aspectRatio: '16/9', borderRadius: '16px' }}></div>
              <div className="skeleton-box" style={{ width: '100%', height: '120px', borderRadius: '16px' }}></div>
            </div>
            <div className="skeleton-box" style={{ width: '100%', height: '540px', borderRadius: '16px' }}></div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={`classroom-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* NAVBAR */}
      <header className="navbar-student-dashboard">
        <div className="logo-text" style={{ fontSize: '22px', fontWeight: '900', letterSpacing: '1.5px', color: '#ffffff' }}>
          BRASAH
        </div>
        <div className="navbar-student-profile">
          <button onClick={toggleTema} className="btn-theme-toggle" title="Alternar Tema">
            {temaEscuro ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <img 
            src={usuario?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(usuario?.nome || 'Aluno')}&background=9333ea&color=fff`} 
            alt={usuario?.nome} 
            className="profile-avatar" 
          />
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
              <span className="progress-text">Progresso do Curso: {porcentagemProgresso}%</span>
              <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${porcentagemProgresso}%`, transition: 'width 0.5s ease' }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="classroom-grid">
          
          <div className="classroom-content-left">
            <div className="video-player-wrapper glass-card">
              
              {/* Notificação de retomada de vídeo */}
              {retomadoAviso && (
                <div className="resume-notification-toast">
                  <Clock size={14} style={{ color: '#c084fc' }} />
                  <span>{retomadoAviso}</span>
                </div>
              )}

              {/* Player 1: Vídeo Direto (MP4/WebM) com controles customizados avançados */}
              {aulaAtiva?.videoUrl && isDirectVideo(aulaAtiva.videoUrl) ? (
                <div ref={playerContainerRef} className="custom-player-wrapper">
                  <video
                    ref={videoRef}
                    src={aulaAtiva.videoUrl}
                    className="custom-video-element"
                    onClick={togglePlay}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={() => {
                      setIsPlaying(false);
                      handleMarcarConcluida();
                    }}
                  />

                  {/* Botão gigante central ao estar pausado */}
                  {!isPlaying && (
                    <button 
                      onClick={togglePlay} 
                      className="video-play-btn" 
                      style={{ position: 'absolute' }}
                      aria-label="Reproduzir vídeo"
                    >
                      <Play fill="currentColor" size={36} />
                    </button>
                  )}

                  {/* Barra de Controles Inferior */}
                  <div className="player-controls-overlay">
                    <div className="player-seekbar-row">
                      <input 
                        type="range"
                        className="player-seekbar"
                        min="0"
                        max={duration || 100}
                        step="0.1"
                        value={currentTime}
                        onChange={handleSeek}
                        aria-label="Barra de progresso do vídeo"
                      />
                    </div>

                    <div className="player-buttons-row">
                      <div className="player-left-group">
                        <button className="player-ctrl-btn" onClick={togglePlay} aria-label={isPlaying ? "Pausar" : "Reproduzir"}>
                          {isPlaying ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}
                        </button>

                        <div className="player-volume-control">
                          <button className="player-ctrl-btn" onClick={toggleMute} aria-label={isMuted ? "Ativar som" : "Desativar som"}>
                            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                          </button>
                          <input 
                            type="range"
                            min="0"
                            max="1"
                            step="0.05"
                            value={isMuted ? 0 : volume}
                            onChange={handleVolumeChange}
                            className="player-volume-slider"
                            aria-label="Volume"
                          />
                        </div>

                        <span className="player-time-display">
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                      </div>

                      <div className="player-right-group">
                        {/* Seletor de Velocidade (0.5x até 2x) */}
                        <select 
                          className="player-speed-select"
                          value={playbackSpeed}
                          onChange={handleSpeedChange}
                          aria-label="Velocidade de reprodução"
                        >
                          <option value="0.5">0.5x</option>
                          <option value="0.75">0.75x</option>
                          <option value="1">1.0x (Normal)</option>
                          <option value="1.25">1.25x</option>
                          <option value="1.5">1.5x</option>
                          <option value="2">2.0x</option>
                        </select>

                        <button className="player-ctrl-btn" onClick={toggleFullscreen} title="Tela Cheia" aria-label="Tela Cheia">
                          <Maximize size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : aulaAtiva?.videoUrl ? (
                /* Player 2: Embed YouTube/Vimeo */
                <iframe 
                  src={getYouTubeEmbedUrl(aulaAtiva.videoUrl, aulaAtiva.lastPosition)} 
                  title="Player de Vídeo"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="video-iframe"
                  style={{ width: '100%', height: '100%', borderRadius: '8px', border: 'none' }}
                ></iframe>
              ) : (
                /* Placeholder quando não há vídeo cadastrado */
                <div className="video-placeholder">
                  <div className="video-play-btn" style={{ opacity: 0.5, cursor: 'default' }}>
                    <Play fill="currentColor" size={36} />
                  </div>
                  <span style={{ position: 'absolute', bottom: '20px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                    Nenhum vídeo anexado a esta aula ainda.
                  </span>
                </div>
              )}
            </div>

            {/* Detalhes da Aula e Ação de Conclusão */}
            <div className="lesson-details-card glass-card">
              <div className="lesson-info">
                <h2>{aulaAtiva ? aulaAtiva.title || aulaAtiva.titulo : "Selecione uma aula"}</h2>
                <p>
                  {aulaAtiva?.description || "Acompanhe a aula com atenção, pratique os conceitos cinematográficos e aplique no seu fluxo de edição."}
                </p>
                {aulaAtiva?.duration && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#c084fc', marginTop: '10px' }}>
                    <Clock size={14} /> Duração: {aulaAtiva.duration} min
                  </span>
                )}
              </div>
              
              <button 
                className={`btn-primary btn-concluir ${aulaAtiva?.concluida ? 'concluida' : ''}`}
                onClick={handleMarcarConcluida}
                disabled={!aulaAtiva || salvandoProgresso}
                style={{ minWidth: '220px' }}
              >
                {salvandoProgresso ? (
                  <Loader2 size={20} className="spinner-icon" style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <CheckCircle2 size={20} />
                )}
                {aulaAtiva?.concluida ? "Desmarcar aula" : "Marcar como concluída"}
              </button>
            </div>
          </div>

          {/* SIDEBAR PLAYLIST */}
          <aside className="classroom-sidebar glass-card">
            <h3 className="sidebar-title">Conteúdo do curso</h3>
            <div className="playlist-container">
              {listaModulos.length === 0 && (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <p>Nenhum módulo cadastrado neste curso.</p>
                </div>
              )}
              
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
                        <span style={{ padding: '12px 24px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                          Sem aulas neste módulo.
                        </span>
                      )}
                      
                      {modulo.lessons && modulo.lessons.map((aula) => (
                        <button 
                          key={aula.id}
                          className={`playlist-item ${aulaAtiva?.id === aula.id ? 'active' : ''}`}
                          onClick={() => selecionarAula(aula, modulo.id)}
                        >
                          <div className="playlist-item-icon">
                            {aula.concluida ? (
                              <CheckCircle2 size={18} className="icon-checked" style={{ color: '#a855f7' }} />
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