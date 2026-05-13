import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, Plus, Edit2, Trash2, X, Loader2, Image as ImageIcon 
} from "lucide-react";
import toast from 'react-hot-toast'; // <-- IMPORTAÇÃO DO TOAST AQUI
import { useAuth } from "../../contexts/AuthContext";
import { courseService } from "../../services/courseService"; 
import "./AdminConteudo.css";

export default function AdminConteudo() {
  const navigate = useNavigate();
  const { temaEscuro, toggleTema, logout } = useAuth();
  
  // Estados Reais da Aplicação
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Estados do Modal de Criação
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [capaUrl, setCapaUrl] = useState("");
  const [criando, setCriando] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Busca os cursos no banco ao abrir a página
  useEffect(() => {
    carregarCursos();
  }, []);

  async function carregarCursos() {
    try {
      setLoading(true);
      const data = await courseService.listarTodos();
      setCursos(data);
    } catch (error) {
      console.error("Erro ao carregar cursos", error);
    } finally {
      setLoading(false);
    }
  }

  // Envia os dados para o backend Node.js
  async function handleCriarCurso(e) {
    e.preventDefault();
    setCriando(true);

    try {
      await courseService.criar({ 
        title: nome, 
        description: descricao, 
        thumbnail: capaUrl 
      });
      
      // Limpa o formulário, fecha o modal e recarrega a lista
      setIsModalOpen(false);
      setNome("");
      setDescricao("");
      setCapaUrl("");
      carregarCursos();
      
      toast.success('Curso criado com sucesso!'); // <-- FEEDBACK DE SUCESSO
    } catch (error) {
      toast.error('Erro ao criar curso. Tente novamente.'); // <-- FEEDBACK DE ERRO
    } finally {
      setCriando(false);
    }
  }

  // --- NOVA FUNÇÃO DE EXCLUIR ---
  async function handleExcluirCurso(courseId) {
    if (!window.confirm("CUIDADO! Tem certeza que deseja apagar este curso inteiro? Todos os módulos e aulas dele serão perdidos!")) return;
    
    try {
      await courseService.excluir(courseId);
      // Remove o curso da tela instantaneamente sem precisar recarregar a página
      setCursos(cursos.filter(c => c.id !== courseId));
      
      toast.success('Curso apagado com sucesso!'); // <-- FEEDBACK DE SUCESSO
    } catch (error) {
      toast.error('Erro ao excluir curso.'); // <-- FEEDBACK DE ERRO
    }
  }

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* SIDEBAR DO ADMIN */}
      <aside className="admin-sidebar glass-card">
        <div className="admin-sidebar-header">
          <div className="logo-text" style={{fontSize: '20px'}}>
            BSH <span className="logo-highlight">ADMIN</span>
          </div>
        </div>

        <nav className="admin-nav">
          <Link to="/admin/dashboard" className="admin-nav-item">
            <LayoutDashboard size={20} /> Dashboard
          </Link>
          <Link to="/admin/alunos" className="admin-nav-item">
            <Users size={20} /> Alunos
          </Link>
          <Link to="/admin/conteudo" className="admin-nav-item active">
            <Video size={20} /> Conteúdos
          </Link>
          <Link to="/admin/configuracoes" className="admin-nav-item">
            <Settings size={20} /> Configurações
          </Link>
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={toggleTema} className="btn-admin-action" title="Alternar Tema">
            {temaEscuro ? <Sun size={18} /> : <Moon size={18} />}
            <span>Tema</span>
          </button>
          <button onClick={handleLogout} className="btn-admin-action logout" title="Sair">
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL DO ADMIN */}
      <main className="admin-main fade-in-up">
        
        {/* CABEÇALHO DA PÁGINA */}
        <header className="admin-header">
          <div>
            <h1 className="admin-title">Gerenciador de Cursos</h1>
            <p className="admin-subtitle">Crie e organize o catálogo de conteúdo da BSH Filmes.</p>
          </div>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} /> Novo Curso
          </button>
        </header>

        {/* VITRINE DE CURSOS REAL */}
        {loading ? (
          <div className="loading-container">
            <Loader2 className="spinner-icon" size={40} />
            <p>Carregando catálogo do banco de dados...</p>
          </div>
        ) : (
          <div className="courses-grid">
            {cursos.length === 0 ? (
              <div className="empty-catalog glass-card">
                <Video size={48} className="empty-icon" />
                <h3>Nenhum curso encontrado</h3>
                <p>Clique no botão "Novo Curso" para criar o seu primeiro produto.</p>
              </div>
            ) : (
              cursos.map((curso) => (
                <div key={curso.id} className="course-admin-card glass-card">
                  <div className="course-thumb">
                    {curso.thumbnail ? (
                      <img src={curso.thumbnail} alt={curso.title} />
                    ) : (
                      <div className="thumb-placeholder"><ImageIcon size={32} /></div>
                    )}
                  </div>
                  <div className="course-info">
                    <h3 className="course-title">{curso.title}</h3>
                    <p className="course-desc">
                      {curso.description?.length > 80 
                        ? curso.description.substring(0, 80) + '...' 
                        : curso.description}
                    </p>
                    <div className="course-actions">
                      <button 
                        className="btn-action-small edit" 
                        title="Editar"
                        onClick={() => navigate(`/admin/curso/${curso.id}`)}
                      >
                        <Edit2 size={16} /> Editar Aulas
                      </button>
                      
                      {/* --- BOTÃO DE LIXEIRA ATUALIZADO --- */}
                      <button 
                        className="btn-action-small delete" 
                        title="Excluir"
                        onClick={() => handleExcluirCurso(curso.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* MODAL PREMIUM DE CRIAÇÃO */}
      {isModalOpen && (
        <div className="premium-modal-overlay">
          <div className="premium-modal-card fade-in-up">
            <button className="btn-close-modal" onClick={() => setIsModalOpen(false)}>
              <X size={20} />
            </button>
            
            <header className="modal-header">
              <h2>Cadastrar Novo Curso</h2>
              <p>Preencha os dados básicos para gerar a vitrine.</p>
            </header>

            <form onSubmit={handleCriarCurso} className="modal-form">
              <div className="input-group">
                <label>Título do Curso</label>
                <input 
                  type="text" 
                  placeholder="Ex: Formação Fullstack PRO" 
                  value={nome} 
                  onChange={e => setNome(e.target.value)} 
                  required 
                />
              </div>

              <div className="input-group">
                <label>Descrição Curta</label>
                <textarea 
                  placeholder="Uma breve apresentação do que o aluno vai aprender..." 
                  value={descricao} 
                  onChange={e => setDescricao(e.target.value)} 
                  required 
                  rows="3"
                />
              </div>

              <div className="input-group">
                <label>URL da Capa (Thumbnail)</label>
                <input 
                  type="url"
                  placeholder="https://sua-imagem.com/capa.jpg" 
                  value={capaUrl} 
                  onChange={e => setCapaUrl(e.target.value)} 
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={criando}>
                  {criando ? (
                    <><Loader2 size={18} className="spinner-icon" /> Salvando...</>
                  ) : (
                    <><Plus size={18} /> Criar Curso</>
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