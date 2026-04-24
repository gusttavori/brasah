import React from "react";
import "./Learn.css"; // Ajuste o caminho se necessário
import { CheckCircle2, Play } from "lucide-react";

export default function Learn() {
  // Reutilizando a lógica de checkout (substitua pelo seu link real)
  const linkKiwify = "https://pay.kiwify.com.br/SEU_LINK_AQUI";

  return (
    <section className="learn" id="modulos">
      <div className="learn-container">
        
        {/* Lado Esquerdo: Texto e Lista */}
        <div className="learn-text fade-in-up">
          <div className="section-eyebrow">
            <span className="badge-dot"></span>
            Conteúdo do Curso
          </div>
          
          <h2>
            Domine a arte de reter a <br />
            <span className="text-gradient">atenção do público.</span>
          </h2>
          
          <p className="learn-description">
            O curso é direto ao ponto. Você vai aprender os segredos de bastidores 
            que transformam vídeos amadores em peças de alto impacto visual.
          </p>

          {/* Lista de Habilidades */}
          <ul className="skill-list">
            <li>
              <CheckCircle2 className="check-icon" />
              <span><strong>Cortes Dinâmicos:</strong> Dite o ritmo perfeito para o seu vídeo.</span>
            </li>
            <li>
              <CheckCircle2 className="check-icon" />
              <span><strong>Transições Modernas:</strong> Movimentos fluidos e invisíveis.</span>
            </li>
            <li>
              <CheckCircle2 className="check-icon" />
              <span><strong>Color Grading:</strong> Pinte o seu vídeo com estética de cinema.</span>
            </li>
            <li>
              <CheckCircle2 className="check-icon" />
              <span><strong>Sound Design:</strong> Sincronização impecável com música e efeitos.</span>
            </li>
          </ul>

          <button className="btn-primary" onClick={() => window.open(linkKiwify, "_blank")}>
            Garanta já o seu acesso
          </button>
        </div>

        {/* Lado Direito: Card de Vídeo */}
        <div className="learn-video fade-in-up" style={{ animationDelay: "0.2s" }}>
          <div className="video-card-wrapper">
            {/* Brilho atrás do card */}
            <div className="video-glow"></div>
            
            <div className="video-card">
              <img 
                src="https://images.unsplash.com/photo-1601933471669-6c1b9c4a0f1b?q=80&w=800&auto=format&fit=crop" 
                alt="Edição de Vídeo Profissional" 
              />
              <div className="video-overlay"></div>
              <button className="play-button">
                <Play fill="currentColor" size={28} />
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}