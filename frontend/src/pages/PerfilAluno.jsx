import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Lock, Camera, LogOut, Sun, Moon, ArrowLeft } from "lucide-react";
import "./PerfilAluno.css";

const dadosUsuario = {
  nome: "Gustavo",
  sobrenome: "Silva",
  email: "gustavo@bshfilmes.com.br",
  avatarUrl: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=300"
};

export default function PerfilAluno() {
  const navigate = useNavigate();
  const [temaEscuro, setTemaEscuro] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState("perfil");

  const toggleTema = () => setTemaEscuro(!temaEscuro);
  const handleLogout = () => navigate("/");

  return (
    <div className={`profile-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* NAVBAR */}
      <header className="navbar-student-dashboard">
        <div className="logo-text">
          BSH <span className="logo-highlight">FILMES</span>
        </div>
        <nav className="navbar-student-links">
          <Link to="/dashboard" className="nav-student-link">Início</Link>
          <Link to="/dashboard" className="nav-student-link">Cursos</Link>
          <Link to="#" className="nav-student-link">Como funciona</Link>
        </nav>
        <div className="navbar-student-profile">
          <button onClick={toggleTema} className="btn-theme-toggle" title="Alternar Tema">
            {temaEscuro ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <img src={dadosUsuario.avatarUrl} alt={dadosUsuario.nome} className="profile-avatar active" />
          <div className="profile-info">
            <span className="profile-name">{dadosUsuario.nome}</span>
            <button onClick={handleLogout} className="btn-icon" title="Sair">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="profile-main fade-in-up">
        
        <div className="profile-header-actions">
          <button className="btn-back-dashboard" onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={18} />
            Voltar ao Dashboard
          </button>
          <h1 className="profile-title">Minha Conta</h1>
        </div>

        <div className="profile-grid">
          
          {/* MENU LATERAL */}
          <aside className="profile-sidebar glass-card">
            <div className="profile-sidebar-header">
              <div className="avatar-wrapper">
                <img src={dadosUsuario.avatarUrl} alt="Avatar" />
                <button className="btn-change-avatar">
                  <Camera size={16} />
                </button>
              </div>
              <h3>{dadosUsuario.nome} {dadosUsuario.sobrenome}</h3>
              <p>Aluno Pro</p>
            </div>

            <nav className="profile-nav">
              <button 
                className={`profile-nav-item ${abaAtiva === "perfil" ? "active" : ""}`}
                onClick={() => setAbaAtiva("perfil")}
              >
                <User size={18} />
                Meu Perfil
              </button>
              <button 
                className={`profile-nav-item ${abaAtiva === "seguranca" ? "active" : ""}`}
                onClick={() => setAbaAtiva("seguranca")}
              >
                <Lock size={18} />
                Segurança
              </button>
            </nav>
          </aside>

          {/* ÁREA DE CONTEÚDO (FORMULÁRIOS) */}
          <section className="profile-content glass-card">
            
            {abaAtiva === "perfil" && (
              <div className="profile-tab-pane fade-in-up">
                <h2>Dados Pessoais</h2>
                <p className="tab-subtitle">Atualize suas informações básicas.</p>
                
                <form className="profile-form" onSubmit={(e) => e.preventDefault()}>
                  <div className="form-row">
                    <div className="input-group">
                      <label>Nome</label>
                      <input type="text" defaultValue={dadosUsuario.nome} />
                    </div>
                    <div className="input-group">
                      <label>Sobrenome</label>
                      <input type="text" defaultValue={dadosUsuario.sobrenome} />
                    </div>
                  </div>
                  
                  <div className="input-group">
                    <label>E-mail</label>
                    <input type="email" defaultValue={dadosUsuario.email} disabled className="disabled-input" />
                    <span className="input-hint">O e-mail não pode ser alterado.</span>
                  </div>

                  <button className="btn-primary btn-save-profile">Salvar Alterações</button>
                </form>
              </div>
            )}

            {abaAtiva === "seguranca" && (
              <div className="profile-tab-pane fade-in-up">
                <h2>Segurança</h2>
                <p className="tab-subtitle">Altere sua senha de acesso à plataforma.</p>
                
                <form className="profile-form" onSubmit={(e) => e.preventDefault()}>
                  <div className="input-group">
                    <label>Senha Atual</label>
                    <input type="password" placeholder="Digite sua senha atual" />
                  </div>
                  
                  <div className="form-row">
                    <div className="input-group">
                      <label>Nova Senha</label>
                      <input type="password" placeholder="Mínimo 8 caracteres" />
                    </div>
                    <div className="input-group">
                      <label>Confirmar Nova Senha</label>
                      <input type="password" placeholder="Repita a nova senha" />
                    </div>
                  </div>

                  <button className="btn-primary btn-save-profile">Atualizar Senha</button>
                </form>
              </div>
            )}

          </section>

        </div>
      </main>
    </div>
  );
}