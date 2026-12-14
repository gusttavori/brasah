import React from "react";
import "./Problems.css";
import { Layers, Cpu, Clock, AlertTriangle } from "lucide-react";

export default function Problems() {
  return (
    <section className="problems" aria-labelledby="problems-heading">
      <div className="problems-header fade-in-up">
        {/* Badge superior (Eyebrow) */}
        <div className="section-eyebrow">
          <AlertTriangle size={16} aria-hidden="true" />
          O grande obstáculo
        </div>

        <h2 id="problems-heading">
          Por que 90% das pessoas <span className="text-gradient">desistem</span>
          <br /> de gravar vídeos profissionais no celular?
        </h2>

        <p className="problems-subtitle">
          A barreira de entrada parece enorme, mas o problema não é o seu
          aparelho. O problema é tentar copiar estruturas pesadas e lentas.
        </p>
      </div>

      <div className="cards">
        <article className="card">
          <div className="icon-wrapper">
            <Layers className="icon" size={26} aria-hidden="true" />
          </div>
          <h3>Captação Sem Direção</h3>
          <p>
            Modo automático, enquadramento perdido e gravações no escuro do
            evento travam seus vídeos antes mesmo de chamarem atenção.
          </p>
        </article>

        <article className="card">
          <div className="icon-wrapper">
            <Cpu className="icon" size={26} aria-hidden="true" />
          </div>
          <h3>Edição Sem Energia</h3>
          <p>
            Falta de ritmo. Seus vídeos perdem retenção por causa de cortes
            lentos, cor apagada e ausência de impacto nos primeiros segundos.
          </p>
        </article>

        <article className="card">
          <div className="icon-wrapper">
            <Clock className="icon" size={26} aria-hidden="true" />
          </div>
          <h3>Entrega Atrasada</h3>
          <p>
            Você passa horas editando um único vídeo enquanto quem domina o
            fluxo mobile entrega reels e stories no calor do evento.
          </p>
        </article>
      </div>
    </section>
  );
}