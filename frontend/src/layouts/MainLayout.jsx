import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import styles from './MainLayout.module.css';

const MainLayout = () => {
  return (
    <div className={styles.layoutContainer}>
      <header className={styles.header}>
        <div className={styles.logo}>
          BRASAH
        </div>
        <nav className={styles.nav}>
          <Link className={styles.navLink} to="/">Início</Link>
          <Link className={styles.navLink} to="/dashboard">Área do Aluno</Link>
        </nav>
        <div className={styles.auth}>
          <Link className={styles.loginBtn} to="/login">Entrar</Link>
        </div>
      </header>

      <main className={styles.mainContent}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} BRASAH. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
};

export default MainLayout;
