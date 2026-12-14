import React from "react";
import "./Partners.css";

export default function Partners() {
  const baseHighlights = [
    "+800 VÍDEOS PRODUZIDOS",
    "PRÊMIO MELHORES DO ANO 2025",
    "AFTERMOVIES • SHOWS • MUNDO AGRO",
    "MÉTODO @BRASAH7",
  ];

  // Multiplica o array base para garantir preenchimento contínuo mesmo em telas 4K
  const highlights = [...baseHighlights, ...baseHighlights];

  return (
    <section
      className="partners-container"
      aria-label="Provas sociais e autoridade do método @brasah7"
    >
      {/* Lista única e limpa para leitores de tela */}
      <ul className="sr-only">
        {baseHighlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {/* Trilho visual animado */}
      <div className="partners-track" aria-hidden="true">
        {/* PRIMEIRA LISTA */}
        <div className="partners-list">
          {highlights.map((item, index) => (
            <React.Fragment key={`list1-${index}`}>
              <span className="partner-item">{item}</span>
              <span className="dot">•</span>
            </React.Fragment>
          ))}
        </div>

        {/* SEGUNDA LISTA (Clone exato para loop contínuo) */}
        <div className="partners-list">
          {highlights.map((item, index) => (
            <React.Fragment key={`list2-${index}`}>
              <span className="partner-item">{item}</span>
              <span className="dot">•</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}