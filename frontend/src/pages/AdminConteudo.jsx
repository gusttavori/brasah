import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, Plus, Edit2, Trash2, GripVertical, ChevronDown, ChevronUp 
} from "lucide-react";
import "./AdminConteudo.css";

// Dados simulados do lado do Admin
const modulosIniciais = [
  {
    id: 1,
    titulo: "Módulo 1: Fundamentos",
    aulas: [
      { id: 101, titulo: "Introdução ao HTML", duracao: "15 min" },
      { id: 102, titulo: "Estrutura do Documento", duracao: "20 min" },
    ]
  },
  {
    id: 2,
    titulo: "Módulo 2: Estilização Avançada",
    aulas: [
      { id: 201, titulo: "Introdução ao CSS", duracao: "18 min" },
    ]
  }
];

export default function AdminConteudo() {
  const navigate = useNavigate();
  const [temaEscuro, setTemaEscuro] = useState(true);
  const [modulos, setModulos] = useState(modulosIniciais);
  const [moduloAberto, setModuloAberto] = useState(1);

  const toggleTema = () => setTemaEscuro(!temaEscuro);
  const handleLogout = () => navigate("/login");

  const toggleModulo = (id) => {
    setModuloAberto(moduloAberto === id ? null : id);
  };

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
          <Link to="#" className="admin-nav-item">
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link to="#" className="admin-nav-item">
            <Users size={20} />
            Alunos
          </Link>
          <Link to="/admin/conteudo" className="admin-nav-item active">
            <Video size={20} />
            Conteúdo
          </Link>
          <Link to="#" className="admin-nav-item">
            <Settings size={20} />
            Configurações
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
            <h1 className="admin-title">Gerenciador de Conteúdo</h1>
            <p className="admin-subtitle">Crie, edite e organize os módulos e aulas do seu curso.</p>
          </div>
          <button className="btn-primary">
            <Plus size={18} />
            Novo Módulo
          </button>
        </header>

        {/* CONSTRUTOR DE CURRÍCULO (CURRICULUM BUILDER) */}
        <div className="curriculum-builder">
          {modulos.map((modulo) => {
            const estaAberto = moduloAberto === modulo.id;

            return (
              <div key={modulo.id} className={`admin-module-card glass-card ${estaAberto ? 'open' : ''}`}>
                
                {/* HEADER DO MÓDULO */}
                <div className="admin-module-header">
                  <div className="module-header-left">
                    <GripVertical size={20} className="drag-handle" />
                    <button className="btn-toggle-module" onClick={() => toggleModulo(modulo.id)}>
                      {estaAberto ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                    <h3 className="module-title">{modulo.titulo}</h3>
                  </div>
                  
                  <div className="module-header-actions">
                    <button className="btn-action-small edit" title="Editar Módulo">
                      <Edit2 size={16} />
                    </button>
                    <button className="btn-action-small delete" title="Excluir Módulo">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* LISTA DE AULAS DO MÓDULO */}
                <div className={`admin-module-content ${estaAberto ? 'show' : ''}`}>
                  <div className="lessons-list">
                    {modulo.aulas.map((aula) => (
                      <div key={aula.id} className="admin-lesson-item">
                        <div className="lesson-left">
                          <GripVertical size={16} className="drag-handle-small" />
                          <Video size={16} className="lesson-icon" />
                          <span className="lesson-name">{aula.titulo}</span>
                          <span className="lesson-duration-badge">{aula.duracao}</span>
                        </div>
                        <div className="lesson-actions">
                          <button className="btn-action-small edit">
                            <Edit2 size={14} />
                          </button>
                          <button className="btn-action-small delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* BOTÃO ADICIONAR AULA */}
                  <div className="add-lesson-area">
                    <button className="btn-add-lesson">
                      <Plus size={16} />
                      Adicionar nova aula a este módulo
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </main>
    </div>
  );
}