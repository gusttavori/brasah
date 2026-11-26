import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Video,
  Plus,
  Edit2,
  Trash2,
  X,
  Loader2,
  Layers,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { courseService } from "../../services/courseService";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import ImageUploader from "../../components/ImageUploader";
import "./AdminConteudo.css";

const FALLBACK_THUMBNAIL =
  "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=600";

const formatBRL = (value) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value) || 0);

export default function AdminConteudo() {
  const navigate = useNavigate();
  const { temaEscuro } = useAuth();

  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [cursoEmEdicao, setCursoEmEdicao] = useState(null);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [capaUrl, setCapaUrl] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    carregarCursos();
  }, []);

  // Fecha o modal com a tecla Escape
  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !salvando) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, salvando]);

  async function carregarCursos() {
    try {
      setLoading(true);
      const data = await courseService.listarTodos();
      setCursos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao carregar cursos", error);
      toast.error("Erro ao conectar com o banco de dados.");
    } finally {
      setLoading(false);
    }
  }

  function abrirModalCriar() {
    setCursoEmEdicao(null);
    setNome("");
    setDescricao("");
    setPreco("");
    setCapaUrl("");
    setIsModalOpen(true);
  }

  function abrirModalEditar(curso) {
    setCursoEmEdicao(curso);
    setNome(curso.title || "");
    setDescricao(curso.description || "");
    setPreco(
      curso.price !== undefined && curso.price !== null
        ? String(curso.price).replace(".", ",")
        : ""
    );
    setCapaUrl(curso.thumbnail || "");
    setIsModalOpen(true);
  }

  async function handleSalvarCurso(e) {
    e.preventDefault();

    if (!nome.trim()) {
      return toast.error("O título do curso é obrigatório.");
    }

    const precoNumerico =
      preco.trim() === ""
        ? 0
        : Number(preco.replace(/[^\d.,-]/g, "").replace(",", "."));

    if (Number.isNaN(precoNumerico) || precoNumerico < 0) {
      return toast.error("Informe um valor válido para o curso.");
    }

    setSalvando(true);

    try {
      const payload = {
        title: nome.trim(),
        description: descricao.trim(),
        price: Number(precoNumerico.toFixed(2)),
        thumbnail: capaUrl.trim() || FALLBACK_THUMBNAIL,
      };

      if (cursoEmEdicao) {
        await courseService.atualizar(cursoEmEdicao.id, payload);
        toast.success("Curso atualizado com sucesso!");
      } else {
        await courseService.criar(payload);
        toast.success("Curso criado com sucesso!");
      }

      setIsModalOpen(false);
      setNome("");
      setDescricao("");
      setPreco("");
      setCapaUrl("");
      setCursoEmEdicao(null);
      carregarCursos();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Erro ao salvar curso."
      );
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluirCurso(courseId, courseTitle) {
    if (
      !window.confirm(
        `CUIDADO! Tem certeza que deseja apagar o curso "${courseTitle}" inteiro? Todos os módulos e aulas dele serão perdidos!`
      )
    ) {
      return;
    }

    try {
      await courseService.excluir(courseId);
      setCursos((prev) => prev.filter((c) => c.id !== courseId));
      toast.success("Curso apagado com sucesso!");
    } catch (error) {
      toast.error("Erro ao excluir curso.");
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
            <h1 className="admin-title">Gerenciador de Cursos</h1>
            <p className="admin-subtitle">
              Crie e organize o catálogo de conteúdo da ABSOLUTE MOBILE.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary btn-new-course"
            onClick={abrirModalCriar}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Novo Curso</span>
          </button>
        </header>

        {loading ? (
          <div
            className="courses-skeleton-grid"
            aria-busy="true"
            aria-label="Carregando cursos"
          >
            <div className="skeleton-box course-skeleton-card"></div>
            <div className="skeleton-box course-skeleton-card"></div>
            <div className="skeleton-box course-skeleton-card"></div>
          </div>
        ) : (
          <div className="courses-grid">
            {cursos.length === 0 ? (
              <div className="empty-catalog glass-card">
                <div className="empty-icon-badge" aria-hidden="true">
                  <Video size={38} />
                </div>
                <h3>Nenhum curso encontrado</h3>
                <p>
                  Ainda não há cursos cadastrados na plataforma. Clique no
                  botão abaixo para criar o primeiro produto do catálogo.
                </p>
                <button
                  type="button"
                  className="btn-primary btn-create-first"
                  onClick={abrirModalCriar}
                >
                  <Plus size={18} aria-hidden="true" />
                  <span>Criar Primeiro Curso</span>
                </button>
              </div>
            ) : (
              cursos.map((curso) => {
                const totalAulas = curso._count?.lessons || 0;
                return (
                  <article
                    key={curso.id}
                    className="admin-course-card glass-card"
                  >
                    <div className="course-thumbnail-area">
                      <img
                        src={curso.thumbnail || FALLBACK_THUMBNAIL}
                        alt=""
                        aria-hidden="true"
                        className="course-thumbnail-img"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="course-overlay-badge">
                        <span>
                          {totalAulas} {totalAulas === 1 ? "aula" : "aulas"} •{" "}
                          {formatBRL(curso.price)}
                        </span>
                      </div>
                    </div>

                    <div className="course-card-body">
                      <h2 className="course-title-text">{curso.title}</h2>
                      <p className="course-desc-text">
                        {curso.description ||
                          "Sem descrição informada para este curso."}
                      </p>

                      <div className="course-card-actions">
                        <button
                          type="button"
                          className="btn-manage-curriculum"
                          onClick={() => navigate(`/admin/curso/${curso.id}`)}
                          aria-label={`Gerenciar módulos e aulas de ${curso.title}`}
                        >
                          <Layers size={16} aria-hidden="true" />
                          <span>Módulos</span>
                        </button>

                        <button
                          type="button"
                          className="btn-card-icon edit"
                          title="Editar informações básicas"
                          aria-label={`Editar informações de ${curso.title}`}
                          onClick={() => abrirModalEditar(curso)}
                        >
                          <Edit2 size={16} aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          className="btn-card-icon delete"
                          title="Excluir curso"
                          aria-label={`Excluir curso ${curso.title}`}
                          onClick={() =>
                            handleExcluirCurso(curso.id, curso.title)
                          }
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}
      </main>

      {isModalOpen && (
        <div
          className="premium-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !salvando) {
              setIsModalOpen(false);
            }
          }}
        >
          <div
            className="premium-modal-card fade-in-up"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-curso-title"
          >
            <button
              type="button"
              className="btn-close-modal"
              onClick={() => setIsModalOpen(false)}
              disabled={salvando}
              aria-label="Fechar janela"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <header className="modal-header">
              <h2 id="modal-curso-title">
                {cursoEmEdicao ? "Editar Curso" : "Cadastrar Novo Curso"}
              </h2>
              <p>Preencha os dados e anexe a capa visual do produto.</p>
            </header>

            <form onSubmit={handleSalvarCurso} className="modal-form">
              <div className="input-group">
                <label htmlFor="curso-titulo-input">Título do Curso *</label>
                <input
                  id="curso-titulo-input"
                  type="text"
                  placeholder="Ex: Formação Completa Videomaker Mobile"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                  disabled={salvando}
                />
              </div>

              <div className="input-group">
                <label htmlFor="curso-preco-input">
                  Valor do Curso na Kiwify (R$)
                </label>
                <input
                  id="curso-preco-input"
                  type="text"
                  inputMode="decimal"
                  placeholder="Ex: 197,00"
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                  disabled={salvando}
                />
              </div>

              <div className="input-group">
                <label htmlFor="curso-descricao-input">Descrição Curta</label>
                <textarea
                  id="curso-descricao-input"
                  placeholder="Uma breve apresentação do que o aluno vai aprender..."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  rows="3"
                  disabled={salvando}
                />
              </div>

              <div className="input-group">
                <ImageUploader
                  label="Capa do Curso (Thumbnail)"
                  value={capaUrl}
                  onChange={setCapaUrl}
                  aspectRatio="16/9"
                  placeholder="Cole o link da capa ou envie o arquivo..."
                  helperText="Recomendamos 1280x720 (16:9) em formato JPG ou PNG"
                  maxSizeMB={8}
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsModalOpen(false)}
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
                        size={18}
                        className="spinner-icon"
                        aria-hidden="true"
                      />
                      <span>Salvando...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={18} aria-hidden="true" />
                      <span>
                        {cursoEmEdicao ? "Atualizar Curso" : "Criar Curso"}
                      </span>
                    </>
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