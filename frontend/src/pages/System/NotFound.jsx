import React from "react";
import { useNavigate } from "react-router-dom";
import { Film, Home } from "lucide-react";
import "./NotFound.css";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="notfound-container futuristic-bg dark-mode">
      <div className="notfound-content fade-in-up">
        <div className="error-code">
          <span>4</span>
          <div className="film-icon-wrapper">
            <Film size={80} className="floating-icon" />
          </div>
          <span>4</span>
        </div>
        
        <h1>Cena não encontrada!</h1>
        <p>A página que você está procurando saiu do roteiro ou nunca existiu.</p>

        <button className="btn-primary btn-home" onClick={() => navigate("/")}>
          <Home size={18} />
          Voltar ao Início
        </button>
      </div>
    </div>
  );
}