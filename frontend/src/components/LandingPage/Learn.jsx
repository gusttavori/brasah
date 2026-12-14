import React, { useState, useEffect } from "react";
import "./Learn.css";
import { CheckCircle2, Play, X } from "lucide-react";
import fotoApresentacao from "../../assets/absolute.jpeg";

export default function Learn() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  const linkKiwify = "https://pay.kiwify.com.br/SEU_LINK_AQUI";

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
            Domine o audiovisual mobile em <br />
            <span className="text-gradient">alta performance.</span>
          </h2>

          <p className="learn-description">
            O método prático definitivo da ABSOLUTE MOBILE. Você vai aprender a
            gravar e editar vídeos energéticos, rápidos e prontos para viralizar
            usando o celular.
          </p>

          {/* Lista de Habilidades / 4 Pilares */}
          <ul className="skill-list">
            <li>
              <CheckCircle2
                className="check-icon"
                size={22}
                aria-hidden="true"
              />
              <span>
                <strong>Aftermovies de Shows e Festivais:</strong> Palco,
                multidão, pirotecnia, drone e cortes no ritmo da música.
              </span>
            </li>
            <li>
              <CheckCircle2
                className="check-icon"
                size={22}
                aria-hidden="true"
              />
              <span>
                <strong>Cobertura em Tempo Real (Storymaker):</strong> Stories
                durante o evento e reels com os melhores momentos logo após a
                festa.
              </span>
            </li>
            <li>
              <CheckCircle2
                className="check-icon"
                size={22}
                aria-hidden="true"
              />
              <span>
                <strong>Mundo Agro e Vaquejada:</strong> Coberturas de vários
                dias na arena e no campo, com bastidores reais e tomadas aéreas.
              </span>
            </li>
            <li>
              <CheckCircle2
                className="check-icon"
                size={22}
                aria-hidden="true"
              />
              <span>
                <strong>Vídeos Comerciais Locais:</strong> Apresentação de
                lojas e ofertas com texto grande na tela e chamada direta para
                venda.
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
        <div
          className="learn-video fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="video-card-wrapper">
            {/* Brilho azul atrás do card */}
            <div className="video-glow" aria-hidden="true"></div>

            <div className="video-card">
              <img
                src={fotoApresentacao}
                alt="Bastidores e produção mobile do método ABSOLUTE MOBILE"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}