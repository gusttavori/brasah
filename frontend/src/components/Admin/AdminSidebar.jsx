import React, { useState, useEffect } from "react";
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
  X,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { adminService } from "../../services/adminService";
import "./AdminSidebar.css";

const LOGO_CACHE_KEY = "absolute_platform_logo_url";

export default function AdminSidebar({ activeTab }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { temaEscuro, toggleTema, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState(
    () => localStorage.getItem(LOGO_CACHE_KEY) || ""
  );
  const [logoErro, setLogoErro] = useState(false);

  // Busca o logotipo configurado na plataforma e escuta atualizações em tempo real
  useEffect(() => {
    let ativo = true;

    async function carregarLogo() {
      try {
        const data = await adminService.obterConfiguracoes();
        if (!ativo) return;
        const url = data?.logoUrl || "";
        setLogoUrl(url);
        setLogoErro(false);
        if (url) {
          localStorage.setItem(LOGO_CACHE_KEY, url);
        } else {
          localStorage.removeItem(LOGO_CACHE_KEY);
        }
      } catch {
        // Mantém fallback textual caso falhe
      }
    }

    carregarLogo();

    const handleSettingsUpdated = (event) => {
      const novaUrl = event.detail?.logoUrl ?? "";
      setLogoUrl(novaUrl);
      setLogoErro(false);
      if (novaUrl) {
        localStorage.setItem(LOGO_CACHE_KEY, novaUrl);
      } else {
        localStorage.removeItem(LOGO_CACHE_KEY);
      }
    };

    window.addEventListener("platform-settings-updated", handleSettingsUpdated);
    return () => {
      ativo = false;
      window.removeEventListener(
        "platform-settings-updated",
        handleSettingsUpdated
      );
    };
  }, []);

  // Fecha o drawer mobile com Escape e trava o scroll do fundo quando aberto
  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate("/login");
  };

  const renderBrand = (maxHeight = "38px") => {
    if (logoUrl && !logoErro) {
      return (
        <img
          src={logoUrl}
          alt="ABSOLUTE MOBILE"
          onError={() => setLogoErro(true)}
          style={{
            maxHeight,
            maxWidth: "180px",
            width: "auto",
            objectFit: "contain",
            display: "block",
          }}
        />
      );
    }
    return (
      <>
        ABSOLUTE <span className="logo-highlight">ADMIN</span>
      </>
    );
  };

  const navItems = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
      isActive: (pathname) =>
        pathname === "/admin/dashboard" || activeTab === "dashboard",
    },
    {
      label: "Alunos",
      path: "/admin/alunos",
      icon: Users,
      isActive: (pathname) =>
        pathname === "/admin/alunos" || activeTab === "alunos",
    },
    {
      label: "Conteúdo",
      path: "/admin/conteudo",
      icon: Video,
      isActive: (pathname) =>
        pathname === "/admin/conteudo" ||
        pathname.startsWith("/admin/curso") ||
        activeTab === "conteudo",
    },
    {
      label: "Configurações",
      path: "/admin/configuracoes",
      icon: Settings,
      isActive: (pathname) =>
        pathname === "/admin/configuracoes" || activeTab === "configuracoes",
    },
  ];

  return (
    <>
      {/* HEADER MOBILE (visível apenas em telas <= 768px) */}
      <header className="admin-mobile-topbar glass-card">
        <Link
          to="/admin/dashboard"
          className="logo-text"
          onClick={() => setMobileOpen(false)}
        >
          {renderBrand("30px")}
        </Link>
        <button
          type="button"
          className="admin-mobile-toggle-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="admin-sidebar-drawer"
          aria-label={
            mobileOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"
          }
        >
          {mobileOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </header>

      {/* OVERLAY PARA MOBILE */}
      {mobileOpen && (
        <div
          className="admin-mobile-overlay"
          onClick={() => setMobileOpen(false)}
          role="presentation"
        />
      )}

      {/* SIDEBAR PRINCIPAL */}
      <aside
        id="admin-sidebar-drawer"
        className={`admin-sidebar glass-card ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >
        <div className="admin-sidebar-header">
          <Link
            to="/admin/dashboard"
            className="logo-text"
            onClick={() => setMobileOpen(false)}
          >
            {renderBrand("40px")}
          </Link>
        </div>

        <nav className="admin-nav" aria-label="Navegação Administrativa">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.isActive(location.pathname);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`admin-nav-item ${active ? "active" : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <button
            onClick={toggleTema}
            className="btn-admin-action"
            type="button"
            title="Alternar Tema"
            aria-label={`Alternar para tema ${temaEscuro ? "claro" : "escuro"}`}
          >
            {temaEscuro ? (
              <Sun size={18} aria-hidden="true" />
            ) : (
              <Moon size={18} aria-hidden="true" />
            )}
            <span>Tema {temaEscuro ? "Claro" : "Escuro"}</span>
          </button>

          <button
            onClick={handleLogout}
            className="btn-admin-action logout"
            type="button"
            title="Encerrar Sessão"
            aria-label="Encerrar sessão de administrador"
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Sair</span>
          </button>
        </div>
      </aside>
    </>
  );
}