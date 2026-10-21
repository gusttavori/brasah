import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, Plus, Edit2, Trash2, X, Loader2, Upload, Image as ImageIcon 
} from "lucide-react";
import toast from 'react-hot-toast'; 
import { useAuth } from "../../contexts/AuthContext";
import { courseService } from "../../services/courseService"; 
import { uploadService } from "../../services/uploadService";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import "./AdminConteudo.css";

export default function AdminConteudo() {

  const navigate = useNavigate();
  const { temaEscuro, toggleTema, logout } = useAuth();
  
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [capaUrl, setCapaUrl] = useState("");
  const [criando, setCriando] = useState(false);
  const [uploadingCapa, setUploadingCapa] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    carregarCursos();
  }, []);

  async function carregarCursos() {
    try {
      setLoading(true);
      const data = await courseService.listarTodos();
      setCursos(data || []);
    } catch (error) {
      console.error("Erro ao carregar cursos", error);
      toast.error('Erro ao conectar com o banco de dados.');
    } finally {
      setLoading(false);
    }
  }

  async function handleUploadThumbnail(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      return toast.error("A imagem deve ter no máximo 5MB.");
    }

    setUploadingCapa(true);
    try {
      const res = await uploadService.uploadFile(file);
      setCapaUrl(res.url);
      toast.success("Capa enviada com sucesso!");
    } catch (err) {
      console.error("Erro no upload da capa:", err);
      toast.error("Falha no upload da imagem. Você também pode colar uma URL direta.");
    } finally {
      setUploadingCapa(false);
    }
  }

  async function handleCriarCurso(e) {
    e.preventDefault();
    
    if (!nome.trim()) return toast.error('O título do curso é obrigatório.');

    setCriando(true);

    try {
      await courseService.criar({ 
        title: nome.trim(), 
        description: descricao.trim(), 
        thumbnail: capaUrl || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600"
      });
      
      setIsModalOpen(false);
      setNome("");
      setDescricao("");
      setCapaUrl("");
      carregarCursos();
      
      toast.success('Curso criado com sucesso! 🎬'); 
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao criar curso.'); 
    } finally {
      setCriando(false);
    }
  }

  async function handleExcluirCurso(courseId) {
    if (!window.confirm("CUIDADO! Tem certeza que deseja apagar este curso inteiro? Todos os módulos e aulas dele serão perdidos!")) return;
    
    try {
      await courseService.excluir(courseId);
      setCursos(cursos.filter(c => c.id !== courseId));
      toast.success('Curso apagado com sucesso!'); 
    } catch (error) {
      toast.error('Erro ao excluir curso.'); 
    }
  }

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      <AdminSidebar activeTab="conteudo" />


      <main className="admin-main fade-in-up">
        <header className="admin-header">
          <div>
            <h1 className="admin-title">Gerenciador de Cursos</h1>
            <p className="admin-subtitle">Crie e organize o catálogo de conteúdo da BRASAH.</p>
          </div>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} /> Novo Curso
          </button>
        </header>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
            <div className="skeleton-box" style={{ height: '320px', borderRadius: '16px' }}></div>
            <div className="skeleton-box" style={{ height: '320px', borderRadius: '16px' }}></div>
            <div className="skeleton-box" style={{ height: '320px', borderRadius: '16px' }}></div>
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
                <div key={curso.id} className="admin-course-card glass-card">
                  <div className="course-thumbnail-area">
                    <img 
                      src={curso.thumbnail || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600"} 
                      alt={curso.title} 
                      className="course-thumbnail-img" 
                    />
                    <div className="course-overlay-badge">
                      <span>{curso._count?.lessons || 0} aulas</span>
                    </div>
                  </div>
                  
                  <div className="course-card-body">
                    <h3 className="course-title-text">{curso.title}</h3>
                    <p className="course-desc-text">
                      {curso.description || "Sem descrição informada para este curso."}
                    </p>
                    
                    <div className="course-card-actions">
                      <button 
                        className="btn-manage-curriculum"
                        onClick={() => navigate(`/admin/curso/${curso.id}`)}
                      >
                        <Edit2 size={16} /> Gerenciar Módulos
                      </button>
                      <button 
                        className="btn-delete-course"
                        title="Excluir curso"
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
                  placeholder="Ex: Formação Audiovisual Cinematográfica" 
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
                  rows="3" 
                />
              </div>
              <div className="input-group">
                <label>Capa do Curso (Upload ou Link)</label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input 
                    type="url" 
                    placeholder="https://sua-imagem.com/capa.jpg" 
                    value={capaUrl} 
                    onChange={e => setCapaUrl(e.target.value)} 
                    style={{ flex: 1 }}
                  />
                  <label className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: '10px 14px', borderRadius: '8px', fontSize: '13px' }}>
                    {uploadingCapa ? <Loader2 size={16} className="spinner-icon" style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={16} />}
                    <span>{uploadingCapa ? 'Enviando...' : 'Upload'}</span>
                    <input type="file" accept="image/*" onChange={handleUploadThumbnail} style={{ display: 'none' }} />
                  </label>
                </div>
                {capaUrl && (
                  <div style={{ marginTop: '8px', borderRadius: '8px', overflow: 'hidden', height: '100px', width: '100%' }}>
                    <img src={capaUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={criando || uploadingCapa}>
                  {criando ? <><Loader2 size={18} className="spinner-icon" style={{ animation: 'spin 1s linear infinite' }} /> Salvando...</> : <><Plus size={18} /> Criar Curso</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}