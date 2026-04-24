import React from "react";
import { useNavigate } from "react-router-dom"; // Importamos o hook de navegação
import "./Hero.css";

export default function Hero() {
  // Inicializamos o navegador para podermos trocar de tela
  const navigate = useNavigate();

  // Função para rolar a página suavemente até a seção de módulos
  const scrollToModules = () => {
    const modulesSection = document.getElementById("modulos");
    if (modulesSection) {
      modulesSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Substitua este link pelo seu link de checkout real da Kiwify
  const linkKiwify = "https://pay.kiwify.com.br/SEU_LINK_AQUI";

  return (
    <section className="hero">
      <div className="hero-glow"></div>
      <div className="hero-grid"></div>

      <header className="navbar">
        <div className="logo">
          <span className="logo-text">
            BSH <span className="logo-highlight">FILMES</span>
          </span>
        </div>
        <div className="nav-buttons">
          {/* Navega para a rota do Dashboard/Login que vamos criar */}
          <button className="btn-login" onClick={() => navigate("/login")}>
            Acessar Painel
          </button>
          
          {/* Abre o checkout da Kiwify em uma nova aba */}
          <button className="btn-register" onClick={() => window.open(linkKiwify, "_blank")}>
            Matricule-se
          </button>
        </div>
      </header>

      <div className="hero-content fade-in-up">
        <div className="badge">
          <span className="badge-dot"></span>
          Vagas Abertas - Turma 2026
        </div>

        <h1>
          Edição de vídeo em <br />
          <span className="text-gradient">Nível Cinematográfico</span>.
        </h1>
        
        <p>
          O método prático definitivo. Domine as ferramentas, acelere seu fluxo 
          de trabalho e crie vídeos de alto impacto para clientes exigentes.
        </p>
        
        <div className="cta-group">
          {/* Botão principal de conversão (vai para a Kiwify) */}
          <button className="btn-primary" onClick={() => window.open(linkKiwify, "_blank")}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
              <path d="M8 5v14l11-7z" />
            </svg>
            Começar Jornada
          </button>
          
          {/* Botão secundário que rola a tela para baixo */}
          <button className="btn-secondary" onClick={scrollToModules}>
            Ver Módulos do Curso
          </button>
        </div>
      </div>
    </section>
  );
}