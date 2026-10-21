import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  Video, 
  Settings, 
  LogOut, 
  Sun, 
  Moon,
  Menu,
  X
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import "./AdminSidebar.css";

export default function AdminSidebar({ activeTab }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { temaEscuro, toggleTema, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
      isActive: (pathname) => pathname === "/admin/dashboard" || activeTab === "dashboard"
    },
    {
      label: "Alunos",
      path: "/admin/alunos",
      icon: Users,
      isActive: (pathname) => pathname === "/admin/alunos" || activeTab === "alunos"
    },
    {
      label: "Conteúdo",
      path: "/admin/conteudo",
      icon: Video,
      isActive: (pathname) => pathname === "/admin/conteudo" || pathname.startsWith("/admin/curso") || activeTab === "conteudo"
    },
    {
      label: "Configurações",
      path: "/admin/configuracoes",
      icon: Settings,
      isActive: (pathname) => pathname === "/admin/configuracoes" || activeTab === "configuracoes"
    }
  ];

  return (
    <>
      {/* HEADER MOBILE (apenas visível em telas pequenas) */}
      <div className="admin-mobile-topbar glass-card">
        <div className="logo-text">
          BRASAH <span className="logo-highlight">ADMIN</span>
        </div>
        <button 
          className="admin-mobile-toggle-btn"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* OVERLAY PARA MOBILE */}
      {mobileOpen && (
        <div 
          className="admin-mobile-overlay" 
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR PRINCIPAL */}
      <aside className={`admin-sidebar glass-card ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="admin-sidebar-header">
          <div className="logo-text">
            BRASAH <span className="logo-highlight">ADMIN</span>
          </div>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.isActive(location.pathname);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`admin-nav-item ${active ? "active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={toggleTema} className="btn-admin-action" type="button" title="Alternar Tema">
            {temaEscuro ? <Sun size={18} /> : <Moon size={18} />}
            <span>Tema {temaEscuro ? "Claro" : "Escuro"}</span>
          </button>
          <button onClick={handleLogout} className="btn-admin-action logout" type="button" title="Encerrar Sessão">
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </aside>
    </>
  );
}
