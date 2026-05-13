import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, Plus, Edit2, Trash2, GripVertical, ChevronDown, ChevronUp, ArrowLeft, X, Loader2 
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { lessonService } from "../../services/lessonService";
import "./AdminConteudo.css";

export default function AdminCursoDetalhes() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { temaEscuro, toggleTema, logout } = useAuth();
  
  // Estados da Aplicação
  const [cursoNome, setCursoNome] = useState("Construtor de Currículo");
  const [modulos, setModulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moduloAberto, setModuloAberto] = useState(null);

  // Estados do Modal de MÓDULO
  const [modalModuloOpen, setModalModuloOpen] = useState(false);
  const [tituloModulo, setTituloModulo] = useState("");
  const [moduloEditando, setModuloEditando] = useState(null); // Guarda o ID do módulo se for edição

  // Estados do Modal de AULA
  const [modalAulaOpen, setModalAulaOpen] = useState(false);
  const [moduloSelecionado, setModuloSelecionado] = useState(null);
  const [aulaEditando, setAulaEditando] = useState(null); // Guarda o ID da aula se for edição
  const [dadosAula, setDadosAula] = useState({ title: "", duration: "", videoUrl: "" });
  
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    carregarDados();
    // eslint-disable-next-line
  }, [id]);

  async function carregarDados() {
    try {
      setLoading(true);
      const dados = await lessonService.listarPorCurso(id);
      if (dados.cursoNome) setCursoNome(dados.cursoNome);
      setModulos(dados.modulos || []);
    } catch (error) {
      console.error("Erro ao carregar currículo:", error);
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

  // ==========================================
  // FUNÇÕES DE ABERTURA DOS MODAIS (CRIAR vs EDITAR)
  // ==========================================
  
  const abrirModalModuloParaCriar = () => {
    setModuloEditando(null); // Reseta
    setTituloModulo(""); // Limpa
    setModalModuloOpen(true);
  };

  const abrirModalModuloParaEditar = (modulo) => {
    setModuloEditando(modulo.id);
    setTituloModulo(modulo.title || modulo.titulo);
    setModalModuloOpen(true);
  };

  const abrirModalAulaParaCriar = (modId) => {
    setModuloSelecionado(modId);
    setAulaEditando(null); // Reseta
    setDadosAula({ title: "", duration: "", videoUrl: "" }); // Limpa
    setModalAulaOpen(true);
  };

  const abrirModalAulaParaEditar = (aula, modId) => {
    setModuloSelecionado(modId);
    setAulaEditando(aula.id);
    setDadosAula({ 
      title: aula.title || aula.titulo, 
      duration: aula.duration || "", 
      videoUrl: aula.videoUrl || "" 
    });
    setModalAulaOpen(true);
  };


  // ==========================================
  // FUNÇÕES DE SALVAR (POST ou PUT)
  // ==========================================

  async function handleSalvarModulo(e) {
    e.preventDefault();
    setSalvando(true);
    try {
      if (moduloEditando) {
        // MODO EDIÇÃO
        const moduloAtualizado = await lessonService.atualizarModulo(moduloEditando, { title: tituloModulo });
        setModulos(modulos.map(m => m.id === moduloEditando ? { ...m, title: moduloAtualizado.title } : m));
      } else {
        // MODO CRIAÇÃO
        const novoModulo = await lessonService.criarModulo({ courseId: id, title: tituloModulo });
        setModulos([...modulos, { ...novoModulo, lessons: [] }]);
      }
      setModalModuloOpen(false);
    } catch (error) {
      alert("Erro ao salvar módulo. Verifique sua conexão.");
    } finally {
      setSalvando(false);
    }
  }

  async function handleSalvarAula(e) {
    e.preventDefault();
    setSalvando(true);
    try {
      if (aulaEditando) {
        // MODO EDIÇÃO
        const aulaAtualizada = await lessonService.atualizarAula(aulaEditando, { ...dadosAula });
        setModulos(modulos.map(mod => {
          if (mod.id === moduloSelecionado) {
            return { 
              ...mod, 
              lessons: mod.lessons.map(a => a.id === aulaEditando ? { ...a, ...aulaAtualizada } : a) 
            };
          }
          return mod;
        }));
      } else {
        // MODO CRIAÇÃO
        const novaAula = await lessonService.criarAula({ courseId: id, moduleId: moduloSelecionado, ...dadosAula });
        setModulos(modulos.map(mod => {
          if (mod.id === moduloSelecionado) {
            return { ...mod, lessons: [...(mod.lessons || []), novaAula] };
          }
          return mod;
        }));
      }
      setModalAulaOpen(false);
    } catch (error) {
      alert("Erro ao salvar aula.");
    } finally {
      setSalvando(false);
    }
  }


  // ==========================================
  // FUNÇÕES DE EXCLUSÃO (DELETE)
  // ==========================================

  async function handleExcluirModulo(moduleId) {
    if (!window.confirm("CUIDADO! Tem certeza que deseja apagar este módulo? Todas as aulas dentro dele serão perdidas!")) return;
    
    try {
      await lessonService.excluirModulo(moduleId);
      setModulos(modulos.filter(m => m.id !== moduleId));
    } catch (error) {
      alert("Erro ao excluir módulo.");
    }
  }

  async function handleExcluirAula(moduleId, lessonId) {
    if (!window.confirm("Tem certeza que deseja apagar esta aula?")) return;
    
    try {
      await lessonService.excluirAula(lessonId);
      setModulos(modulos.map(mod => {
        if (mod.id === moduleId) {
          return { ...mod, lessons: mod.lessons.filter(a => a.id !== lessonId) };
        }
        return mod;
      }));
    } catch (error) {
      alert("Erro ao excluir aula.");
    }
  }

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      <aside className="admin-sidebar glass-card">
        <div className="admin-sidebar-header">
          <div className="logo-text" style={{fontSize: '20px'}}>
            BSH <span className="logo-highlight">ADMIN</span>
          </div>
        </div>

        <nav className="admin-nav">
          <Link to="/admin/dashboard" className="admin-nav-item"><LayoutDashboard size={20} /> Dashboard</Link>
          <Link to="/admin/alunos" className="admin-nav-item"><Users size={20} /> Alunos</Link>
          <Link to="/admin/conteudo" className="admin-nav-item active"><Video size={20} /> Cursos</Link>
          <Link to="/admin/configuracoes" className="admin-nav-item"><Settings size={20} /> Configurações</Link>
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={toggleTema} className="btn-admin-action">
            {temaEscuro ? <Sun size={18} /> : <Moon size={18} />}
            <span>Tema</span>
          </button>
          <button onClick={handleLogout} className="btn-admin-action logout"><LogOut size={18} /> Sair</button>
        </div>
      </aside>

      <main className="admin-main fade-in-up">
        <header className="admin-header">
          <div>
            <button className="btn-back" style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '16px' }} onClick={() => navigate("/admin/conteudo")}>
              <ArrowLeft size={18} /> Voltar para Vitrine
            </button>
            <h1 className="admin-title">{cursoNome}</h1>
            <p className="admin-subtitle">Gerencie a estrutura de módulos e aulas.</p>
          </div>
          <button className="btn-primary" onClick={abrirModalModuloParaCriar}>
            <Plus size={18} /> Novo Módulo
          </button>
        </header>

        {loading ? (
          <div className="loading-container">
            <Loader2 className="spinner-icon" size={40} />
            <p>Sincronizando com o banco de dados...</p>
          </div>
        ) : (
          <div className="curriculum-builder">
            {modulos.length === 0 ? (
              <div className="empty-catalog glass-card">
                <Video size={48} className="empty-icon" />
                <h3>Nenhum conteúdo ainda</h3>
                <p>Clique em "Novo Módulo" para começar a organizar o curso.</p>
              </div>
            ) : (
              modulos.map((modulo) => {
                const estaAberto = moduloAberto === modulo.id;
                const listaAulas = modulo.lessons || modulo.aulas || []; 

                return (
                  <div key={modulo.id} className={`admin-module-card glass-card ${estaAberto ? 'open' : ''}`}>
                    <div className="admin-module-header">
                      <div className="module-header-left">
                        <GripVertical size={20} className="drag-handle" />
                        <button className="btn-toggle-module" onClick={() => toggleModulo(modulo.id)}>
                          {estaAberto ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        <h3 className="module-title">{modulo.title || modulo.titulo}</h3>
                      </div>
                      <div className="module-header-actions">
                        {/* BOTÕES DO MÓDULO */}
                        <button className="btn-action-small edit" onClick={() => abrirModalModuloParaEditar(modulo)}>
                          <Edit2 size={16} />
                        </button>
                        <button className="btn-action-small delete" onClick={() => handleExcluirModulo(modulo.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className={`admin-module-content ${estaAberto ? 'show' : ''}`}>
                      <div className="lessons-list">
                        {listaAulas.length === 0 && 
                          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', padding: '10px 0' }}>Nenhuma aula cadastrada.</p>
                        }
                        {listaAulas.map((aula) => (
                          <div key={aula.id} className="admin-lesson-item">
                            <div className="lesson-left">
                              <GripVertical size={16} className="drag-handle-small" />
                              <Video size={16} className="lesson-icon" />
                              <span className="lesson-name">{aula.title || aula.titulo}</span>
                              {aula.duration && <span className="lesson-duration-badge">{aula.duration}</span>}
                            </div>
                            <div className="lesson-actions">
                              {/* BOTÕES DA AULA */}
                              <button className="btn-action-small edit" onClick={() => abrirModalAulaParaEditar(aula, modulo.id)}>
                                <Edit2 size={14} />
                              </button>
                              <button className="btn-action-small delete" onClick={() => handleExcluirAula(modulo.id, aula.id)}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="add-lesson-area">
                        <button className="btn-add-lesson" onClick={() => abrirModalAulaParaCriar(modulo.id)}>
                          <Plus size={16} /> Adicionar nova aula
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* MODAL: MÓDULO (Criar/Editar) */}
      {modalModuloOpen && (
        <div className="premium-modal-overlay">
          <div className="premium-modal-card fade-in-up">
            <button className="btn-close-modal" onClick={() => setModalModuloOpen(false)}><X size={20} /></button>
            <header className="modal-header">
              <h2>{moduloEditando ? "Editar Módulo" : "Novo Módulo"}</h2>
              <p>Estruture a organização do seu conteúdo.</p>
            </header>
            <form onSubmit={handleSalvarModulo} className="modal-form">
              <div className="input-group">
                <label>Título do Módulo</label>
                <input 
                  type="text" 
                  placeholder="Ex: Introdução ao Audiovisual" 
                  value={tituloModulo} 
                  onChange={e => setTituloModulo(e.target.value)} 
                  required 
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalModuloOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={salvando}>
                  {salvando ? <><Loader2 size={16} className="spinner-icon" /> Salvando...</> : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: AULA (Criar/Editar) */}
      {modalAulaOpen && (
        <div className="premium-modal-overlay">
          <div className="premium-modal-card fade-in-up">
            <button className="btn-close-modal" onClick={() => setModalAulaOpen(false)}><X size={20} /></button>
            <header className="modal-header">
              <h2>{aulaEditando ? "Editar Aula" : "Adicionar Aula"}</h2>
              <p>Configure o vídeo e os detalhes da aula.</p>
            </header>
            <form onSubmit={handleSalvarAula} className="modal-form">
              <div className="input-group">
                <label>Título da Aula</label>
                <input 
                  type="text" 
                  placeholder="Ex: Teoria das Cores" 
                  value={dadosAula.title} 
                  onChange={e => setDadosAula({...dadosAula, title: e.target.value})} 
                  required 
                />
              </div>
              <div className="input-group">
                <label>URL do Vídeo</label>
                <input 
                  type="url" 
                  placeholder="Link do Vimeo ou YouTube" 
                  value={dadosAula.videoUrl} 
                  onChange={e => setDadosAula({...dadosAula, videoUrl: e.target.value})} 
                  required 
                />
              </div>
              <div className="input-group">
                <label>Duração da Aula</label>
                <input 
                  type="text" 
                  placeholder="Ex: 51:27" 
                  value={dadosAula.duration} 
                  onChange={e => setDadosAula({...dadosAula, duration: e.target.value})} 
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalAulaOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={salvando}>
                   {salvando ? <><Loader2 size={16} className="spinner-icon" /> Salvando...</> : 'Salvar Aula'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}