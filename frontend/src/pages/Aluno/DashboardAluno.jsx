import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpenText, TrendingUp, Clock3, PlayCircle, LogOut, Sun, Moon, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { studentService } from "../../services/studentService";
import "./DashboardAluno.css";

export default function DashboardAluno() {
  const navigate = useNavigate();
  const { usuario, temaEscuro, toggleTema, logout } = useAuth();
  
  const [dadosDashboard, setDadosDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarDashboard();
  }, []);

  async function carregarDashboard() {
    try {
      const dados = await studentService.getDashboard();
      setDadosDashboard(dados);
    } catch (error) {
      console.error("Erro ao carregar dashboard", error);
    } finally {
      setLoading(false);
    }
  }

  const calcularProgresso = (concluidas, total) => {
    if (total === 0) return 0;
    return Math.round((concluidas / total) * 100);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className={`dashboard-aluno-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
        <header className="navbar-student-dashboard">
          <div className="logo-text" style={{ fontSize: '22px', fontWeight: '900', letterSpacing: '1.5px', color: '#ffffff' }}>
            BRASAH
          </div>
        </header>
        <div style={{ padding: '40px 5%', maxWidth: '1400px', margin: '0 auto' }}>
          <div className="skeleton-box" style={{ width: '280px', height: '40px', marginBottom: '24px' }}></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
            <div className="skeleton-box" style={{ height: '100px' }}></div>
            <div className="skeleton-box" style={{ height: '100px' }}></div>
            <div className="skeleton-box" style={{ height: '100px' }}></div>
          </div>
          <div className="skeleton-box" style={{ width: '100%', height: '180px', borderRadius: '16px' }}></div>
        </div>
      </div>
    );
  }

  const semCursos = !dadosDashboard || dadosDashboard.cursosMatriculados === 0;

  return (
    <div className={`dashboard-aluno-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* 1. NAVBAR DO ALUNO */}
      <header className="navbar-student-dashboard">
        <div className="logo-text" style={{ fontSize: '22px', fontWeight: '900', letterSpacing: '1.5px', color: '#ffffff' }}>
          BRASAH
        </div>

        <nav className="navbar-student-links">
          <Link to="/dashboard" className="nav-student-link active">Início</Link>
          <Link to="/" className="nav-student-link">Vitrine</Link>
          <Link to="#" className="nav-student-link">Suporte</Link>
        </nav>

        <div className="navbar-student-profile">
          <button onClick={toggleTema} className="btn-theme-toggle" title="Alternar Tema">
            {temaEscuro ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <Link to="/perfil">
            <img 
              src={usuario?.avatarUrl || "https://ui-avatars.com/api/?name=User&background=c952ff&color=fff"} 
              alt={usuario?.nome || "Usuário"} 
              className="profile-avatar" 
              style={{cursor: 'pointer'}} 
            />
          </Link>
          <div className="profile-info">
            <span className="profile-name">{usuario?.nome || "Aluno"}</span>
            <button onClick={handleLogout} className="btn-icon" title="Sair">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. CABEÇALHO DE SAUDAÇÃO */}
      <section className="dashboard-student-header fade-in-up">
        <h1 className="greeting-title-dashboard">
          Olá, <span className="text-gradient">{usuario?.nome || "Aluno"}!</span>
        </h1>
        <p className="sub-greeting-dashboard">Continue de onde parou e evolua seus conhecimentos</p>
      </section>

      {/* 3. GRID DE ESTATÍSTICAS */}
      <section className="stats-grid-dashboard fade-in-up" style={{ animationDelay: "0.1s" }}>
        <div className="stat-card-dashboard glass-card">
          <div className="stat-icon-wrapper"><BookOpenText className="lucide-icon" size={24} /></div>
          <div className="stat-info-wrapper">
            <span className="stat-title">Cursos Matriculados</span>
            <span className="stat-value">{dadosDashboard?.cursosMatriculados || 0}</span>
          </div>
        </div>

        <div className="stat-card-dashboard glass-card">
          <div className="stat-icon-wrapper"><TrendingUp className="lucide-icon" size={24} /></div>
          <div className="stat-info-wrapper">
            <span className="stat-title">Progresso Médio</span>
            <span className="stat-value">{dadosDashboard?.progressoMedio || 0}%</span>
          </div>
        </div>

        <div className="stat-card-dashboard glass-card">
          <div className="stat-icon-wrapper"><Clock3 className="lucide-icon" size={24} /></div>
          <div className="stat-info-wrapper">
            <span className="stat-title">Último acesso</span>
            <span className="stat-value">{dadosDashboard?.ultimoAcesso || "Hoje"}</span>
          </div>
        </div>
      </section>

      {/* SE NÃO TIVER CURSOS, MOSTRA MENSAGEM */}
      {semCursos ? (
        <section className="empty-state-wrapper fade-in-up" style={{ animationDelay: "0.2s" }}>
          <h2>Nenhum curso liberado na sua conta.</h2>
          <p>Se você acabou de realizar uma compra, o sistema pode levar alguns minutos para liberar o seu acesso após a confirmação do pagamento.</p>
          <button 
            className="btn-primary" 
            onClick={() => navigate('/')}
            style={{marginTop: '20px'}}
          >
            Conhecer Nossos Cursos
          </button>
        </section>
      ) : (
        <>
          {/* 4. SEÇÃO "CONTINUE ASSISTINDO" */}
          {dadosDashboard.cursoParaContinuar && (
            <section className="continue-watching-dashboard fade-in-up" style={{ animationDelay: "0.2s" }}>
              <div className="continue-watching-card-dashboard glass-card">
                <img src={dadosDashboard.cursoParaContinuar.imagemUrl} alt="Curso" className="continue-watching-image" />
                <div className="continue-watching-info">
                  <span className="continue-label">Continue assistindo</span>
                  <h2 className="course-name">{dadosDashboard.cursoParaContinuar.nome}</h2>
                  <div className="progress-bar-container">
                    <div className="progress-bar" style={{ width: `${calcularProgresso(dadosDashboard.cursoParaContinuar.aulasConcluidas, dadosDashboard.cursoParaContinuar.totalAulas)}%` }}></div>
                  </div>
                  <span className="progress-info-dashboard">
                    {dadosDashboard.cursoParaContinuar.aulasConcluidas} de {dadosDashboard.cursoParaContinuar.totalAulas} aulas concluídas
                  </span>
                </div>
                <button className="btn-primary btn-continue-dashboard" onClick={() => navigate(`/curso/${dadosDashboard.cursoParaContinuar.id}/aula`)}>
                  <PlayCircle size={20} /> Acessar Curso
                </button>
              </div>
            </section>
          )}

          {/* 5. SEÇÃO "MEUS CURSOS" */}
          <section className="student-courses-section-dashboard fade-in-up" style={{ animationDelay: "0.3s" }}>
            <h2 className="student-courses-title-dashboard">Meus <span className="text-gradient">Cursos</span></h2>
            <div className="student-courses-grid-dashboard">
              {dadosDashboard.todosOsCursos.map((curso) => {
                const progresso = calcularProgresso(curso.aulasConcluidas, curso.totalAulas);
                return (
                  <div key={curso.id} className="student-course-card-dashboard glass-card">
                    <img 
                      src={curso.imagemUrl} 
                      alt={curso.nome} 
                      className="student-course-image" 
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/curso/${curso.id}`)}
                      title="Ver Grade Curricular"
                    />
                    <div className="student-course-card-footer">
                      <h3 
                        className="course-title-dashboard"
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/curso/${curso.id}`)}
                        title="Ver Grade Curricular"
                      >
                        {curso.nome}
                      </h3>
                      <span className="progress-info-dashboard">{curso.aulasConcluidas} de {curso.totalAulas} aulas concluídas</span>
                      <div className="progress-bar-container small-bar-dashboard">
                        <div className="progress-bar" style={{ width: `${progresso}%` }}></div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                        <button 
                          className="btn-primary-small btn-continue-dashboard-small" 
                          style={{ flex: 1 }}
                          onClick={() => navigate(`/curso/${curso.id}/aula`)}
                        >
                          Assistir Aula
                        </button>
                        <button 
                          className="btn-primary-small"
                          style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                          onClick={() => navigate(`/curso/${curso.id}`)}
                          title="Ver detalhes e grade completa"
                        >
                          Grade
                        </button>
                      </div>
                    </div>
                  </div>

                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}