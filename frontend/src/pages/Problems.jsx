import React from "react";
import "./Problems.css";
import { Film, Scissors, Clock, AlertTriangle } from "lucide-react";

export default function Problems() {
  return (
    <section className="problems">
      <div className="problems-header fade-in-up">
        {/* Badge superior (Eyebrow) */}
        <div className="section-eyebrow">
          <AlertTriangle size={16} />
          O grande obstáculo
        </div>
        
        <h2>
          Por que 90% das pessoas <span className="text-gradient">desistem</span>
          <br /> de aprender edição de vídeo?
        </h2>
        
        <p className="problems-subtitle">
          A barreira de entrada parece enorme, mas o problema não é você. 
          O problema é o método tradicional.
        </p>
      </div>

      <div className="cards">
        <div className="card">
          <div className="icon-wrapper">
            <Film className="icon" />
          </div>
          <h3>Software Complexo</h3>
          <p>A interface do Premiere, DaVinci ou After Effects parece um painel de avião e paralisa você no primeiro clique.</p>
        </div>

        <div className="card">
          <div className="icon-wrapper">
            <Scissors className="icon" />
          </div>
          <h3>Cortes Amadores</h3>
          <p>Falta de ritmo. Seus vídeos não retêm a atenção da audiência por falta de cortes dinâmicos e transições fluidas.</p>
        </div>

        <div className="card">
          <div className="icon-wrapper">
            <Clock className="icon" />
          </div>
          <h3>Perda de Tempo</h3>
          <p>Você passa horas a fio para editar um projeto simples que um profissional resolveria em apenas 20 minutos.</p>
        </div>
      </div>
    </section>
  );
}