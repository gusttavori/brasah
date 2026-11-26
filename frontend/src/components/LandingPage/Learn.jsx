import React, { useState, useEffect } from "react";
import "./Learn.css";
import { CheckCircle2, Play, X } from "lucide-react";
// No topo do arquivo (ajuste o caminho relativo e o nome do arquivo)
import fotoApresentacao from "../../assets/absolute.jpeg"; // ou ../assets/...

export default function Learn() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  const linkKiwify = "https://pay.kiwify.com.br/SEU_LINK_AQUI";
  const videoEmbedUrl = "https://www.youtube.com/embed/SEU_VIDEO_ID?autoplay=1&rel=0";

  useEffect(() => {
    if (!isVideoOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsVideoOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isVideoOpen]);

  return (
    <section className="learn" id="modulos" aria-labelledby="learn-heading">
      <div className="learn-container">
        {/* Lado Esquerdo: Texto e Lista */}
        <div className="learn-text fade-in-up">
          <div className="section-eyebrow">
            <span className="badge-dot" aria-hidden="true"></span>
            Conteúdo do Curso
          </div>

          <h2 id="learn-heading">
            Domine a imagem cinematográfica em <br />
            <span className="text-gradient">alta performance.</span>
          </h2>

          <p className="learn-description">
            O método prático definitivo da ABSOLUTE MOBILE. Você vai aprender a captar,
            iluminar e editar vídeos cinematográficos direto no celular.
          </p>

          {/* Lista de Habilidades */}
          <ul className="skill-list">
            <li>
              <CheckCircle2 className="check-icon" size={22} aria-hidden="true" />
              <span>
                <strong>Captação Manual:</strong> FPS, obturador, ISO, foco, exposição e balanço de branco.
              </span>
            </li>
            <li>
              <CheckCircle2 className="check-icon" size={22} aria-hidden="true" />
              <span>
                <strong>Luz e Enquadramento:</strong> Recortes, contraste, composição e atmosfera de cinema.
              </span>
            </li>
            <li>
              <CheckCircle2 className="check-icon" size={22} aria-hidden="true" />
              <span>
                <strong>Edição e Som:</strong> Ritmo, cortes invisíveis, transições, SFX e trilhas no celular.
              </span>
            </li>
            <li>
              <CheckCircle2 className="check-icon" size={22} aria-hidden="true" />
              <span>
                <strong>Cor e Entrega:</strong> LUTs, skin tones e exportação nítida para redes e clientes.
              </span>
            </li>
          </ul>

          <a
            href={linkKiwify}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary learn-cta"
          >
            Garanta já o seu acesso
          </a>
        </div>

        {/* Lado Direito: Card de Vídeo */}
        <div className="learn-video fade-in-up" style={{ animationDelay: "0.2s" }}>
          <div className="video-card-wrapper">
            {/* Brilho azul atrás do card */}
            <div className="video-glow" aria-hidden="true"></div>

            <div className="video-card">
              <img
                src={fotoApresentacao}
                alt="Bastidores e produção audiovisual mobile da formação ABSOLUTE MOBILE"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Vídeo de Apresentação */}
      {isVideoOpen && (
        <div
          className="video-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Vídeo de apresentação ABSOLUTE MOBILE"
          onClick={() => setIsVideoOpen(false)}
        >
          <div
            className="video-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="video-modal-close"
              onClick={() => setIsVideoOpen(false)}
              aria-label="Fechar vídeo de apresentação"
            >
              <X size={22} aria-hidden="true" />
            </button>

            <div className="video-iframe-wrapper">
              <iframe
                src={videoEmbedUrl}
                title="Apresentação do Método ABSOLUTE MOBILE"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}