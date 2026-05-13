import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, Search, Filter, MoreVertical, 
  UserX, ShieldCheck, Mail, Key
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext"; // <-- Importando o Hook Global
import "./AdminAlunos.css";

const alunosIniciais = [
  { id: 1, nome: "Gustavo Silva", email: "gustavo@bshfilmes.com.br", curso: "Dev Web Completo", progresso: 60, status: "Ativo", ultimoAcesso: "Hoje" },
  { id: 2, nome: "Ana Beatriz", email: "ana.be@gmail.com", curso: "UI/UX com IA", progresso: 85, status: "Ativo", ultimoAcesso: "Ontem" },
  { id: 3, nome: "Marcos Oliveira", email: "marcos.dev@outlook.com", curso: "Dev Web Completo", progresso: 12, status: "Bloqueado", ultimoAcesso: "Há 3 dias" },
  { id: 4, nome: "Ricardo Santos", email: "ricardo.s@hotmail.com", curso: "Marketing Digital", progresso: 45, status: "Ativo", ultimoAcesso: "Há 1h" },
];

export default function AdminAlunos() {
  const navigate = useNavigate();
  
  // Puxando do Contexto Global
  const { temaEscuro, toggleTema, logout } = useAuth();
  
  const [alunos, setAlunos] = useState(alunosIniciais);
  const [busca, setBusca] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const alunosFiltrados = alunos.filter(aluno => 
    aluno.nome.toLowerCase().includes(busca.toLowerCase()) || 
    aluno.email.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* SIDEBAR ADMIN (Consistente) */}
      <aside className="admin-sidebar glass-card">
        <div className="admin-sidebar-header">
          <div className="logo-text">
            BSH <span className="logo-highlight">ADMIN</span>
          </div>
        </div>

        <nav className="admin-nav">
          <Link to="/admin/dashboard" className="admin-nav-item">
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link to="/admin/alunos" className="admin-nav-item active">
            <Users size={20} />
            Alunos
          </Link>
          <Link to="/admin/conteudo" className="admin-nav-item">
            <Video size={20} />
            Conteúdo
          </Link>
          <Link to="/admin/configuracoes" className="admin-nav-item">
            <Settings size={20} />
            Configurações
          </Link>
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={toggleTema} className="btn-admin-action">
            {temaEscuro ? <Sun size={18} /> : <Moon size={18} />}
            <span>Tema</span>
          </button>
          <button onClick={handleLogout} className="btn-admin-action logout">
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <main className="admin-main fade-in-up">
        
        <header className="admin-header">
          <div>
            <h1 className="admin-title">Gerenciador de Alunos</h1>
            <p className="admin-subtitle">Visualize o progresso e faça a gestão de acessos dos seus alunos.</p>
          </div>
        </header>

        {/* BARRA DE FERRAMENTAS (Pesquisa e Filtros) */}
        <section className="admin-toolbar glass-card">
          <div className="search-box-admin">
            <Search size={18} className="search-icon-admin" />
            <input 
              type="text" 
              placeholder="Pesquisar por nome ou e-mail..." 
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <button className="btn-filter-admin">
            <Filter size={18} />
            Filtros
          </button>
        </section>

        {/* TABELA DE ALUNOS */}
        <section className="students-table-container glass-card">
          <table className="students-table">
            <thead>
              <tr>
                <th>Aluno</th>
                <th>E-mail</th>
                <th>Curso</th>
                <th>Progresso</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {alunosFiltrados.map((aluno) => (
                <tr key={aluno.id}>
                  <td className="td-user">
                    <div className="user-avatar-small">{aluno.nome.charAt(0)}</div>
                    <span className="user-name-table">{aluno.nome}</span>
                  </td>
                  <td className="td-email">{aluno.email}</td>
                  <td className="td-course">{aluno.curso}</td>
                  <td className="td-progress">
                    <div className="progress-mini-wrapper">
                      <div className="progress-mini-bar" style={{ width: `${aluno.progresso}%` }}></div>
                      <span>{aluno.progresso}%</span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${aluno.status.toLowerCase()}`}>
                      {aluno.status}
                    </span>
                  </td>
                  <td className="td-actions">
                    <div className="actions-group">
                      <button className="btn-table-action" title="Redefinir Senha"><Key size={16} /></button>
                      <button className="btn-table-action" title="Enviar E-mail"><Mail size={16} /></button>
                      <button 
                        className={`btn-table-action ${aluno.status === 'Ativo' ? 'block' : 'unblock'}`}
                        title={aluno.status === 'Ativo' ? 'Bloquear Aluno' : 'Desbloquear Aluno'}
                      >
                        {aluno.status === 'Ativo' ? <UserX size={16} /> : <ShieldCheck size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

      </main>
    </div>
  );
}