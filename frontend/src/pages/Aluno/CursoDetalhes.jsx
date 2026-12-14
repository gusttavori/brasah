import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  PlayCircle,
  CheckCircle2,
  Circle,
  Sun,
  Moon,
  LogOut,
  Loader2,
  BookOpen,
  Gift,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { studentService } from "../../services/studentService";
import { courseService } from "../../services/courseService";
import logoFallback from "../../assets/absolutemobile.png";
import "./CursoDetalhes.css";

export default function CursoDetalhes() {
  const navigate = useNavigate();
  const { id: routeId } = useParams();
  const [searchParams] = useSearchParams();
  const courseIdParam = routeId || searchParams.get("id");

  const { usuario, temaEscuro, toggleTema, logout, logoUrl } = useAuth();

  const [moduloAberto, setModuloAberto] = useState(null);
  const [curso, setCurso] = useState(null);
  const [bonusInfo, setBonusInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [logoErro, setLogoErro] = useState(false);

  useEffect(() => {
    setLogoErro(false);
  }, [logoUrl]);

  useEffect(() => {
    carregarDados();
  }, [courseIdParam]);

  async function carregarDados() {
    try {
      setLoading(true);
      setErro(null);

      let cursoIdFinal = courseIdParam;

      if (!cursoIdFinal) {
        const dashData = await studentService.getDashboard();
        const cursos = dashData.todosOsCursos || [];
        if (cursos.length > 0) {
          cursoIdFinal = cursos[0].id;
        } else {
          setCurso(null);
          return;
        }
      }

      try {
        const conteudo = await studentService.getConteudoCurso(cursoIdFinal);
        if (conteudo && (conteudo.cursoNome || conteudo.modulos)) {
          setCurso({
            id: cursoIdFinal,
            nome: conteudo.cursoNome || "Curso",
            descricao: conteudo.descricao || "",
            modulos: conteudo.modulos || [],
          });

          if (conteudo.bonusUrl) {
            setBonusInfo({
              title:
                conteudo.bonusTitle || "Pack de Imagens e Elementos de Edição",
              description:
                conteudo.bonusDescription ||
                "Acesse a pasta oficial no Google Drive com imagens, elementos e recursos extras disponíveis para alunos.",
              coverUrl: conteudo.bonusCoverUrl || "",
              url: conteudo.bonusUrl,
            });
          } else if (conteudo.bonusUrl === undefined) {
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
                  "Acesse a pasta oficial no Google Drive com imagens, elementos e recursos extras disponíveis para alunos.",
                coverUrl: dashFallback.bonusCoverUrl || "",
                url: dashFallback.bonusUrl,
              });
            } else {
              setBonusInfo(null);
            }
          } else {
            setBonusInfo(null);
          }

          if (conteudo.modulos?.length > 0) {
            setModuloAberto(conteudo.modulos[0].id);
          }
          return;
        }
      } catch (errConteudo) {
        console.warn("Tentando buscar curso por ID geral:", errConteudo);
      }

      const cursoGeral = await courseService.obterPorId(cursoIdFinal);
      if (cursoGeral) {
        setCurso({
          id: cursoGeral.id,
          nome: cursoGeral.title,
          descricao: cursoGeral.description || "",
          modulos: cursoGeral.modules || [],
        });
        if (cursoGeral.modules?.length > 0) {
          setModuloAberto(cursoGeral.modules[0].id);
        }
      } else {
        setCurso(null);
      }
    } catch (error) {
      console.error("Erro ao carregar curso:", error);
      setErro("Não foi possível carregar os detalhes do curso selecionado.");
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleModulo = (id) => {
    setModuloAberto((prev) => (prev === id ? null : id));
  };

  const listaModulos = curso?.modulos || [];
  const totalAulas = listaModulos.reduce(
    (acc, mod) => acc + (mod.lessons?.length || 0),
    0
  );
  const aulasConcluidas = listaModulos.reduce(
    (acc, mod) =>
      acc + (mod.lessons?.filter((aula) => aula.concluida).length || 0),
    0
  );
  const progresso =
    totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;

  const currentLogo = logoUrl && !logoErro ? logoUrl : logoFallback;

  const avatarUrl =
    usuario?.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      usuario?.nome || "Aluno"
    )}&background=008BFF&color=fff&bold=true`;

  const bonusAberto = moduloAberto === "modulo-bonus-exclusivo";

  return (
    <div
      className={`course-details-container ${
        temaEscuro ? "dark-mode" : "light-mode"
      } futuristic-bg`}
    >
      {/* NAVBAR */}
      <header className="navbar-student-dashboard">
        <div className="navbar-student-inner">
          <Link
            to="/dashboard"
            className="navbar-logo-link"
            aria-label="ABSOLUTE MOBILE - Meus Cursos"
          >
            <img
              src={currentLogo}
              alt="ABSOLUTE MOBILE"
              className="navbar-logo-img"
              onError={() => setLogoErro(true)}
              decoding="async"
            />
          </Link>

          <nav
            className="navbar-student-links"
            aria-label="Navegação da área do aluno"
          >
            <Link to="/dashboard" className="nav-student-link">
              Início
            </Link>
            <Link to="/dashboard" className="nav-student-link active">
              Cursos
            </Link>
            <Link to="/" className="nav-student-link">
              Vitrine
            </Link>
          </nav>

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
                aria-label="Encerrar sessão"
                title="Sair"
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
        className="course-details-main fade-in-up"
      >
        <div className="course-header-section">
          <button
            type="button"
            className="btn-back-dashboard"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Voltar ao Dashboard
          </button>

          {loading ? (
            <div
              className="course-loading-state"
              role="status"
              aria-live="polite"
            >
              <Loader2
                size={24}
                className="spinner-icon"
                aria-hidden="true"
              />
              <span>Carregando detalhes do curso...</span>
            </div>
          ) : erro ? (
            <div className="course-feedback-card glass-card">
              <h2>Erro ao carregar o curso</h2>
              <p>{erro}</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate("/dashboard")}
              >
                Voltar aos Meus Cursos
              </button>
            </div>
          ) : !curso ? (
            <div className="course-feedback-card glass-card">
              <h2>Curso não encontrado</h2>
              <p>
                Não foi possível localizar este curso ou seu usuário ainda não
                possui matrícula ativa nele.
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate("/dashboard")}
              >
                Ver Meus Cursos
              </button>
            </div>
          ) : (
            <div className="course-header-content glass-card">
              <div className="course-title-wrapper">
                <span className="course-badge">Grade Curricular</span>
                <h1 className="course-main-title">{curso.nome}</h1>
                {curso.descricao && (
                  <p className="course-description-text">{curso.descricao}</p>
                )}
              </div>

              <div className="course-header-right">
                <div className="course-overall-progress">
                  <div className="progress-text-row">
                    <span>Progresso Geral</span>
                    <strong className="font-bold">{progresso}%</strong>
                  </div>

                  <div
                    className="progress-bar-container large"
                    role="progressbar"
                    aria-valuenow={progresso}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progresso geral no curso: ${progresso}%`}
                  >
                    <div
                      className="progress-bar"
                      style={{ width: `${progresso}%` }}
                    ></div>
                  </div>

                  <span className="progress-lessons-count">
                    {aulasConcluidas} de {totalAulas} aulas concluídas
                  </span>
                </div>

                <button
                  type="button"
                  className="btn-primary btn-start-course"
                  onClick={() => navigate(`/curso/${curso.id}/aula`)}
                >
                  <PlayCircle size={20} aria-hidden="true" />
                  Acessar Aulas
                </button>
              </div>
            </div>
          )}
        </div>

        {curso && (
          <section
            className="course-curriculum-section"
            aria-labelledby="curriculum-heading"
          >
            <h2 id="curriculum-heading" className="curriculum-title">
              Módulos do <span className="text-gradient">Curso</span>
            </h2>

            <div className="curriculum-accordion">
              {listaModulos.length === 0 && !bonusInfo?.url ? (
                <div className="course-feedback-card glass-card">
                  <div className="empty-module-icon" aria-hidden="true">
                    <BookOpen size={40} />
                  </div>
                  <h3>Nenhum módulo cadastrado</h3>
                  <p>
                    O conteúdo deste curso está sendo preparado e em breve
                    estará disponível para você.
                  </p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => navigate("/dashboard")}
                  >
                    Voltar ao Dashboard
                  </button>
                </div>
              ) : (
                <>
                  {listaModulos.map((modulo, index) => {
                    const estaAberto = moduloAberto === modulo.id;
                    const aulasMod = modulo.lessons || [];
                    const concluidasMod = aulasMod.filter(
                      (a) => a.concluida
                    ).length;
                    const panelId = `modulo-panel-${modulo.id}`;
                    const headerId = `modulo-header-${modulo.id}`;

                    return (
                      <div
                        key={modulo.id}
                        className={`accordion-item glass-card ${
                          estaAberto ? "open" : ""
                        }`}
                      >
                        <button
                          type="button"
                          id={headerId}
                          className="accordion-header"
                          aria-expanded={estaAberto}
                          aria-controls={panelId}
                          onClick={() => toggleModulo(modulo.id)}
                        >
                          <div className="header-info">
                            <span className="module-index-tag">
                              Módulo {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="module-title-text">
                              {modulo.title}
                            </span>
                            <span className="module-counter">
                              {concluidasMod} de {aulasMod.length} aulas concluídas
                            </span>
                          </div>

                          <span
                            className="module-header-icon"
                            aria-hidden="true"
                          >
                            {estaAberto ? (
                              <ChevronUp size={22} />
                            ) : (
                              <ChevronDown size={22} />
                            )}
                          </span>
                        </button>

                        {estaAberto && (
                          <div
                            id={panelId}
                            role="region"
                            aria-labelledby={headerId}
                            className="accordion-content"
                          >
                            {aulasMod.length === 0 ? (
                              <p className="empty-lessons-text">
                                Nenhuma aula publicada neste módulo ainda.
                              </p>
                            ) : (
                              <ul className="lesson-list">
                                {aulasMod.map((aula) => (
                                  <li
                                    key={aula.id}
                                    className="lesson-list-item"
                                  >
                                    <button
                                      type="button"
                                      className="lesson-row-btn"
                                      onClick={() =>
                                        navigate(
                                          `/curso/${curso.id}/aula?lessonId=${aula.id}`
                                        )
                                      }
                                    >
                                      <div className="lesson-row-left">
                                        {aula.concluida ? (
                                          <CheckCircle2
                                            size={19}
                                            className="icon-completed"
                                            aria-label="Aula concluída"
                                          />
                                        ) : (
                                          <Circle
                                            size={19}
                                            className="icon-pending"
                                            aria-label="Aula pendente"
                                          />
                                        )}
                                        <span className="lesson-name-text">
                                          {aula.title}
                                        </span>
                                      </div>

                                      <div className="lesson-row-right">
                                        {aula.duration && (
                                          <span className="lesson-time">
                                            {aula.duration} min
                                          </span>
                                        )}
                                        <span className="btn-play-lesson">
                                          <PlayCircle
                                            size={16}
                                            aria-hidden="true"
                                          />
                                          Assistir
                                        </span>
                                      </div>
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* MÓDULO BÔNUS EXCLUSIVO NA GRADE CURRICULAR */}
                  {bonusInfo?.url && (
                    <div
                      className={`accordion-item glass-card ${
                        bonusAberto ? "open" : ""
                      }`}
                      style={{
                        borderColor: "rgba(0, 139, 255, 0.35)",
                      }}
                    >
                      <button
                        type="button"
                        id="modulo-header-bonus"
                        className="accordion-header"
                        aria-expanded={bonusAberto}
                        aria-controls="modulo-panel-bonus"
                        onClick={() => toggleModulo("modulo-bonus-exclusivo")}
                      >
                        <div className="header-info">
                          <span
                            className="module-index-tag"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                            }}
                          >
                            <Gift size={13} aria-hidden="true" />
                            Módulo Bônus
                          </span>
                          <span className="module-title-text">
                            {bonusInfo.title}
                          </span>
                          <span className="module-counter">
                            Material complementar exclusivo • Google Drive
                          </span>
                        </div>

                        <span
                          className="module-header-icon"
                          aria-hidden="true"
                        >
                          {bonusAberto ? (
                            <ChevronUp size={22} />
                          ) : (
                            <ChevronDown size={22} />
                          )}
                        </span>
                      </button>

                      {bonusAberto && (
                        <div
                          id="modulo-panel-bonus"
                          role="region"
                          aria-labelledby="modulo-header-bonus"
                          className="accordion-content"
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "16px",
                              flexWrap: "wrap",
                              padding: "12px 14px",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "14px",
                                flex: 1,
                                minWidth: "240px",
                              }}
                            >
                              {bonusInfo.coverUrl && (
                                <img
                                  src={bonusInfo.coverUrl}
                                  alt={bonusInfo.title}
                                  style={{
                                    width: "120px",
                                    height: "70px",
                                    borderRadius: "10px",
                                    objectFit: "cover",
                                    flexShrink: 0,
                                    border: "1px solid rgba(56, 189, 248, 0.25)",
                                  }}
                                />
                              )}
                              <p
                                style={{
                                  margin: 0,
                                  fontSize: "0.95rem",
                                  lineHeight: 1.5,
                                  opacity: 0.9,
                                }}
                              >
                                {bonusInfo.description}
                              </p>
                            </div>

                            <a
                              href={bonusInfo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-primary"
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "8px",
                                textDecoration: "none",
                                whiteSpace: "nowrap",
                              }}
                            >
                              <span>Acessar no Google Drive</span>
                              <ExternalLink size={16} aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}