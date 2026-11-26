import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./Hero.module.css";
import logoFallback from "../../assets/absolutemobile.png";

export default function Hero() {
  const navigate = useNavigate();
  const { logoUrl } = useAuth();
  const [logoErro, setLogoErro] = useState(false);

  useEffect(() => {
    setLogoErro(false);
  }, [logoUrl]);

  const scrollToModules = () => {
    const modulesSection = document.getElementById("modulos");
    if (modulesSection) {
      modulesSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const linkKiwify = "https://pay.kiwify.com.br/SEU_LINK_AQUI";
  const currentLogo = logoUrl && !logoErro ? logoUrl : logoFallback;

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.heroGlow} aria-hidden="true"></div>
      <div className={styles.heroGrid} aria-hidden="true"></div>

      <header className={styles.navbar}>
        <a
          href="#top"
          className={styles.logoLink}
          aria-label="ABSOLUTE MOBILE - Início"
        >
          <img
            src={currentLogo}
            alt="ABSOLUTE MOBILE"
            className={styles.logoImg}
            onError={() => setLogoErro(true)}
            decoding="async"
            fetchPriority="high"
          />
        </a>

        <nav className={styles.navButtons} aria-label="Navegação principal">
          <button
            type="button"
            className={styles.btnLogin}
            onClick={() => navigate("/login")}
          >
            Acessar Painel
          </button>

          <a
            href={linkKiwify}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.btnRegister}
          >
            Matricule-se
          </a>
        </nav>
      </header>

      <div className={`${styles.heroContent} ${styles.fadeInUp}`}>
        <div className={styles.badge}>
          <span className={styles.badgeDot} aria-hidden="true"></span>
          Vagas Abertas - Turma 2026
        </div>

        <h1 id="hero-heading">
          Cinema no Celular em <br />
          <span className={styles.textGradient}>Nível Absoluto</span>.
        </h1>

        <p>
          O método prático definitivo. Domine captação, luz e cor e transforme
          o celular em uma câmera de cinema de alto nível.
        </p>

        <div className={styles.ctaGroup}>
          <a
            href={linkKiwify}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.btnPrimary}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              style={{ flexShrink: 0 }}
              aria-hidden="true"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
            Começar Jornada
          </a>

          <button
            type="button"
            className={styles.btnSecondary}
            onClick={scrollToModules}
          >
            Ver Módulos do Curso
          </button>
        </div>
      </div>
    </section>
  );
}