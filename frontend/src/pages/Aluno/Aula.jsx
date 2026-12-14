import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  CheckCircle2,
  Circle,
  LogOut,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  Loader2,
  Clock,
  Gift,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { studentService } from "../../services/studentService";
import toast from "react-hot-toast";
import logoFallback from "../../assets/absolutemobile.png";
import "./Aula.css";

export default function Aula() {
  const { id: courseId, aulaId: routeLessonId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedLessonId = routeLessonId || searchParams.get("lessonId");
  const navigate = useNavigate();
  const { usuario, temaEscuro, toggleTema, logout, logoUrl } = useAuth();

  const [modulos, setModulos] = useState([]);
  const [bonusInfo, setBonusInfo] = useState(null);
  const [cursoNome, setCursoNome] = useState("Carregando curso...");
  const [aulaAtiva, setAulaAtiva] = useState(null);
  const [moduloAberto, setModuloAberto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [salvandoProgresso, setSalvandoProgresso] = useState(false);
  const [logoErro, setLogoErro] = useState(false);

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
    setLogoErro(false);
  }, [logoUrl]);

  useEffect(() => {
    carregarConteudo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  async function carregarConteudo() {
    try {
      setLoading(true);
      const dados = await studentService.getConteudoCurso(courseId);

      setCursoNome(dados.cursoNome || "Curso");

      const listaDeModulos = dados.modulos || [];
      setModulos(listaDeModulos);

      if (dados.bonusUrl) {
        setBonusInfo({
          title: dados.bonusTitle || "Pack de Imagens e Elementos de Edição",
          description:
            dados.bonusDescription ||
            "Acesse a pasta oficial no Google Drive com materiais extras.",
          coverUrl: dados.bonusCoverUrl || "",
          url: dados.bonusUrl,
        });
      } else if (dados.bonusUrl === undefined) {
        const dashFallback = await studentService
          .getDashboard()
          .catch(() => null);
        if (dashFallback?.bonusUrl) {
          setBonusInfo({
            title:
              dashFallback.bonusTitle ||
              "Pack de Imagens e Elementos de Edição",
            description:
              dashFallback.bonusDescription ||
              "Acesse a pasta oficial no Google Drive com materiais extras.",
            coverUrl: dashFallback.bonusCoverUrl || "",
            url: dashFallback.bonusUrl,
          });
        } else {
          setBonusInfo(null);
        }
      } else {
        setBonusInfo(null);
      }

      if (listaDeModulos.length > 0) {
        let aulaEscolhida = null;
        let modIdEncontrado = listaDeModulos[0].id;

        // 1. Se um lessonId foi solicitado pela URL, tenta encontrá-lo
        if (requestedLessonId) {
          for (const mod of listaDeModulos) {
            const aulaRequerida = mod.lessons?.find(
              (a) => String(a.id) === String(requestedLessonId)
            );
            if (aulaRequerida) {
              aulaEscolhida = aulaRequerida;
              modIdEncontrado = mod.id;
              break;
            }
          }
        }

        // 2. Fallback: encontra primeira aula pendente
        if (!aulaEscolhida) {
          for (const mod of listaDeModulos) {
            const aulaPendente = mod.lessons?.find((a) => !a.concluida);
            if (aulaPendente) {
              aulaEscolhida = aulaPendente;
              modIdEncontrado = mod.id;
              break;
            }
          }
        }

        // 3. Fallback: primeira aula do primeiro módulo
        if (!aulaEscolhida && listaDeModulos[0]?.lessons?.length > 0) {
          aulaEscolhida = listaDeModulos[0].lessons[0];
        }

        if (aulaEscolhida) {
          setAulaAtiva(aulaEscolhida);
          setModuloAberto(modIdEncontrado);
        }
      }
    } catch (error) {
      console.error("Erro ao carregar aulas:", error);
      const msg =
        error.response?.data?.error ||
        "Não foi possível carregar o conteúdo deste curso.";
      toast.error(msg);
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  // Lista linearizada de todas as aulas do curso para navegação Anterior / Próxima
  const todasAulas = useMemo(() => {
    return (modulos || []).flatMap((mod) =>
      (mod.lessons || []).map((aula) => ({ ...aula, moduloId: mod.id }))
    );
  }, [modulos]);

  const currentIndex = useMemo(() => {
    return todasAulas.findIndex((a) => a.id === aulaAtiva?.id);
  }, [todasAulas, aulaAtiva?.id]);

  const aulaAnterior = currentIndex > 0 ? todasAulas[currentIndex - 1] : null;
  const proximaAula =
    currentIndex >= 0 && currentIndex < todasAulas.length - 1
      ? todasAulas[currentIndex + 1]
      : null;

  // Quando a aula ativa mudar, prepara o player e exibe aviso de retomada se houver posição salva
  useEffect(() => {
    if (!aulaAtiva) return;

    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    lastSavedPositionRef.current = 0;

    const posAnterior = aulaAtiva.lastPosition || 0;
    if (posAnterior > 5) {
      const min = Math.floor(posAnterior / 60);
      const sec = Math.floor(posAnterior % 60);
      const tempoFormatado = `${min.toString().padStart(2, "0")}:${sec
        .toString()
        .padStart(2, "0")}`;
      setRetomadoAviso(`Reprodução retomada a partir de ${tempoFormatado}`);
      const timeout = setTimeout(() => setRetomadoAviso(null), 5000);
      return () => clearTimeout(timeout);
    } else {
      setRetomadoAviso(null);
    }
  }, [aulaAtiva?.id]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleModulo = (modId) => {
    setModuloAberto((prev) => (prev === modId ? null : modId));
  };

  const selecionarAula = (aula, modId) => {
    if (aulaAtiva && isPlaying && videoRef.current) {
      salvarProgressoSilencioso(videoRef.current.currentTime);
    }

    setAulaAtiva(aula);
    setSearchParams({ lessonId: aula.id });
    if (modId && moduloAberto !== modId) {
      setModuloAberto(modId);
    }
  };

  const irParaAulaAnterior = () => {
    if (aulaAnterior) {
      selecionarAula(aulaAnterior, aulaAnterior.moduloId);
    }
  };

  const irParaProximaAula = () => {
    if (proximaAula) {
      selecionarAula(proximaAula, proximaAula.moduloId);
    }
  };

  // Salva progresso periodicamente ou ao pausar
  const salvarProgressoSilencioso = async (posicaoSegundos) => {
    if (!aulaAtiva) return;
    const duracaoTotal = videoRef.current?.duration || duration || 1;
    const percent = Math.min(
      100,
      Math.round((posicaoSegundos / duracaoTotal) * 100)
    );

    try {
      await studentService.salvarProgressoReproducao(aulaAtiva.id, {
        lastPosition: posicaoSegundos,
        percent,
        completed: percent >= 95,
      });
      lastSavedPositionRef.current = posicaoSegundos;
    } catch (err) {
      console.warn("Falha ao salvar progresso de reprodução:", err);
    }
  };

  const handleMarcarConcluida = async () => {
    if (!aulaAtiva || salvandoProgresso) return;

    setSalvandoProgresso(true);
    const novoEstado = !aulaAtiva.concluida;

    try {
      const response = await studentService.salvarProgressoReproducao(
        aulaAtiva.id,
        {
          completed: novoEstado,
          percent: novoEstado ? 100 : 0,
        }
      );

      const concluidaFinal =
        response?.concluida !== undefined ? response.concluida : novoEstado;

      const novosModulos = modulos.map((mod) => ({
        ...mod,
        lessons:
          mod.lessons?.map((aula) =>
            aula.id === aulaAtiva.id
              ? { ...aula, concluida: concluidaFinal }
              : aula
          ) || [],
      }));

      setModulos(novosModulos);
      setAulaAtiva((prev) => ({ ...prev, concluida: concluidaFinal }));

      if (concluidaFinal) {
        toast.success("Aula marcada como concluída!");
      } else {
        toast("Aula desmarcada.");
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
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((e) => console.warn("Reprodução bloqueada:", e));
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    setCurrentTime(current);

    if (Math.abs(current - lastSavedPositionRef.current) >= 10) {
      salvarProgressoSilencioso(current);
    }
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    const dur = videoRef.current.duration;
    setDuration(dur);
    videoRef.current.playbackRate = playbackSpeed;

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
      videoRef.current.muted = novoVolume === 0;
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
      playerContainerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handlePlayerKeyDown = (e) => {
    if (!videoRef.current) return;
    if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;

    switch (e.key.toLowerCase()) {
      case " ":
      case "k":
        e.preventDefault();
        togglePlay();
        break;
      case "m":
        e.preventDefault();
        toggleMute();
        break;
      case "f":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "arrowright":
        e.preventDefault();
        videoRef.current.currentTime = Math.min(
          duration || 0,
          videoRef.current.currentTime + 5
        );
        break;
      case "arrowleft":
        e.preventDefault();
        videoRef.current.currentTime = Math.max(
          0,
          videoRef.current.currentTime - 5
        );
        break;
      default:
        break;
    }
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const getYouTubeEmbedUrl = (url, startPosition = 0) => {
    if (!url) return "";
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    const startParam =
      startPosition > 5 ? `&start=${Math.floor(startPosition)}` : "";

    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=0&rel=0&enablejsapi=1${startParam}`;
    }
    return url;
  };

  const isDirectVideo = (url) => {
    if (!url) return false;
    return (
      url.endsWith(".mp4") ||
      url.endsWith(".webm") ||
      url.includes("/uploads/") ||
      url.includes("cloudinary")
    );
  };

  const listaModulos = Array.isArray(modulos) ? modulos : [];
  const totalAulas = listaModulos.reduce(
    (acc, mod) => acc + (mod.lessons?.length || 0),
    0
  );
  const aulasConcluidas = listaModulos.reduce(
    (acc, mod) =>
      acc + (mod.lessons?.filter((aula) => aula.concluida).length || 0),
    0
  );
  const porcentagemProgresso =
    totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;

  const currentLogo = logoUrl && !logoErro ? logoUrl : logoFallback;

  const avatarUrl =
    usuario?.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      usuario?.nome || "Aluno"
    )}&background=008BFF&color=fff&bold=true`;

  if (loading) {
    return (
      <div
        className={`classroom-container ${
          temaEscuro ? "dark-mode" : "light-mode"
        } futuristic-bg`}
        aria-busy="true"
      >
        <header className="navbar-student-dashboard">
          <div className="navbar-student-inner">
            <img
              src={currentLogo}
              alt="ABSOLUTE MOBILE"
              className="navbar-logo-img"
              onError={() => setLogoErro(true)}
              decoding="async"
            />
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="classroom-main">
          <div className="skeleton-box skeleton-back"></div>
          <div className="classroom-grid">
            <div className="classroom-content-left">
              <div className="skeleton-box skeleton-video"></div>
              <div className="skeleton-box skeleton-details"></div>
            </div>
            <div className="skeleton-box skeleton-playlist"></div>
          </div>
        </main>
      </div>
    );
  }

  const tituloAulaAtual = aulaAtiva
    ? aulaAtiva.title || aulaAtiva.titulo
    : "Selecione uma aula";

  const bonusAberto = moduloAberto === "modulo-bonus-exclusivo";

  return (
    <div
      className={`classroom-container ${
        temaEscuro ? "dark-mode" : "light-mode"
      } futuristic-bg`}
    >
      {/* NAVBAR */}
      <header className="navbar-student-dashboard">
        <div className="navbar-student-inner">
          <Link
            to="/dashboard"
            className="navbar-logo-link"
            aria-label="ABSOLUTE MOBILE - Voltar para Meus Cursos"
          >
            <img
              src={currentLogo}
              alt="ABSOLUTE MOBILE"
              className="navbar-logo-img"
              onError={() => setLogoErro(true)}
              decoding="async"
            />
          </Link>

          <div className="navbar-student-profile">
            <button
              type="button"
              onClick={toggleTema}
              className="btn-theme-toggle"
              aria-label={
                temaEscuro ? "Ativar tema claro" : "Ativar tema escuro"
              }
              title={temaEscuro ? "Ativar tema claro" : "Ativar tema escuro"}
            >
              {temaEscuro ? (
                <Sun size={20} aria-hidden="true" />
              ) : (
                <Moon size={20} aria-hidden="true" />
              )}
            </button>

            <Link
              to="/perfil"
              className="profile-avatar-link"
              aria-label="Acessar meu perfil"
              title="Meu Perfil"
            >
              <img
                src={avatarUrl}
                alt=""
                aria-hidden="true"
                className="profile-avatar"
              />
            </Link>

            <div className="profile-info">
              <Link to="/perfil" className="profile-name">
                {usuario?.nome || "Aluno"}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-icon"
                title="Sair"
                aria-label="Encerrar sessão"
              >
                <LogOut size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="classroom-main fade-in-up"
      >
        <div className="classroom-header">
          <div className="classroom-top-links">
            <button
              type="button"
              className="btn-back-dashboard"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeft size={18} aria-hidden="true" />
              Voltar ao Dashboard
            </button>

            <Link to={`/curso/${courseId}`} className="btn-grade-link">
              Ver Grade Completa
            </Link>
          </div>

          <div className="classroom-title-area">
            <h1 className="classroom-course-title">{cursoNome}</h1>

            <div className="classroom-progress-wrapper">
              <span className="progress-text">
                Progresso: <strong>{porcentagemProgresso}%</strong>
              </span>
              <div
                className="progress-bar-container"
                role="progressbar"
                aria-valuenow={porcentagemProgresso}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Progresso do curso: ${porcentagemProgresso}%`}
              >
                <div
                  className="progress-bar"
                  style={{ width: `${porcentagemProgresso}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="classroom-grid">
          <div className="classroom-content-left">
            <div className="video-player-wrapper glass-card">
              {/* Notificação de retomada de vídeo */}
              {retomadoAviso && (
                <div
                  className="resume-notification-toast"
                  role="status"
                  aria-live="polite"
                >
                  <Clock size={14} aria-hidden="true" />
                  <span>{retomadoAviso}</span>
                </div>
              )}

              {/* Player 1: Vídeo Direto (MP4/WebM/Cloudinary) */}
              {aulaAtiva?.videoUrl && isDirectVideo(aulaAtiva.videoUrl) ? (
                <div
                  ref={playerContainerRef}
                  className="custom-player-wrapper"
                  tabIndex={0}
                  onKeyDown={handlePlayerKeyDown}
                  aria-label={`Player de vídeo: ${tituloAulaAtual}`}
                >
                  <video
                    ref={videoRef}
                    src={aulaAtiva.videoUrl}
                    className="custom-video-element"
                    playsInline
                    onClick={togglePlay}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={() => {
                      setIsPlaying(false);
                      if (!aulaAtiva.concluida) {
                        handleMarcarConcluida();
                      }
                    }}
                  />

                  {/* Botão central ao estar pausado */}
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="video-play-btn video-play-center"
                      aria-label="Reproduzir vídeo"
                    >
                      <Play fill="currentColor" size={34} aria-hidden="true" />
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
                        <button
                          type="button"
                          className="player-ctrl-btn"
                          onClick={togglePlay}
                          aria-label={isPlaying ? "Pausar" : "Reproduzir"}
                        >
                          {isPlaying ? (
                            <Pause size={20} aria-hidden="true" />
                          ) : (
                            <Play
                              size={20}
                              fill="currentColor"
                              aria-hidden="true"
                            />
                          )}
                        </button>

                        <div className="player-volume-control">
                          <button
                            type="button"
                            className="player-ctrl-btn"
                            onClick={toggleMute}
                            aria-label={
                              isMuted ? "Ativar som" : "Desativar som"
                            }
                          >
                            {isMuted || volume === 0 ? (
                              <VolumeX size={18} aria-hidden="true" />
                            ) : (
                              <Volume2 size={18} aria-hidden="true" />
                            )}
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
                        <select
                          className="player-speed-select"
                          value={playbackSpeed}
                          onChange={handleSpeedChange}
                          aria-label="Velocidade de reprodução"
                        >
                          <option value="1">1x</option>
                          <option value="1.25">1.25x</option>
                          <option value="1.5">1.5x</option>
                          <option value="2">2x</option>
                        </select>

                        <button
                          type="button"
                          className="player-ctrl-btn"
                          onClick={toggleFullscreen}
                          title="Tela Cheia"
                          aria-label="Tela Cheia"
                        >
                          <Maximize size={18} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : aulaAtiva?.videoUrl ? (
                /* Player 2: Embed YouTube/Vimeo */
                <iframe
                  src={getYouTubeEmbedUrl(
                    aulaAtiva.videoUrl,
                    aulaAtiva.lastPosition
                  )}
                  title={`Vídeo da aula: ${tituloAulaAtual}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="video-iframe"
                ></iframe>
              ) : (
                /* Placeholder quando não há vídeo cadastrado */
                <div className="video-placeholder">
                  <div className="video-play-btn disabled" aria-hidden="true">
                    <Play fill="currentColor" size={34} />
                  </div>
                  <span className="video-placeholder-text">
                    Nenhum vídeo anexado a esta aula ainda.
                  </span>
                </div>
              )}
            </div>

            {/* Barra de Navegação: Aula Anterior | Concluir | Próxima Aula */}
            <div className="lesson-navigation-footer glass-card">
              <button
                type="button"
                className="btn-nav-lesson"
                onClick={irParaAulaAnterior}
                disabled={!aulaAnterior}
                title={
                  aulaAnterior
                    ? `Voltar para: ${
                        aulaAnterior.title || aulaAnterior.titulo
                      }`
                    : "Primeira aula do curso"
                }
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Aula Anterior</span>
              </button>

              <button
                type="button"
                className={`btn-complete-lesson-action ${
                  aulaAtiva?.concluida ? "completed" : ""
                }`}
                onClick={handleMarcarConcluida}
                disabled={!aulaAtiva || salvandoProgresso}
                aria-pressed={Boolean(aulaAtiva?.concluida)}
              >
                {salvandoProgresso ? (
                  <>
                    <Loader2
                      size={18}
                      className="spinner-icon"
                      aria-hidden="true"
                    />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>
                      {aulaAtiva?.concluida
                        ? "Concluída (Desmarcar)"
                        : "Marcar como Concluída"}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="btn-nav-lesson"
                onClick={irParaProximaAula}
                disabled={!proximaAula}
                title={
                  proximaAula
                    ? `Avançar para: ${
                        proximaAula.title || proximaAula.titulo
                      }`
                    : "Última aula do curso"
                }
              >
                <span>Próxima Aula</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>

            {/* Detalhes da Aula */}
            <article className="lesson-details-card glass-card">
              <div className="lesson-info">
                <h2>{tituloAulaAtual}</h2>
                <p>
                  {aulaAtiva?.description ||
                    "Acompanhe a aula com atenção, pratique os conceitos apresentados e aplique no seu fluxo de captação e edição no celular."}
                </p>
                {aulaAtiva?.duration && (
                  <span className="lesson-meta-duration">
                    <Clock size={14} aria-hidden="true" />
                    Duração: {aulaAtiva.duration} min
                  </span>
                )}
              </div>
            </article>
          </div>

          {/* SIDEBAR PLAYLIST */}
          <aside
            className="classroom-sidebar glass-card"
            aria-label="Conteúdo do curso"
          >
            <div className="sidebar-header-box">
              <h2 className="sidebar-title">Conteúdo do curso</h2>
              <span className="sidebar-summary">
                {aulasConcluidas}/{totalAulas} aulas concluídas
              </span>
            </div>

            <div className="playlist-container">
              {listaModulos.length === 0 && !bonusInfo?.url ? (
                <div className="playlist-empty">
                  <p>Nenhum módulo cadastrado neste curso.</p>
                </div>
              ) : (
                <>
                  {listaModulos.map((modulo) => {
                    const estaAberto = moduloAberto === modulo.id;
                    const aulasMod = modulo.lessons || [];
                    const panelId = `playlist-mod-${modulo.id}`;

                    return (
                      <div key={modulo.id} className="module-accordion">
                        <button
                          type="button"
                          className="module-header"
                          aria-expanded={estaAberto}
                          aria-controls={panelId}
                          onClick={() => toggleModulo(modulo.id)}
                        >
                          <div className="module-header-text">
                            <span className="module-title">
                              {modulo.title || modulo.titulo}
                            </span>
                            <span className="module-stats">
                              {aulasMod.filter((a) => a.concluida).length}/
                              {aulasMod.length} aulas
                            </span>
                          </div>
                          {estaAberto ? (
                            <ChevronUp size={20} aria-hidden="true" />
                          ) : (
                            <ChevronDown size={20} aria-hidden="true" />
                          )}
                        </button>

                        <div
                          id={panelId}
                          className={`module-lessons-list ${
                            estaAberto ? "open" : ""
                          }`}
                        >
                          {aulasMod.length === 0 ? (
                            <span className="module-empty-lessons">
                              Sem aulas neste módulo.
                            </span>
                          ) : (
                            aulasMod.map((aula) => {
                              const isAtiva = aulaAtiva?.id === aula.id;
                              return (
                                <button
                                  key={aula.id}
                                  type="button"
                                  className={`playlist-item ${
                                    isAtiva ? "active" : ""
                                  }`}
                                  aria-current={isAtiva ? "true" : undefined}
                                  onClick={() => selecionarAula(aula, modulo.id)}
                                >
                                  <div className="playlist-item-icon">
                                    {aula.concluida ? (
                                      <CheckCircle2
                                        size={18}
                                        className="icon-checked"
                                        aria-label="Concluída"
                                      />
                                    ) : (
                                      <Circle
                                        size={18}
                                        className="icon-unchecked"
                                        aria-label="Não concluída"
                                      />
                                    )}
                                  </div>
                                  <div className="playlist-item-text">
                                    <span className="lesson-title">
                                      {aula.title || aula.titulo}
                                    </span>
                                    {aula.duration && (
                                      <span className="lesson-duration">
                                        {aula.duration} min
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* MÓDULO BÔNUS EXCLUSIVO NA PLAYLIST DE AULA */}
                  {bonusInfo?.url && (
                    <div
                      className="module-accordion"
                      style={{
                        borderColor: "rgba(0, 139, 255, 0.35)",
                      }}
                    >
                      <button
                        type="button"
                        className="module-header"
                        aria-expanded={bonusAberto}
                        aria-controls="playlist-mod-bonus"
                        onClick={() => toggleModulo("modulo-bonus-exclusivo")}
                      >
                        <div className="module-header-text">
                          <span
                            className="module-title"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                            }}
                          >
                            <Gift
                              size={15}
                              style={{ color: "#008BFF", flexShrink: 0 }}
                              aria-hidden="true"
                            />
                            <span>Módulo Bônus • {bonusInfo.title}</span>
                          </span>
                          <span className="module-stats">
                            Material complementar • Google Drive
                          </span>
                        </div>
                        {bonusAberto ? (
                          <ChevronUp size={20} aria-hidden="true" />
                        ) : (
                          <ChevronDown size={20} aria-hidden="true" />
                        )}
                      </button>

                      <div
                        id="playlist-mod-bonus"
                        className={`module-lessons-list ${
                          bonusAberto ? "open" : ""
                        }`}
                      >
                        <div
                          style={{
                            padding: "12px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                          }}
                        >
                          {bonusInfo.coverUrl && (
                            <img
                              src={bonusInfo.coverUrl}
                              alt={bonusInfo.title}
                              style={{
                                width: "100%",
                                height: "96px",
                                borderRadius: "8px",
                                objectFit: "cover",
                                border: "1px solid rgba(56, 189, 248, 0.25)",
                              }}
                            />
                          )}
                          <p
                            style={{
                              margin: 0,
                              fontSize: "0.85rem",
                              lineHeight: 1.45,
                              opacity: 0.85,
                            }}
                          >
                            {bonusInfo.description}
                          </p>
                          <a
                            href={bonusInfo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "7px",
                              fontSize: "0.85rem",
                              padding: "9px 12px",
                              textDecoration: "none",
                            }}
                          >
                            <span>Acessar no Google Drive</span>
                            <ExternalLink size={15} aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}