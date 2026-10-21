import React from "react";
import { useNavigate } from "react-router-dom";
// MÁGICA AQUI: Importamos como CSS Module
import styles from "./Hero.module.css"; 

export default function Hero() {
  const navigate = useNavigate();

  const scrollToModules = () => {
    const modulesSection = document.getElementById("modulos");
    if (modulesSection) {
      modulesSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const linkKiwify = "https://pay.kiwify.com.br/SEU_LINK_AQUI";

  return (
    <section className={styles.hero}>
      <div className={styles.heroGlow}></div>
      <div className={styles.heroGrid}></div>

      <header className={styles.navbar}>
        <div>
          <span className={styles.logoText}>
            BRASAH
          </span>
        </div>
        <div className={styles.navButtons}>
          <button className={styles.btnLogin} onClick={() => navigate("/login")}>
            Acessar Painel
          </button>
          
          <button className={styles.btnRegister} onClick={() => window.open(linkKiwify, "_blank")}>
            Matricule-se
          </button>
        </div>
      </header>

      {/* Repare como juntamos duas classes na mesma div */}
      <div className={`${styles.heroContent} ${styles.fadeInUp}`}>
        <div className={styles.badge}>
          <span className={styles.badgeDot}></span>
          Vagas Abertas - Turma 2026
        </div>

        <h1>
          Edição de vídeo em <br />
          <span className={styles.textGradient}>Nível Cinematográfico</span>.
        </h1>
        
        <p>
          O método prático definitivo. Domine as ferramentas, acelere seu fluxo 
          de trabalho e crie vídeos de alto impacto para clientes exigentes.
        </p>
        
        <div className={styles.ctaGroup}>
          <button className={styles.btnPrimary} onClick={() => window.open(linkKiwify, "_blank")}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
              <path d="M8 5v14l11-7z" />
            </svg>
            Começar Jornada
          </button>
          
          <button className={styles.btnSecondary} onClick={scrollToModules}>
            Ver Módulos do Curso
          </button>
        </div>
      </div>
    </section>
  );
}