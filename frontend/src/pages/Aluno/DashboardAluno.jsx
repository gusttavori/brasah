import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpenText,
  TrendingUp,
  Clock3,
  PlayCircle,
  LogOut,
  Sun,
  Moon,
  Smartphone,
  Gift,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { studentService } from "../../services/studentService";
import logoFallback from "../../assets/absolutemobile.png";
import "./DashboardAluno.css";

const FALLBACK_COURSE_IMG =
  "https://placehold.co/640x400/0a1224/008BFF?text=ABSOLUTE+MOBILE";

export default function DashboardAluno() {
  const navigate = useNavigate();
  const { usuario, temaEscuro, toggleTema, logout, logoUrl } = useAuth();

  const [dadosDashboard, setDadosDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoErro, setLogoErro] = useState(false);

  useEffect(() => {
    setLogoErro(false);
  }, [logoUrl]);

  useEffect(() => {
    carregarDashboard();
  }, []);

  async function carregarDashboard() {
    try {
      setLoading(true);
      const dados = await studentService.getDashboard();
      setDadosDashboard(dados);
    } catch (error) {
      console.error("Erro ao carregar dashboard:", error);
    } finally {
      setLoading(false);
    }
  }

  const calcularProgresso = (concluidas, total) => {
    if (!total || total === 0) return 0;
    return Math.min(100, Math.max(0, Math.round((concluidas / total) * 100)));
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const currentLogo = logoUrl && !logoErro ? logoUrl : logoFallback;

  const avatarUrl =
    usuario?.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      usuario?.nome || "Aluno"
    )}&background=008BFF&color=fff&bold=true`;

  if (loading) {
    return (
      <div
        className={`dashboard-aluno-container ${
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
        <main id="main-content" tabIndex={-1} className="skeleton-container">
          <div className="skeleton-box skeleton-title"></div>
          <div className="skeleton-stats-grid">
            <div className="skeleton-box skeleton-stat"></div>
            <div className="skeleton-box skeleton-stat"></div>
            <div className="skeleton-box skeleton-stat"></div>
          </div>
          <div className="skeleton-box skeleton-banner-box"></div>
        </main>
      </div>
    );
  }

  const cursos = dadosDashboard?.todosOsCursos || [];
  const semCursos = cursos.length === 0;
  const cursoContinuar = dadosDashboard?.cursoParaContinuar;
  const progressoContinuar = cursoContinuar
    ? calcularProgresso(
        cursoContinuar.aulasConcluidas,
        cursoContinuar.totalAulas
      )
    : 0;

  return (
    <div
      className={`dashboard-aluno-container ${
        temaEscuro ? "dark-mode" : "light-mode"
      } futuristic-bg`}
    >
      {/* 1. NAVBAR DO ALUNO */}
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

          <nav className="navbar-student-links" aria-label="Navegação do Aluno">
            <Link to="/dashboard" className="nav-student-link active">
              Início
            </Link>
            <Link to="/" className="nav-student-link">
              Vitrine
            </Link>
            <Link to="/perfil" className="nav-student-link">
              Meu Perfil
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

      <main id="main-content" tabIndex={-1} className="dashboard-aluno-main">
        {/* 2. CABEÇALHO DE SAUDAÇÃO */}
        <section
          className="dashboard-student-header fade-in-up"
          aria-labelledby="dashboard-greeting"
        >
          <h1 id="dashboard-greeting" className="greeting-title-dashboard">
            Olá, <span className="text-gradient">{usuario?.nome || "Aluno"}!</span>
          </h1>
          <p className="sub-greeting-dashboard">
            Continue de onde parou e domine o cinema no celular de alta
            performance.
          </p>
        </section>

        {/* 3. GRID DE ESTATÍSTICAS */}
        <section
          className="stats-grid-dashboard fade-in-up"
          style={{ animationDelay: "0.1s" }}
          aria-label="Resumo do seu progresso"
        >
          <div className="stat-card-dashboard glass-card">
            <div className="stat-icon-wrapper" aria-hidden="true">
              <BookOpenText className="lucide-icon" size={24} />
            </div>
            <div className="stat-info-wrapper">
              <span className="stat-title">Cursos Matriculados</span>
              <span className="stat-value">
                {dadosDashboard?.cursosMatriculados || 0}
              </span>
            </div>
          </div>

          <div className="stat-card-dashboard glass-card">
            <div className="stat-icon-wrapper" aria-hidden="true">
              <TrendingUp className="lucide-icon" size={24} />
            </div>
            <div className="stat-info-wrapper">
              <span className="stat-title">Progresso Médio</span>
              <span className="stat-value">
                {dadosDashboard?.progressoMedio || 0}%
              </span>
            </div>
          </div>

          <div className="stat-card-dashboard glass-card">
            <div className="stat-icon-wrapper" aria-hidden="true">
              <Clock3 className="lucide-icon" size={24} />
            </div>
            <div className="stat-info-wrapper">
              <span className="stat-title">Último acesso</span>
              <span className="stat-value">
                {dadosDashboard?.ultimoAcesso || "Hoje"}
              </span>
            </div>
          </div>
        </section>

        {/* EMPTY STATE SE NÃO HOUVER CURSOS LIBERADOS */}
        {semCursos ? (
          <section className="empty-state-wrapper glass-card fade-in-up">
            <div className="empty-state-icon" aria-hidden="true">
              <Smartphone size={44} />
            </div>
            <h2>Nenhum curso liberado na sua conta</h2>
            <p>
              Se você realizou uma compra recentemente, a confirmação do
              pagamento pode levar alguns instantes. Caso deseje conhecer nosso
              catálogo completo, acesse a vitrine.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate("/")}
            >
              Conhecer Nossos Cursos
            </button>
          </section>
        ) : (
          <>
            {/* 4. SEÇÃO "CONTINUAR ASSISTINDO" */}
            {cursoContinuar && (
              <section
                className="continue-watching-dashboard fade-in-up"
                style={{ animationDelay: "0.2s" }}
                aria-label="Continuar assistindo"
              >
                <div className="continue-watching-card-dashboard glass-card">
                  <img
                    src={cursoContinuar.imagemUrl || FALLBACK_COURSE_IMG}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_COURSE_IMG;
                    }}
                    alt={`Capa do curso ${cursoContinuar.nome}`}
                    className="continue-watching-image"
                  />

                  <div className="continue-watching-info">
                    <span className="continue-label">Continue assistindo</span>
                    <h2 className="course-name">{cursoContinuar.nome}</h2>

                    <div
                      className="progress-bar-container"
                      role="progressbar"
                      aria-valuenow={progressoContinuar}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Progresso em ${cursoContinuar.nome}: ${progressoContinuar}%`}
                    >
                      <div
                        className="progress-bar"
                        style={{ width: `${progressoContinuar}%` }}
                      ></div>
                    </div>

                    <span className="progress-info-dashboard">
                      {cursoContinuar.aulasConcluidas} de{" "}
                      {cursoContinuar.totalAulas} aulas concluídas (
                      {progressoContinuar}%)
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn-primary btn-continue-dashboard"
                    onClick={() => {
                      const aulaId = cursoContinuar.proximaAulaId;
                      navigate(
                        aulaId
                          ? `/curso/${cursoContinuar.id}/aula?lessonId=${aulaId}`
                          : `/curso/${cursoContinuar.id}/aula`
                      );
                    }}
                  >
                    <PlayCircle size={20} aria-hidden="true" />
                    Continuar Assistindo
                  </button>
                </div>
              </section>
            )}

            {/* 5. SEÇÃO INDEPENDENTE "BÔNUS EXCLUSIVO" */}
            {dadosDashboard?.bonusUrl && (
              <section
                className="bonus-banner-dashboard fade-in-up"
                style={{ animationDelay: "0.25s" }}
                aria-label="Material bônus exclusivo"
              >
                <div className="bonus-banner-card glass-card">
                  <div className="bonus-banner-left">
                    <div className="bonus-banner-icon" aria-hidden="true">
                      <Gift size={26} />
                    </div>
                    <div className="bonus-banner-text">
                      <span className="bonus-badge-label">Bônus Exclusivo</span>
                      <h2 className="bonus-banner-title">
                        {dadosDashboard.bonusTitle ||
                          "Pack de Imagens e Elementos de Edição"}
                      </h2>
                      <p className="bonus-banner-desc">
                        Acesse a pasta oficial no Google Drive com imagens,
                        elementos e recursos extras disponíveis para alunos.
                      </p>
                    </div>
                  </div>

                  <a
                    href={dadosDashboard.bonusUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-bonus-banner"
                  >
                    <span>Acessar no Google Drive</span>
                    <ExternalLink size={17} aria-hidden="true" />
                  </a>
                </div>
              </section>
            )}

            {/* 6. SEÇÃO "MEUS CURSOS" */}
            <section
              className="student-courses-section-dashboard fade-in-up"
              style={{ animationDelay: "0.3s" }}
              aria-labelledby="my-courses-heading"
            >
              <h2
                id="my-courses-heading"
                className="student-courses-title-dashboard"
              >
                Meus <span className="text-gradient">Cursos</span>
              </h2>

              <div className="student-courses-grid-dashboard">
                {cursos.map((curso) => {
                  const progresso = calcularProgresso(
                    curso.aulasConcluidas,
                    curso.totalAulas
                  );

                  return (
                    <article
                      key={curso.id}
                      className="student-course-card-dashboard glass-card"
                    >
                      <Link
                        to={`/curso/${curso.id}`}
                        className="student-course-thumb-link"
                        aria-label={`Ver grade curricular de ${curso.nome}`}
                      >
                        <img
                          src={curso.imagemUrl || FALLBACK_COURSE_IMG}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_COURSE_IMG;
                          }}
                          alt={`Capa do curso ${curso.nome}`}
                          className="student-course-image"
                        />
                      </Link>

                      <div className="student-course-card-footer">
                        <h3 className="course-title-dashboard">
                          <Link
                            to={`/curso/${curso.id}`}
                            className="course-title-link"
                          >
                            {curso.nome}
                          </Link>
                        </h3>

                        <span className="progress-info-dashboard">
                          {curso.aulasConcluidas} de {curso.totalAulas} aulas
                          concluídas ({progresso}%)
                        </span>

                        <div
                          className="progress-bar-container small-bar-dashboard"
                          role="progressbar"
                          aria-valuenow={progresso}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Progresso em ${curso.nome}: ${progresso}%`}
                        >
                          <div
                            className="progress-bar"
                            style={{ width: `${progresso}%` }}
                          ></div>
                        </div>

                        <div className="course-card-actions">
                          <button
                            type="button"
                            className="btn-continue-dashboard-small"
                            onClick={() => {
                              navigate(
                                curso.proximaAulaId
                                  ? `/curso/${curso.id}/aula?lessonId=${curso.proximaAulaId}`
                                  : `/curso/${curso.id}/aula`
                              );
                            }}
                          >
                            Assistir Aula
                          </button>

                          <button
                            type="button"
                            className="btn-grade-dashboard-small"
                            onClick={() => navigate(`/curso/${curso.id}`)}
                            title="Ver detalhes e grade completa"
                          >
                            Grade
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}