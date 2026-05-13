import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, Save, Globe, Shield, Bell, Webhook
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext"; // <-- Importando o Hook Global
import "./AdminConfiguracoes.css";

export default function AdminConfiguracoes() {
  const navigate = useNavigate();
  
  // Puxando do Contexto Global
  const { temaEscuro, toggleTema, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* SIDEBAR ADMIN */}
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
          <Link to="/admin/alunos" className="admin-nav-item">
            <Users size={20} />
            Alunos
          </Link>
          <Link to="/admin/conteudo" className="admin-nav-item">
            <Video size={20} />
            Conteúdo
          </Link>
          <Link to="/admin/configuracoes" className="admin-nav-item active">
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
            <h1 className="admin-title">Configurações da Plataforma</h1>
            <p className="admin-subtitle">Ajuste a identidade, integrações e notificações do seu SaaS.</p>
          </div>
          <button className="btn-primary">
            <Save size={18} />
            Salvar Tudo
          </button>
        </header>

        <div className="settings-grid">
          
          {/* IDENTIDADE VISUAL */}
          <section className="settings-card glass-card">
            <div className="settings-card-header">
              <Globe size={20} className="text-gradient-icon" />
              <h3>Aparência e Branding</h3>
            </div>
            <div className="settings-form">
              <div className="input-group">
                <label>Nome da Plataforma</label>
                <input type="text" defaultValue="BSH FILMES" />
              </div>
              <div className="input-group">
                <label>URL do Logotipo (PNG/SVG)</label>
                <input type="text" placeholder="https://link-da-sua-logo.com/logo.png" />
              </div>
              <div className="input-group">
                <label>Cor Primária (Hexadecimal)</label>
                <div className="color-input-wrapper">
                  <input type="text" defaultValue="#c952ff" />
                  <div className="color-preview" style={{backgroundColor: '#c952ff'}}></div>
                </div>
              </div>
            </div>
          </section>

          {/* INTEGRAÇÃO KIWIFY */}
          <section className="settings-card glass-card">
            <div className="settings-card-header">
              <Webhook size={20} className="text-gradient-icon" />
              <h3>Integração de Pagamento</h3>
            </div>
            <div className="settings-form">
              <p className="settings-info-text">Configure o Webhook da Kiwify para automatizar a liberação de acesso.</p>
              <div className="input-group">
                <label>Chave Secreta do Webhook</label>
                <input type="password" value="••••••••••••••••" readOnly />
              </div>
              <div className="input-group">
                <label>URL de Notificação (Endpoint)</label>
                <input type="text" value="https://api.bshfilmes.com.br/webhook/kiwify" readOnly className="disabled-input" />
              </div>
            </div>
          </section>

          {/* SEGURANÇA E ACESSO */}
          <section className="settings-card glass-card">
            <div className="settings-card-header">
              <Shield size={20} className="text-gradient-icon" />
              <h3>Segurança</h3>
            </div>
            <div className="settings-form">
              <div className="checkbox-group">
                <input type="checkbox" id="check-multi" defaultChecked />
                <label htmlFor="check-multi">Bloquear acessos simultâneos (mesma conta)</label>
              </div>
              <div className="checkbox-group">
                <input type="checkbox" id="check-print" />
                <label htmlFor="check-print">Tentar bloquear capturas de tela no player</label>
              </div>
            </div>
          </section>

          {/* NOTIFICAÇÕES */}
          <section className="settings-card glass-card">
            <div className="settings-card-header">
              <Bell size={20} className="text-gradient-icon" />
              <h3>Comunicação</h3>
            </div>
            <div className="settings-form">
              <div className="input-group">
                <label>E-mail de Suporte ao Aluno</label>
                <input type="email" defaultValue="suporte@bshfilmes.com.br" />
              </div>
              <div className="checkbox-group">
                <input type="checkbox" id="check-welcome" defaultChecked />
                <label htmlFor="check-welcome">Enviar e-mail de boas-vindas automático</label>
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}