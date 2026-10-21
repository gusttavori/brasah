import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ChevronDown, ChevronUp, PlayCircle, CheckCircle2, Circle, Sun, Moon, LogOut, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { studentService } from "../../services/studentService";
import { courseService } from "../../services/courseService";
import "./CursoDetalhes.css";

export default function CursoDetalhes() {
  const navigate = useNavigate();
  const { id: routeId } = useParams();
  const [searchParams] = useSearchParams();
  const courseIdParam = routeId || searchParams.get("id");
  
  const { usuario, temaEscuro, toggleTema, logout } = useAuth();
  
  const [moduloAberto, setModuloAberto] = useState(null);
  const [curso, setCurso] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    carregarDados();
  }, [courseIdParam]);

  async function carregarDados() {
    try {
      setLoading(true);
      setErro(null);

      let cursoIdFinal = courseIdParam;

      // Se não veio ID nem pela rota nem por param, pega o primeiro curso do dashboard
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

      // Tenta carregar o conteúdo do curso pelo studentService (aulas + módulos + progresso)
      try {
        const conteudo = await studentService.getConteudoCurso(cursoIdFinal);
        if (conteudo && (conteudo.cursoNome || conteudo.modulos)) {
          setCurso({
            id: cursoIdFinal,
            nome: conteudo.cursoNome || "Curso",
            modulos: conteudo.modulos || []
          });
          if (conteudo.modulos?.length > 0) {
            setModuloAberto(conteudo.modulos[0].id);
          }
          return;
        }
      } catch (errConteudo) {
        console.warn("Tentando buscar curso por ID geral:", errConteudo);
      }

      // Fallback: busca informações do curso por ID
      const cursoGeral = await courseService.obterPorId(cursoIdFinal);
      if (cursoGeral) {
        setCurso({
          id: cursoGeral.id,
          nome: cursoGeral.title,
          modulos: cursoGeral.modules || []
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
    setModuloAberto(moduloAberto === id ? null : id);
  };

  const listaModulos = curso?.modulos || [];
  const totalAulas = listaModulos.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0);
  const aulasConcluidas = listaModulos.reduce((acc, mod) => 
    acc + (mod.lessons?.filter(aula => aula.concluida).length || 0), 0
  );
  const progresso = totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;

  return (
    <div className={`course-details-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* NAVBAR */}
      <header className="navbar-student-dashboard">
        <div className="logo-text" style={{ fontSize: '22px', fontWeight: '900', letterSpacing: '1.5px', color: '#ffffff' }}>
          BRASAH
        </div>
        <nav className="navbar-student-links">
          <Link to="/dashboard" className="nav-student-link">Início</Link>
          <Link to="/dashboard" className="nav-student-link active">Cursos</Link>
          <Link to="/" className="nav-student-link">Vitrine</Link>
        </nav>
        <div className="navbar-student-profile">
          <button onClick={toggleTema} className="btn-theme-toggle" title="Alternar Tema">
            {temaEscuro ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <img src={usuario?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(usuario?.nome || 'Aluno')}&background=9333ea&color=fff`} alt={usuario?.nome} className="profile-avatar" />
          <div className="profile-info">
            <span className="profile-name">{usuario?.nome || "Aluno"}</span>
            <button onClick={handleLogout} className="btn-icon" title="Sair">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="course-details-main fade-in-up">
        
        <div className="course-header-section">
          <button className="btn-back-dashboard" onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={18} />
            Voltar ao Dashboard
          </button>
          
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '30px 0', color: 'var(--text-secondary)' }}>
              <Loader2 size={24} className="spinner-icon" style={{ animation: 'spin 1s linear infinite' }} />
              <span>Carregando detalhes do curso...</span>
            </div>
          ) : erro ? (
            <div className="glass-card" style={{ padding: '40px', textAlign: 'center', marginTop: '20px' }}>
              <h2>Erro ao carregar o curso</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                {erro}
              </p>
              <button className="btn-primary" onClick={() => navigate('/dashboard')} style={{ marginTop: '20px' }}>
                Voltar aos Meus Cursos
              </button>
            </div>
          ) : !curso ? (
            <div className="glass-card" style={{ padding: '40px', textAlign: 'center', marginTop: '20px' }}>
              <h2>Curso não encontrado</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                Não foi possível localizar este curso ou seu usuário ainda não possui matrícula ativa nele.
              </p>
              <button className="btn-primary" onClick={() => navigate('/dashboard')} style={{ marginTop: '20px' }}>
                Ver Meus Cursos
              </button>
            </div>
          ) : (

            <>
              <div className="course-title-and-progress">
                <h1 className="course-main-title">{curso.nome}</h1>
                <div className="course-overall-progress">
                  <span>Progresso Geral: {progresso}%</span>
                  <div className="progress-bar-container">
                    <div className="progress-bar" style={{ width: `${progresso}%` }}></div>
                  </div>
                </div>
              </div>

              <button 
                className="btn-primary btn-start-course"
                onClick={() => navigate(`/curso/${curso.id}/aula`)}
              >
                <PlayCircle size={20} /> Continuar Assistindo
              </button>
            </>
          )}
        </div>

        {curso && (
          <section className="course-curriculum-section">
            <h2 className="curriculum-title">Grade Curricular</h2>
            
            <div className="curriculum-accordion">
              {listaModulos.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', padding: '20px' }}>Nenhum módulo cadastrado neste curso.</p>
              ) : (
                listaModulos.map((modulo) => {
                  const estaAberto = moduloAberto === modulo.id;
                  const aulasMod = modulo.lessons || [];
                  const concluidasMod = aulasMod.filter(a => a.concluida).length;

                  return (
                    <div key={modulo.id} className="accordion-item glass-card">
                      <button className="accordion-header" onClick={() => toggleModulo(modulo.id)}>
                        <div className="header-info">
                          <span className="module-title-text">{modulo.title}</span>
                          <span className="module-counter">{concluidasMod} de {aulasMod.length} aulas concluídas</span>
                        </div>
                        {estaAberto ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>

                      {estaAberto && (
                        <div className="accordion-content">
                          {aulasMod.length === 0 ? (
                            <p style={{ color: 'var(--text-secondary)', padding: '12px 20px', fontSize: '13px' }}>Sem aulas neste módulo.</p>
                          ) : (
                            aulasMod.map((aula) => (
                              <div 
                                key={aula.id} 
                                className="lesson-row"
                                onClick={() => navigate(`/curso/${curso.id}/aula?lessonId=${aula.id}`)}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="lesson-row-left">
                                  {aula.concluida ? (
                                    <CheckCircle2 size={18} className="icon-completed" style={{ color: '#a855f7' }} />
                                  ) : (
                                    <Circle size={18} className="icon-pending" />
                                  )}
                                  <span className="lesson-name-text">{aula.title}</span>
                                </div>
                                <div className="lesson-row-right">
                                  {aula.duration && <span className="lesson-time">{aula.duration}</span>}
                                  <PlayCircle size={18} className="icon-play-row" />
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}