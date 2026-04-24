import React, { useState, useEffect, useCallback } from 'react';
import './carrossel.css';

const modulosData = [
  { id: 1, numero: "1", titulo: "Fundamentos Sólidos", descricao: "A base técnica da edição profissional.", imagemUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600" },
  { id: 2, numero: "2", titulo: "Ritmo e Cortes", descricao: "Como prender a atenção da audiência.", imagemUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600" },
  { id: 3, numero: "3", titulo: "Color Grading", descricao: "Pinte seus vídeos com estética de cinema.", imagemUrl: "https://images.unsplash.com/photo-1493238792000-811347007739?q=80&w=600" },
  { id: 4, numero: "4", titulo: "Sound Design", descricao: "O segredo para vídeos de alto impacto.", imagemUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=600" }
];

const CarrosselModulosHolo = () => {
  const [itens, setItens] = useState(modulosData);
  const [estaPausado, setEstaPausado] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);

  // Mudei o link aqui para podermos reaproveitar a chamada de compra
  const linkKiwify = "https://pay.kiwify.com.br/SEU_LINK_AQUI";

  const rotacionarDireita = useCallback(() => {
    if (bloqueado) return;
    setBloqueado(true);
    setItens((prev) => {
      const novoArr = [...prev];
      const primeiro = novoArr.shift();
      novoArr.push(primeiro);
      return novoArr;
    });
    setTimeout(() => setBloqueado(false), 600);
  }, [bloqueado]);

  const rotacionarEsquerda = () => {
    if (bloqueado) return;
    setBloqueado(true);
    setItens((prev) => {
      const novoArr = [...prev];
      const ultimo = novoArr.pop();
      novoArr.unshift(ultimo);
      return novoArr;
    });
    setTimeout(() => setBloqueado(false), 600);
  };

  useEffect(() => {
    let intervalo;
    if (!estaPausado) {
      intervalo = setInterval(rotacionarDireita, 4000); // Aumentei pra 4s pra dar mais tempo de leitura
    }
    return () => clearInterval(intervalo);
  }, [estaPausado, rotacionarDireita]);

  return (
    <section className="holo-container" id="modulos">
      <div className="holo-content-wrapper">
        
        {/* Header da Seção Padronizado */}
        <div className="section-header fade-in-up">
          <div className="section-eyebrow">
            <span className="badge-dot"></span>
            A Trilha
          </div>
          <h2 className="holo-main-title">
            Os Módulos de <span className="text-gradient">Conhecimento</span>
          </h2>
        </div>
        
        {/* Palco 3D do Carrossel */}
        <div 
          className="holo-stage"
          onMouseEnter={() => setEstaPausado(true)}
          onMouseLeave={() => setEstaPausado(false)}
        >
          <div className="holo-card-stack">
            {itens.map((item, index) => {
              let classePosicao = "holo-item-hidden";
              if (index === 0) classePosicao = "holo-item-back holo-left";
              if (index === 1) classePosicao = "holo-item-front";
              if (index === 2) classePosicao = "holo-item-back holo-right";

              return (
                <div key={item.id} className={`holo-item ${classePosicao}`}>
                  <div className="holo-card">
                    <img src={item.imagemUrl} alt={item.titulo} className="holo-card-bg" />
                    
                    {classePosicao === 'holo-item-front' && (
                      <div className="holo-data-overlay">
                        <div className="holo-grid-pattern"></div>
                        <div className="holo-scanline"></div>
                      </div>
                    )}

                    <div className="holo-card-content">
                      <div className="holo-modulo-id">Módulo <span>{item.numero}</span></div>
                      <h3 className="holo-modulo-title">{item.titulo}</h3>
                      <p className="holo-modulo-desc">{item.descricao}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button className="holo-nav-btn nav-left" onClick={rotacionarEsquerda}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button className="holo-nav-btn nav-right" onClick={rotacionarDireita}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>

        {/* Footer Text & CTA Padronizado */}
        <div className="holo-footer-text fade-in-up">
          <h2>Preparado para dominar a edição do absoluto zero?</h2>
          <p>
            O mercado precisa de profissionais, não de amadores. Garanta sua vaga 
            agora e comece a aplicar as técnicas hoje mesmo.
          </p>
          <button className="btn-primary btn-carrossel" onClick={() => window.open(linkKiwify, "_blank")}>
            <span className="icon-wrapper">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            Matricule-se Agora
          </button>
        </div>

      </div>
    </section>
  );
};

export default CarrosselModulosHolo;