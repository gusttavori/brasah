import React from "react";
import "./Partners.css";

export default function Partners() {
  const basePartners = [
    "FLXCHE",
    "NEXUS",
    "CYBER",
    "QUANTUM",
    "VERTEX",
    "AURA",
  ];

  // Multiplicamos o array base várias vezes para garantir que o 
  // carrossel nunca fique vazio na direita, mesmo em telas 4K.
  const partners = [...basePartners, ...basePartners, ...basePartners, ...basePartners];

  return (
    <div className="partners-container">
      <div className="partners-track">
        
        {/* PRIMEIRA LISTA */}
        <div className="partners-list">
          {partners.map((item, index) => (
            <React.Fragment key={`list1-${index}`}>
              <span className="partner-item">{item}</span>
              <span className="dot">•</span>
            </React.Fragment>
          ))}
        </div>

        {/* SEGUNDA LISTA (Clone exato para o loop invisível) */}
        <div className="partners-list" aria-hidden="true">
          {partners.map((item, index) => (
            <React.Fragment key={`list2-${index}`}>
              <span className="partner-item">{item}</span>
              <span className="dot">•</span>
            </React.Fragment>
          ))}
        </div>

      </div>
    </div>
  );
}