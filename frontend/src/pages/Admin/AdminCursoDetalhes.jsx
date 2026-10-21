import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, Plus, Edit2, Trash2, GripVertical, ChevronDown, ChevronUp, ArrowLeft, X, Loader2 
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { lessonService } from "../../services/lessonService";
import toast from 'react-hot-toast'; // Adicionei para feedbacks de sucesso/erro

// ==========================================
// IMPORTAÇÕES DO DND-KIT (Arrastar e Soltar)
// ==========================================
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import AdminSidebar from "../../components/Admin/AdminSidebar";
import "./AdminConteudo.css";


// ==========================================
// COMPONENTE EXTRA: O MÓDULO ARRASTÁVEL
// ==========================================
// Envolvemos o SEU card atual neste componente especial
function SortableModuloItem({ 
  modulo, 
  estaAberto, 
  toggleModulo, 
  abrirModalModuloParaEditar, 
  handleExcluirModulo, 
  listaAulas, 
  abrirModalAulaParaEditar, 
  handleExcluirAula, 
  abrirModalAulaParaCriar 
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: modulo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 'auto',
    opacity: isDragging ? 0.8 : 1,
    position: 'relative'
  };

  return (
    <div ref={setNodeRef} style={style} className={`admin-module-card glass-card ${estaAberto ? 'open' : ''}`}>
      <div className="admin-module-header">
        <div className="module-header-left">
          {/* A MÁGICA ACONTECE AQUI: Os "listeners" transformam o ícone no pegador */}
          <div className="drag-handle" {...attributes} {...listeners}>
            <GripVertical size={20} />
          </div>
          <button className="btn-toggle-module" onClick={() => toggleModulo(modulo.id)}>
            {estaAberto ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
          <h3 className="module-title">{modulo.title || modulo.titulo}</h3>
        </div>
        <div className="module-header-actions">
          <button className="btn-action-small edit" onClick={() => abrirModalModuloParaEditar(modulo)}>
            <Edit2 size={16} />
          </button>
          <button className="btn-action-small delete" onClick={() => handleExcluirModulo(modulo.id)}>
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Conteúdo do Módulo (Aulas) - Mantido exatamente como o seu */}
      <div className={`admin-module-content ${estaAberto ? 'show' : ''}`}>
        <div className="lessons-list">
          {listaAulas.length === 0 && 
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', padding: '10px 0' }}>Nenhuma aula cadastrada.</p>
          }
          {listaAulas.map((aula) => (
            <div key={aula.id} className="admin-lesson-item">
              <div className="lesson-left">
                {/* Nota: O arrasto de aulas não está implementado aqui para manter o escopo, 
                    o foco é reordenar os MÓDULOS primeiro. */}
                <GripVertical size={16} className="drag-handle-small" style={{cursor: 'default', opacity: 0.1}}/>
                <Video size={16} className="lesson-icon" />
                <span className="lesson-name">{aula.title || aula.titulo}</span>
                {aula.duration && <span className="lesson-duration-badge">{aula.duration}</span>}
              </div>
              <div className="lesson-actions">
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
}

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function AdminCursoDetalhes() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { temaEscuro, toggleTema, logout } = useAuth();
  
  const [cursoNome, setCursoNome] = useState("Construtor de Currículo");
  const [modulos, setModulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moduloAberto, setModuloAberto] = useState(null);

  const [modalModuloOpen, setModalModuloOpen] = useState(false);
  const [tituloModulo, setTituloModulo] = useState("");
  const [moduloEditando, setModuloEditando] = useState(null); 

  const [modalAulaOpen, setModalAulaOpen] = useState(false);
  const [moduloSelecionado, setModuloSelecionado] = useState(null);
  const [aulaEditando, setAulaEditando] = useState(null); 
  const [dadosAula, setDadosAula] = useState({ title: "", duration: "", videoUrl: "" });
  
  const [salvando, setSalvando] = useState(false);

  // ==========================================
  // CONFIGURAÇÃO DO DND-KIT
  // ==========================================
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), // Exige mover 5px para não confundir com clique
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setModulos((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        
        const novaOrdem = arrayMove(items, oldIndex, newIndex);
        
        // Persiste a nova ordem dos módulos no banco
        lessonService.reordenarModulos(novaOrdem.map(m => m.id))
          .then(() => toast.success("Ordem dos módulos salva!"))
          .catch(() => toast.error("Erro ao salvar ordem no servidor."));
        
        return novaOrdem;
      });
    }
  };
  // ==========================================

  useEffect(() => {
    carregarDados();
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

  const handleLogout = () => { logout(); navigate("/login"); };
  const toggleModulo = (modId) => { setModuloAberto(moduloAberto === modId ? null : modId); };

  const abrirModalModuloParaCriar = () => { setModuloEditando(null); setTituloModulo(""); setModalModuloOpen(true); };
  const abrirModalModuloParaEditar = (modulo) => { setModuloEditando(modulo.id); setTituloModulo(modulo.title || modulo.titulo); setModalModuloOpen(true); };
  
  const abrirModalAulaParaCriar = (modId) => { setModuloSelecionado(modId); setAulaEditando(null); setDadosAula({ title: "", duration: "", videoUrl: "" }); setModalAulaOpen(true); };
  const abrirModalAulaParaEditar = (aula, modId) => { setModuloSelecionado(modId); setAulaEditando(aula.id); setDadosAula({ title: aula.title || aula.titulo, duration: aula.duration || "", videoUrl: aula.videoUrl || "" }); setModalAulaOpen(true); };

  async function handleSalvarModulo(e) {
    e.preventDefault();
    setSalvando(true);
    try {
      if (moduloEditando) {
        const moduloAtualizado = await lessonService.atualizarModulo(moduloEditando, { title: tituloModulo });
        setModulos(modulos.map(m => m.id === moduloEditando ? { ...m, title: moduloAtualizado.title } : m));
      } else {
        const novoModulo = await lessonService.criarModulo({ courseId: id, title: tituloModulo });
        setModulos([...modulos, { ...novoModulo, lessons: [] }]);
      }
      setModalModuloOpen(false);
    } catch (error) { alert("Erro ao salvar módulo."); } finally { setSalvando(false); }
  }

  async function handleSalvarAula(e) {
    e.preventDefault();
    setSalvando(true);
    try {
      if (aulaEditando) {
        const aulaAtualizada = await lessonService.atualizarAula(aulaEditando, { ...dadosAula });
        setModulos(modulos.map(mod => {
          if (mod.id === moduloSelecionado) return { ...mod, lessons: mod.lessons.map(a => a.id === aulaEditando ? { ...a, ...aulaAtualizada } : a) };
          return mod;
        }));
      } else {
        const novaAula = await lessonService.criarAula({ courseId: id, moduleId: moduloSelecionado, ...dadosAula });
        setModulos(modulos.map(mod => {
          if (mod.id === moduloSelecionado) return { ...mod, lessons: [...(mod.lessons || []), novaAula] };
          return mod;
        }));
      }
      setModalAulaOpen(false);
    } catch (error) { alert("Erro ao salvar aula."); } finally { setSalvando(false); }
  }

  async function handleExcluirModulo(moduleId) {
    if (!window.confirm("CUIDADO! Tem certeza que deseja apagar este módulo? Todas as aulas dentro dele serão perdidas!")) return;
    try { await lessonService.excluirModulo(moduleId); setModulos(modulos.filter(m => m.id !== moduleId)); } catch (error) { alert("Erro ao excluir módulo."); }
  }

  async function handleExcluirAula(moduleId, lessonId) {
    if (!window.confirm("Tem certeza que deseja apagar esta aula?")) return;
    try { await lessonService.excluirAula(lessonId); setModulos(modulos.map(mod => { if (mod.id === moduleId) return { ...mod, lessons: mod.lessons.filter(a => a.id !== lessonId) }; return mod; })); } catch (error) { alert("Erro ao excluir aula."); }
  }

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      <AdminSidebar activeTab="conteudo" />

      <main className="admin-main fade-in-up">

        <header className="admin-header">
          <div>
            <button className="btn-back" style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '16px' }} onClick={() => navigate("/admin/conteudo")}>
              <ArrowLeft size={18} /> Voltar para Vitrine
            </button>
            <h1 className="admin-title">{cursoNome}</h1>
            <p className="admin-subtitle">Gerencie a estrutura de módulos e aulas.</p>
          </div>
          <button className="btn-primary" onClick={abrirModalModuloParaCriar}><Plus size={18} /> Novo Módulo</button>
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
              // ==========================================
              // APLICAÇÃO DO DND-KIT NO RENDER
              // ==========================================
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={modulos.map(m => m.id)} strategy={verticalListSortingStrategy}>
                  {modulos.map((modulo) => (
                    <SortableModuloItem 
                      key={modulo.id}
                      modulo={modulo}
                      estaAberto={moduloAberto === modulo.id}
                      toggleModulo={toggleModulo}
                      abrirModalModuloParaEditar={abrirModalModuloParaEditar}
                      handleExcluirModulo={handleExcluirModulo}
                      listaAulas={modulo.lessons || modulo.aulas || []}
                      abrirModalAulaParaEditar={abrirModalAulaParaEditar}
                      handleExcluirAula={handleExcluirAula}
                      abrirModalAulaParaCriar={abrirModalAulaParaCriar}
                    />
                  ))}
                </SortableContext>
              </DndContext>
              // ==========================================
            )}
          </div>
        )}
      </main>

      {/* MODAL: MÓDULO (Criar/Editar) */}
      {modalModuloOpen && (
        <div className="premium-modal-overlay">
          <div className="premium-modal-card fade-in-up">
            <button className="btn-close-modal" onClick={() => setModalModuloOpen(false)}><X size={20} /></button>
            <header className="modal-header"><h2>{moduloEditando ? "Editar Módulo" : "Novo Módulo"}</h2><p>Estruture a organização do seu conteúdo.</p></header>
            <form onSubmit={handleSalvarModulo} className="modal-form">
              <div className="input-group">
                <label>Título do Módulo</label>
                <input type="text" placeholder="Ex: Introdução ao Audiovisual" value={tituloModulo} onChange={e => setTituloModulo(e.target.value)} required />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalModuloOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={salvando}>{salvando ? <><Loader2 size={16} className="spinner-icon" /> Salvando...</> : 'Salvar'}</button>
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
            <header className="modal-header"><h2>{aulaEditando ? "Editar Aula" : "Adicionar Aula"}</h2><p>Configure o vídeo e os detalhes da aula.</p></header>
            <form onSubmit={handleSalvarAula} className="modal-form">
              <div className="input-group"><label>Título da Aula</label><input type="text" placeholder="Ex: Teoria das Cores" value={dadosAula.title} onChange={e => setDadosAula({...dadosAula, title: e.target.value})} required /></div>
              <div className="input-group"><label>URL do Vídeo</label><input type="url" placeholder="Link do Vimeo ou YouTube" value={dadosAula.videoUrl} onChange={e => setDadosAula({...dadosAula, videoUrl: e.target.value})} required /></div>
              <div className="input-group"><label>Duração da Aula</label><input type="text" placeholder="Ex: 51:27" value={dadosAula.duration} onChange={e => setDadosAula({...dadosAula, duration: e.target.value})} /></div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalAulaOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={salvando}>{salvando ? <><Loader2 size={16} className="spinner-icon" /> Salvando...</> : 'Salvar Aula'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}