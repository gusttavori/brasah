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
          <br /> de dominar o cinema no celular?
        </h2>

        <p className="problems-subtitle">
          A barreira de entrada parece enorme, mas o problema não é você.
          O problema é o método tradicional.
        </p>
      </div>

      <div className="cards">
        <article className="card">
          <div className="icon-wrapper">
            <Layers className="icon" size={26} aria-hidden="true" />
          </div>
          <h3>Imagem Sem Controle</h3>
          <p>
            Modo automático, foco perdido e ajustes no escuro
            travam seus primeiros vídeos antes mesmo de ficarem profissionais.
          </p>
        </article>

        <article className="card">
          <div className="icon-wrapper">
            <Cpu className="icon" size={26} aria-hidden="true" />
          </div>
          <h3>Luz e Cor Sem Vida</h3>
          <p>
            Falta de intenção. Seus vídeos perdem impacto por causa de
            luz chapada, contraste fraco e cores sem atmosfera de cinema.
          </p>
        </article>

        <article className="card">
          <div className="icon-wrapper">
            <Clock className="icon" size={26} aria-hidden="true" />
          </div>
          <h3>Perda de Tempo</h3>
          <p>
            Você passa horas regravando e reeditando o que um
            videomaker experiente resolve em minutos com o fluxo certo.
          </p>
        </article>
      </div>
    </section>
  );
}