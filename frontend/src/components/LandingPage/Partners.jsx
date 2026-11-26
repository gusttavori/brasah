import React from "react";
import "./Partners.css";

export default function Partners() {
  const basePartners = [
    "BRASAH",
    "ABSOLUTE MOBILE"
  ];

  // Multiplica o array base para garantir preenchimento contínuo mesmo em telas 4K
  const partners = [
    ...basePartners,
    ...basePartners,
    ...basePartners,
    ...basePartners,
  ];

  return (
    <section
      className="partners-container"
      aria-label="Ecossistema e parceiros da formação"
    >
      {/* Lista única e limpa para leitores de tela */}
      <ul className="sr-only">
        {basePartners.map((partner) => (
          <li key={partner}>{partner}</li>
        ))}
      </ul>

      {/* Trilho visual animado */}
      <div className="partners-track" aria-hidden="true">
        {/* PRIMEIRA LISTA */}
        <div className="partners-list">
          {partners.map((item, index) => (
            <React.Fragment key={`list1-${index}`}>
              <span className="partner-item">{item}</span>
              <span className="dot">•</span>
            </React.Fragment>
          ))}
        </div>

        {/* SEGUNDA LISTA (Clone exato para loop contínuo) */}
        <div className="partners-list">
          {partners.map((item, index) => (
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