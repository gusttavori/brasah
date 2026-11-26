import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Video,
  Plus,
  Edit2,
  Trash2,
  GripVertical,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  X,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { lessonService } from "../../services/lessonService";
import toast from "react-hot-toast";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import "./AdminConteudo.css";

// ==========================================
// COMPONENTE EXTRA: O MÓDULO ARRASTÁVEL
// ==========================================
function SortableModuloItem({
  modulo,
  estaAberto,
  toggleModulo,
  abrirModalModuloParaEditar,
  handleExcluirModulo,
  listaAulas,
  abrirModalAulaParaEditar,
  handleExcluirAula,
  abrirModalAulaParaCriar,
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
    zIndex: isDragging ? 100 : "auto",
    opacity: isDragging ? 0.85 : 1,
    position: "relative",
  };

  const tituloModulo = modulo.title || modulo.titulo;
  const panelId = `admin-mod-content-${modulo.id}`;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`admin-module-card glass-card ${estaAberto ? "open" : ""}`}
    >
      <div className="admin-module-header">
        <div className="module-header-left">
          <button
            type="button"
            className="drag-handle"
            aria-label={`Reordenar módulo ${tituloModulo}`}
            title="Arraste para reordenar"
            {...attributes}
            {...listeners}
          >
            <GripVertical size={20} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="btn-toggle-module"
            aria-expanded={estaAberto}
            aria-controls={panelId}
            aria-label={
              estaAberto
                ? `Recolher módulo ${tituloModulo}`
                : `Expandir módulo ${tituloModulo}`
            }
            onClick={() => toggleModulo(modulo.id)}
          >
            {estaAberto ? (
              <ChevronUp size={20} aria-hidden="true" />
            ) : (
              <ChevronDown size={20} aria-hidden="true" />
            )}
          </button>

          <div className="module-title-wrapper">
            <h2 className="module-title">{tituloModulo}</h2>
            <span className="module-lessons-count">
              {listaAulas.length} {listaAulas.length === 1 ? "aula" : "aulas"}
            </span>
          </div>
        </div>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-action-small edit"
            title="Editar módulo"
            aria-label={`Editar módulo ${tituloModulo}`}
            onClick={() => abrirModalModuloParaEditar(modulo)}
          >
            <Edit2 size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn-action-small delete"
            title="Excluir módulo"
            aria-label={`Excluir módulo ${tituloModulo}`}
            onClick={() => handleExcluirModulo(modulo.id, tituloModulo)}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Conteúdo do Módulo (Aulas) */}
      <div
        id={panelId}
        className={`admin-module-content ${estaAberto ? "show" : ""}`}
      >
        <div className="lessons-list">
          {listaAulas.length === 0 && (
            <p className="empty-lessons-text">
              Nenhuma aula cadastrada neste módulo.
            </p>
          )}
          {listaAulas.map((aula) => {
            const tituloAula = aula.title || aula.titulo;
            return (
              <div key={aula.id} className="admin-lesson-item">
                <div className="lesson-left">
                  <Video
                    size={16}
                    className="lesson-icon"
                    aria-hidden="true"
                  />
                  <span className="lesson-name">{tituloAula}</span>
                  {aula.duration && (
                    <span className="lesson-duration-badge">
                      {aula.duration}
                    </span>
                  )}
                </div>
                <div className="lesson-actions">
                  <button
                    type="button"
                    className="btn-action-small edit"
                    title="Editar aula"
                    aria-label={`Editar aula ${tituloAula}`}
                    onClick={() => abrirModalAulaParaEditar(aula, modulo.id)}
                  >
                    <Edit2 size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn-action-small delete"
                    title="Excluir aula"
                    aria-label={`Excluir aula ${tituloAula}`}
                    onClick={() =>
                      handleExcluirAula(modulo.id, aula.id, tituloAula)
                    }
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="add-lesson-area">
          <button
            type="button"
            className="btn-add-lesson"
            onClick={() => abrirModalAulaParaCriar(modulo.id)}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Adicionar nova aula</span>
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
  const { temaEscuro } = useAuth();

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
  const [dadosAula, setDadosAula] = useState({
    title: "",
    duration: "",
    videoUrl: "",
  });

  const [salvando, setSalvando] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setModulos((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);

      const novaOrdem = arrayMove(items, oldIndex, newIndex);

      lessonService
        .reordenarModulos(novaOrdem.map((m) => m.id))
        .then(() => toast.success("Ordem dos módulos salva!"))
        .catch(() => toast.error("Erro ao salvar ordem no servidor."));

      return novaOrdem;
    });
  };

  useEffect(() => {
    carregarDados();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Fecha modais ativos com Escape
  useEffect(() => {
    if (!modalModuloOpen && !modalAulaOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !salvando) {
        setModalModuloOpen(false);
        setModalAulaOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalModuloOpen, modalAulaOpen, salvando]);

  async function carregarDados() {
    try {
      setLoading(true);
      const dados = await lessonService.listarPorCurso(id);
      if (dados.cursoNome) setCursoNome(dados.cursoNome);
      const lista = dados.modulos || [];
      setModulos(lista);
      if (lista.length > 0 && !moduloAberto) {
        setModuloAberto(lista[0].id);
      }
    } catch (error) {
      console.error("Erro ao carregar currículo:", error);
      toast.error("Erro ao carregar a grade do curso.");
    } finally {
      setLoading(false);
    }
  }

  const toggleModulo = (modId) => {
    setModuloAberto((prev) => (prev === modId ? null : modId));
  };

  const abrirModalModuloParaCriar = () => {
    setModuloEditando(null);
    setTituloModulo("");
    setModalModuloOpen(true);
  };

  const abrirModalModuloParaEditar = (modulo) => {
    setModuloEditando(modulo.id);
    setTituloModulo(modulo.title || modulo.titulo);
    setModalModuloOpen(true);
  };

  const abrirModalAulaParaCriar = (modId) => {
    setModuloSelecionado(modId);
    setAulaEditando(null);
    setDadosAula({ title: "", duration: "", videoUrl: "" });
    setModalAulaOpen(true);
  };

  const abrirModalAulaParaEditar = (aula, modId) => {
    setModuloSelecionado(modId);
    setAulaEditando(aula.id);
    setDadosAula({
      title: aula.title || aula.titulo,
      duration: aula.duration || "",
      videoUrl: aula.videoUrl || "",
    });
    setModalAulaOpen(true);
  };

  async function handleSalvarModulo(e) {
    e.preventDefault();
    if (!tituloModulo.trim()) {
      return toast.error("O título do módulo é obrigatório.");
    }
    setSalvando(true);
    try {
      if (moduloEditando) {
        const moduloAtualizado = await lessonService.atualizarModulo(
          moduloEditando,
          { title: tituloModulo.trim() }
        );
        setModulos((prev) =>
          prev.map((m) =>
            m.id === moduloEditando
              ? { ...m, title: moduloAtualizado.title }
              : m
          )
        );
        toast.success("Módulo atualizado com sucesso!");
      } else {
        const novoModulo = await lessonService.criarModulo({
          courseId: id,
          title: tituloModulo.trim(),
        });
        setModulos((prev) => [...prev, { ...novoModulo, lessons: [] }]);
        setModuloAberto(novoModulo.id);
        toast.success("Módulo criado com sucesso!");
      }
      setModalModuloOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao salvar módulo.");
    } finally {
      setSalvando(false);
    }
  }

  async function handleSalvarAula(e) {
    e.preventDefault();
    if (!dadosAula.title.trim()) {
      return toast.error("O título da aula é obrigatório.");
    }
    if (!dadosAula.videoUrl.trim()) {
      return toast.error("A URL do vídeo é obrigatória.");
    }

    const payloadAula = {
      title: dadosAula.title.trim(),
      videoUrl: dadosAula.videoUrl.trim(),
      duration: dadosAula.duration.trim(),
    };

    setSalvando(true);
    try {
      if (aulaEditando) {
        const aulaAtualizada = await lessonService.atualizarAula(
          aulaEditando,
          payloadAula
        );
        setModulos((prev) =>
          prev.map((mod) => {
            if (mod.id === moduloSelecionado) {
              return {
                ...mod,
                lessons: mod.lessons.map((a) =>
                  a.id === aulaEditando ? { ...a, ...aulaAtualizada } : a
                ),
              };
            }
            return mod;
          })
        );
        toast.success("Aula atualizada com sucesso!");
      } else {
        const novaAula = await lessonService.criarAula({
          courseId: id,
          moduleId: moduloSelecionado,
          ...payloadAula,
        });
        setModulos((prev) =>
          prev.map((mod) => {
            if (mod.id === moduloSelecionado) {
              return {
                ...mod,
                lessons: [...(mod.lessons || []), novaAula],
              };
            }
            return mod;
          })
        );
        toast.success("Aula criada com sucesso!");
      }
      setModalAulaOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao salvar aula.");
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluirModulo(moduleId, titulo) {
    if (
      !window.confirm(
        `CUIDADO! Tem certeza que deseja apagar o módulo "${titulo}"? Todas as aulas dentro dele serão perdidas!`
      )
    ) {
      return;
    }
    try {
      await lessonService.excluirModulo(moduleId);
      setModulos((prev) => prev.filter((m) => m.id !== moduleId));
      toast.success("Módulo excluído com sucesso!");
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao excluir módulo.");
    }
  }

  async function handleExcluirAula(moduleId, lessonId, titulo) {
    if (
      !window.confirm(`Tem certeza que deseja apagar a aula "${titulo}"?`)
    ) {
      return;
    }
    try {
      await lessonService.excluirAula(lessonId);
      setModulos((prev) =>
        prev.map((mod) => {
          if (mod.id === moduleId) {
            return {
              ...mod,
              lessons: mod.lessons.filter((a) => a.id !== lessonId),
            };
          }
          return mod;
        })
      );
      toast.success("Aula excluída com sucesso!");
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao excluir aula.");
    }
  }

  return (
    <div
      className={`admin-container admin-conteudo-page ${
        temaEscuro ? "dark-mode" : "light-mode"
      } futuristic-bg`}
    >
      <AdminSidebar activeTab="conteudo" />

      <main id="main-content" tabIndex={-1} className="admin-main fade-in-up">
        <header className="admin-header">
          <div>
            <button
              type="button"
              className="btn-back-vitrine"
              onClick={() => navigate("/admin/conteudo")}
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Voltar para Vitrine</span>
            </button>
            <h1 className="admin-title">{cursoNome}</h1>
            <p className="admin-subtitle">
              Arraste os módulos para reordenar e gerencie as aulas do curso.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary btn-new-course"
            onClick={abrirModalModuloParaCriar}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Novo Módulo</span>
          </button>
        </header>

        {loading ? (
          <div
            className="loading-container"
            role="status"
            aria-live="polite"
          >
            <Loader2
              className="spinner-icon"
              size={40}
              aria-hidden="true"
            />
            <p>Sincronizando grade com o banco de dados...</p>
          </div>
        ) : (
          <div className="curriculum-builder">
            {modulos.length === 0 ? (
              <div className="empty-catalog glass-card">
                <div className="empty-icon-badge" aria-hidden="true">
                  <Video size={38} />
                </div>
                <h3>Nenhum conteúdo ainda</h3>
                <p>
                  Clique em &ldquo;Novo Módulo&rdquo; para começar a organizar
                  a estrutura deste curso.
                </p>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={modulos.map((m) => m.id)}
                  strategy={verticalListSortingStrategy}
                >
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
            )}
          </div>
        )}
      </main>

      {/* MODAL: MÓDULO (Criar/Editar) */}
      {modalModuloOpen && (
        <div
          className="premium-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !salvando) {
              setModalModuloOpen(false);
            }
          }}
        >
          <div
            className="premium-modal-card fade-in-up"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-modulo-title"
          >
            <button
              type="button"
              className="btn-close-modal"
              onClick={() => setModalModuloOpen(false)}
              disabled={salvando}
              aria-label="Fechar janela"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <header className="modal-header">
              <h2 id="modal-modulo-title">
                {moduloEditando ? "Editar Módulo" : "Novo Módulo"}
              </h2>
              <p>Estruture a organização do seu conteúdo.</p>
            </header>

            <form onSubmit={handleSalvarModulo} className="modal-form">
              <div className="input-group">
                <label htmlFor="modulo-titulo-input">Título do Módulo *</label>
                <input
                  id="modulo-titulo-input"
                  type="text"
                  placeholder="Ex: Fundamentos da Captação no Celular"
                  value={tituloModulo}
                  onChange={(e) => setTituloModulo(e.target.value)}
                  required
                  disabled={salvando}
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setModalModuloOpen(false)}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary btn-submit-modal"
                  disabled={salvando}
                >
                  {salvando ? (
                    <>
                      <Loader2
                        size={16}
                        className="spinner-icon"
                        aria-hidden="true"
                      />
                      <span>Salvando...</span>
                    </>
                  ) : (
                    <span>Salvar Módulo</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: AULA (Criar/Editar) */}
      {modalAulaOpen && (
        <div
          className="premium-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !salvando) {
              setModalAulaOpen(false);
            }
          }}
        >
          <div
            className="premium-modal-card fade-in-up"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-aula-title"
          >
            <button
              type="button"
              className="btn-close-modal"
              onClick={() => setModalAulaOpen(false)}
              disabled={salvando}
              aria-label="Fechar janela"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <header className="modal-header">
              <h2 id="modal-aula-title">
                {aulaEditando ? "Editar Aula" : "Adicionar Aula"}
              </h2>
              <p>Configure o vídeo e os detalhes da aula.</p>
            </header>

            <form onSubmit={handleSalvarAula} className="modal-form">
              <div className="input-group">
                <label htmlFor="aula-titulo-input">Título da Aula *</label>
                <input
                  id="aula-titulo-input"
                  type="text"
                  placeholder="Ex: Configurando a Câmera Manual no Celular"
                  value={dadosAula.title}
                  onChange={(e) =>
                    setDadosAula({ ...dadosAula, title: e.target.value })
                  }
                  required
                  disabled={salvando}
                />
              </div>

              <div className="input-group">
                <label htmlFor="aula-video-input">URL do Vídeo *</label>
                <input
                  id="aula-video-input"
                  type="url"
                  placeholder="Link do YouTube, Vimeo ou MP4"
                  value={dadosAula.videoUrl}
                  onChange={(e) =>
                    setDadosAula({ ...dadosAula, videoUrl: e.target.value })
                  }
                  required
                  disabled={salvando}
                />
              </div>

              <div className="input-group">
                <label htmlFor="aula-duracao-input">Duração da Aula</label>
                <input
                  id="aula-duracao-input"
                  type="text"
                  placeholder="Ex: 24:30"
                  value={dadosAula.duration}
                  onChange={(e) =>
                    setDadosAula({ ...dadosAula, duration: e.target.value })
                  }
                  disabled={salvando}
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setModalAulaOpen(false)}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary btn-submit-modal"
                  disabled={salvando}
                >
                  {salvando ? (
                    <>
                      <Loader2
                        size={16}
                        className="spinner-icon"
                        aria-hidden="true"
                      />
                      <span>Salvando...</span>
                    </>
                  ) : (
                    <span>Salvar Aula</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}