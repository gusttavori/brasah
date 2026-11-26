import React from "react";
import { useNavigate } from "react-router-dom";
import { Smartphone, Home, ArrowLeft } from "lucide-react";
import "./NotFound.css";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="notfound-container futuristic-bg dark-mode"
      aria-labelledby="notfound-heading"
    >
      <div className="notfound-content fade-in-up">
        <div className="error-code" aria-label="Erro 404">
          <span>4</span>
          <div className="device-icon-wrapper" aria-hidden="true">
            <Smartphone size={72} className="floating-icon" />
          </div>
          <span>4</span>
        </div>

        <h1 id="notfound-heading">Tela não encontrada!</h1>
        <p>
          A rota que você tentou acessar não existe, foi movida ou está
          indisponível no momento.
        </p>

        <div className="notfound-actions">
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Voltar
          </button>

          <button
            type="button"
            className="btn-primary btn-home"
            onClick={() => navigate("/")}
          >
            <Home size={18} aria-hidden="true" />
            Ir para o Início
          </button>
        </div>
      </div>
    </main>
  );
}