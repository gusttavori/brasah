import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import "./RecuperarSenha.css";

export default function RecuperarSenha() {
  const navigate = useNavigate();
  const [enviado, setEnviado] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) setEnviado(true);
  };

  return (
    <div className="auth-container futuristic-bg dark-mode">
      <main className="auth-card glass-card fade-in-up">
        
        <div className="auth-header">
          <div className="logo-text">
            BSH <span className="logo-highlight">FILMES</span>
          </div>
        </div>

        {!enviado ? (
          <div className="auth-content">
            <h1>Esqueceu a senha?</h1>
            <p className="auth-subtitle">Não se preocupe! Digite seu e-mail abaixo para receber as instruções de recuperação.</p>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="input-group">
                <label>E-mail de acesso</label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input 
                    type="email" 
                    placeholder="seu@email.com" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary btn-auth">
                Enviar Link de Recuperação
              </button>
            </form>
          </div>
        ) : (
          <div className="auth-content success-state">
            <CheckCircle size={60} className="success-icon" />
            <h1>E-mail enviado!</h1>
            <p className="auth-subtitle">
              Enviamos um link de recuperação para <strong>{email}</strong>. 
              Verifique sua caixa de entrada e a pasta de spam.
            </p>
            <button onClick={() => setEnviado(false)} className="btn-secondary-outline">
              Tentar outro e-mail
            </button>
          </div>
        )}

        <div className="auth-footer">
          <Link to="/login" className="btn-back-login">
            <ArrowLeft size={16} />
            Voltar para o Login
          </Link>
        </div>

      </main>
    </div>
  );
}