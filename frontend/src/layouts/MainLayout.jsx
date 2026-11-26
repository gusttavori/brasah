import React, { useState, useContext } from "react";
import { Outlet, Link, NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import {
  LayoutDashboard,
  User,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Home,
} from "lucide-react";
import logoImg from "../assets/logo-absolute-mobile.png"; // Ajuste o caminho/extensão se necessário
import styles from "./MainLayout.module.css";

const MainLayout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);

  const isAdmin = user?.role?.toUpperCase() === "ADMIN";

  const handleLogout = () => {
    setMenuAberto(false);
    logout();
    navigate("/login");
  };

  const fecharMenu = () => setMenuAberto(false);

  return (
    <div className={styles.layoutContainer}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          {/* Logo ABSOLUTE MOBILE */}
          <Link
            to={user ? "/dashboard" : "/"}
            className={styles.logoLink}
            aria-label="ABSOLUTE MOBILE - Página Inicial"
            onClick={fecharMenu}
          >
            <img
              src={logoImg}
              alt="ABSOLUTE MOBILE"
              className={styles.logoImg}
              decoding="async"
            />
          </Link>

          {/* Navegação Desktop */}
          <nav className={styles.nav} aria-label="Navegação principal">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.activeLink : ""}`
              }
            >
              <Home size={16} aria-hidden="true" />
              Início
            </NavLink>

            {user && (
              <>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.activeLink : ""}`
                  }
                >
                  <LayoutDashboard size={16} aria-hidden="true" />
                  Meus Cursos
                </NavLink>

                <NavLink
                  to="/perfil"
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.activeLink : ""}`
                  }
                >
                  <User size={16} aria-hidden="true" />
                  Meu Perfil
                </NavLink>

                {isAdmin && (
                  <NavLink
                    to="/admin/dashboard"
                    className={({ isActive }) =>
                      `${styles.navLink} ${styles.adminLink} ${
                        isActive ? styles.activeLink : ""
                      }`
                    }
                  >
                    <ShieldCheck size={16} aria-hidden="true" />
                    Painel Admin
                  </NavLink>
                )}
              </>
            )}
          </nav>

          {/* Ações de Usuário (Desktop) */}
          <div className={styles.auth}>
            {user ? (
              <div className={styles.userActions}>
                <span className={styles.userGreeting}>
                  Olá, <strong>{user.name?.split(" ")[0] || "Aluno"}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={styles.logoutBtn}
                  aria-label="Sair da plataforma"
                >
                  <LogOut size={16} aria-hidden="true" />
                  Sair
                </button>
              </div>
            ) : (
              <Link className={styles.loginBtn} to="/login">
                Entrar
              </Link>
            )}
          </div>

          {/* Botão Menu Mobile */}
          <button
            type="button"
            className={styles.mobileToggle}
            onClick={() => setMenuAberto((prev) => !prev)}
            aria-expanded={menuAberto}
            aria-controls="mobile-nav-drawer"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
          >
            {menuAberto ? (
              <X size={24} aria-hidden="true" />
            ) : (
              <Menu size={24} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Drawer Mobile */}
        {menuAberto && (
          <nav
            id="mobile-nav-drawer"
            className={styles.mobileMenu}
            aria-label="Menu mobile"
          >
            <NavLink
              to="/"
              end
              onClick={fecharMenu}
              className={({ isActive }) =>
                `${styles.mobileLink} ${isActive ? styles.activeLink : ""}`
              }
            >
              <Home size={18} aria-hidden="true" />
              Início
            </NavLink>

            {user ? (
              <>
                <NavLink
                  to="/dashboard"
                  onClick={fecharMenu}
                  className={({ isActive }) =>
                    `${styles.mobileLink} ${isActive ? styles.activeLink : ""}`
                  }
                >
                  <LayoutDashboard size={18} aria-hidden="true" />
                  Meus Cursos
                </NavLink>

                <NavLink
                  to="/perfil"
                  onClick={fecharMenu}
                  className={({ isActive }) =>
                    `${styles.mobileLink} ${isActive ? styles.activeLink : ""}`
                  }
                >
                  <User size={18} aria-hidden="true" />
                  Meu Perfil
                </NavLink>

                {isAdmin && (
                  <NavLink
                    to="/admin/dashboard"
                    onClick={fecharMenu}
                    className={({ isActive }) =>
                      `${styles.mobileLink} ${styles.adminLink} ${
                        isActive ? styles.activeLink : ""
                      }`
                    }
                  >
                    <ShieldCheck size={18} aria-hidden="true" />
                    Painel Admin
                  </NavLink>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className={styles.mobileLogoutBtn}
                >
                  <LogOut size={18} aria-hidden="true" />
                  Sair da Conta
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={fecharMenu}
                className={styles.mobileLoginBtn}
              >
                Acessar Painel
              </Link>
            )}
          </nav>
        )}
      </header>

      <main id="main-content" className={styles.mainContent} tabIndex={-1}>
        {children || <Outlet />}
      </main>

      <footer className={styles.footer}>
        <p>
          &copy; {new Date().getFullYear()} <strong>ABSOLUTE MOBILE</strong>.
          Todos os direitos reservados.
        </p>
      </footer>
    </div>
  );
};

export default MainLayout;