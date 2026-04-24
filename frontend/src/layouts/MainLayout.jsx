import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import styles from './MainLayout.module.css';

const MainLayout = () => {
  return (
    <div className={styles.layoutContainer}>
      <header className={styles.header}>
        <div className={styles.logo}>
          Filmes<span>PRO</span>
        </div>
        <nav className={styles.nav}>
          <Link className={styles.navLink} to="/">Home</Link>
          <Link className={styles.navLink} to="/dashboard">Dashboard</Link>
        </nav>
        <div className={styles.auth}>
          <Link className={styles.loginBtn} to="/login">Login</Link>
        </div>
      </header>

      <main className={styles.mainContent}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} BSH Filmes. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default MainLayout;
