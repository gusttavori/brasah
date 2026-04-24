import React, { useEffect, useRef } from "react";
import "./Modulos.css";

export default function Modulos() {
  const refCarrusel = useRef(null);

  const modulos = [
    "https://images.unsplash.com/photo-1518770660439-4636190af475",
    "https://images.unsplash.com/photo-1492724441997-5dc865305da7",
    "https://images.unsplash.com/photo-1601933471669-6c1b9c4a0f1b",
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
  ];

  const modulosInfinitos = [...modulos, ...modulos];

  useEffect(() => {
    const contenedor = refCarrusel.current;
    if (!contenedor) return;

    let scroll = 0;
    let frame;
    let hover = false;
    let lastTime = performance.now();

    const actualizarTarjetas = () => {
      const tarjetas = contenedor.querySelectorAll(".tarjeta");
      const rect = contenedor.getBoundingClientRect();
      const centro = rect.left + rect.width / 2;

      tarjetas.forEach((tarjeta) => {
        const r = tarjeta.getBoundingClientRect();
        const centroTarjeta = r.left + r.width / 2;

        const distancia = Math.abs(centro - centroTarjeta);
        const max = rect.width / 2;

        const ratio = Math.min(distancia / max, 1);
        const ease = Math.pow(ratio, 1.4);

        const escala = 1.25 - ease * 0.4;
        const opacidade = 1 - ease * 0.7;

        tarjeta.style.transform = `scale(${escala})`;
        tarjeta.style.opacity = opacidade;
      });
    };

    const animar = (time) => {
      const delta = time - lastTime;
      lastTime = time;

      const velocidade = delta * 0.04;

      if (!hover) {
        scroll += velocidade;
        contenedor.scrollLeft += velocidade;

        if (scroll >= contenedor.scrollWidth / 2) {
          contenedor.scrollLeft -= contenedor.scrollWidth / 2;
          scroll -= contenedor.scrollWidth / 2;
        }
      }

      actualizarTarjetas();
      frame = requestAnimationFrame(animar);
    };

    contenedor.addEventListener("mouseenter", () => (hover = true));
    contenedor.addEventListener("mouseleave", () => (hover = false));

    frame = requestAnimationFrame(animar);

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className="modulos">
      <h2>Módulos</h2>

      <div className="carrusel" ref={refCarrusel}>
        {modulosInfinitos.map((img, index) => (
          <div className="tarjeta" key={index}>
            <img src={img} alt="módulo" />

            <div className="overlay">
              <span>MÓDULO {index % modulos.length + 1}</span>
              <p>Fundamentos da edição</p>
            </div>
          </div>
        ))}
      </div>

      <div className="texto-modulos">
        <h3>
          Prepare-se para dominar a edição de vídeo do zero ao profissional
        </h3>
        <p>
          Cada módulo foi criado para te ensinar passo a passo as técnicas usadas
          por criadores e editores profissionais.
        </p>

        <button className="boton-gradiente">
          Garanta já o seu acesso
        </button>
      </div>
    </section>
  );
}