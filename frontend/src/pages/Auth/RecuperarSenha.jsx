import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { authService } from "../../services/authService";
import toast from "react-hot-toast";
import "./RecuperarSenha.css";

export default function RecuperarSenha() {
  const navigate = useNavigate();
  const [enviado, setEnviado] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");

    const emailTrimmed = email.trim();
    if (!emailTrimmed || !emailTrimmed.includes("@")) {
      setErro("Por favor, informe um endereço de e-mail válido.");
      return;
    }

    setLoading(true);
    try {
      await authService.forgotPassword(emailTrimmed);
      setEnviado(true);
      toast.success("Solicitação enviada! Verifique sua caixa de entrada.");
    } catch (err) {
      console.error("Erro na recuperação de senha:", err);
      // Mantém mensagem genérica por segurança anti-enumeração
      setEnviado(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container futuristic-bg dark-mode">
      <main className="auth-card glass-card fade-in-up">
        
        <div className="auth-header">
          <div className="logo-text" style={{ fontSize: '26px', fontWeight: '900', letterSpacing: '2px', color: '#ffffff' }}>
            BRASAH
          </div>
        </div>

        {!enviado ? (
          <div className="auth-content">
            <h1>Esqueceu a senha?</h1>
            <p className="auth-subtitle">
              Não se preocupe! Digite seu e-mail cadastrado abaixo para receber o link seguro de recuperação.
            </p>

            {erro && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px'
              }}>
                <AlertCircle size={16} />
                <span>{erro}</span>
              </div>
            )}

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
                    disabled={loading}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary btn-auth" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={18} className="spinner-icon" style={{ animation: 'spin 1s linear infinite' }} />
                    <span>Enviando link...</span>
                  </>
                ) : (
                  "Enviar Link de Recuperação"
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="auth-content success-state">
            <CheckCircle size={60} className="success-icon" style={{ color: '#c084fc', margin: '0 auto 16px auto' }} />
            <h1>E-mail enviado!</h1>
            <p className="auth-subtitle" style={{ lineHeight: '1.6' }}>
              Se o endereço <strong>{email}</strong> estiver cadastrado em nossa plataforma, enviamos um link de redefinição válido por <strong>30 minutos</strong>.
              <br /><br />
              <span style={{ fontSize: '13px', opacity: 0.8 }}>
                Verifique também sua caixa de spam ou lixo eletrônico.
              </span>
            </p>
            <button 
              onClick={() => { setEnviado(false); setEmail(""); }} 
              className="btn-secondary-outline"
              style={{ marginTop: '16px' }}
            >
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