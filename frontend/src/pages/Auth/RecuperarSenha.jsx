import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { authService } from "../../services/authService";
import toast from "react-hot-toast";
import "./RecuperarSenha.css";
import logoFallback from "../../assets/absolutemobile.png";

export default function RecuperarSenha() {
  const { logoUrl } = useAuth();
  const [enviado, setEnviado] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [logoErro, setLogoErro] = useState(false);

  useEffect(() => {
    setLogoErro(false);
  }, [logoUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");

    const emailTrimmed = email.trim();
    if (!emailTrimmed || !emailTrimmed.includes("@")) {
      const msg = "Por favor, informe um endereço de e-mail válido.";
      setErro(msg);
      return toast.error(msg);
    }

    setLoading(true);
    try {
      await authService.forgotPassword(emailTrimmed);
      setEnviado(true);
      toast.success("Solicitação enviada! Verifique seu e-mail.");
    } catch (err) {
      console.error("Erro na recuperação de senha:", err);
      // Se for falha de rede ou erro interno do servidor, avisa o usuário;
      // caso contrário (ex: e-mail não encontrado), mantém resposta genérica anti-enumeração.
      if (!err.response || err.response.status >= 500) {
        const msg = "Não foi possível conectar ao servidor. Tente novamente em instantes.";
        setErro(msg);
        toast.error(msg);
      } else {
        setEnviado(true);
        toast.success("Se cadastrado, as instruções foram enviadas.");
      }
    } finally {
      setLoading(false);
    }
  };

  const currentLogo = logoUrl && !logoErro ? logoUrl : logoFallback;

  return (
    <div className="auth-container futuristic-bg">
      <main id="main-content" className="auth-card glass-card fade-in-up">
        <div className="auth-header">
          <img
            src={currentLogo}
            alt="ABSOLUTE MOBILE"
            className="auth-logo-img"
            onError={() => setLogoErro(true)}
            decoding="async"
            style={{
              height: "42px",
              width: "auto",
              maxWidth: "220px",
              objectFit: "contain",
              display: "block",
              margin: "0 auto",
            }}
          />
        </div>

        {!enviado ? (
          <div className="auth-content">
            <h1>Esqueceu a senha?</h1>
            <p className="auth-subtitle">
              Não se preocupe! Digite seu e-mail cadastrado abaixo para receber o link seguro de recuperação.
            </p>

            {erro && (
              <div
                style={{
                  background: "rgba(239, 68, 68, 0.12)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  color: "#f87171",
                  padding: "12px 16px",
                  borderRadius: "10px",
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "16px",
                  textAlign: "left",
                }}
                role="alert"
                aria-live="assertive"
              >
                <AlertCircle size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
                <span>{erro}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="input-group">
                <label htmlFor="recuperar-email">E-mail de acesso *</label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" aria-hidden="true" />
                  <input
                    id="recuperar-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="seu@absolutemobile.com.br"
                    required
                    aria-invalid={!!erro}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary btn-auth" disabled={loading}>
                {loading ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                    <Loader2
                      size={18}
                      className="spinner-icon"
                      style={{ color: "#ffffff" }}
                      aria-hidden="true"
                    />
                    <span>Enviando link...</span>
                  </span>
                ) : (
                  "Enviar Link de Recuperação"
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="auth-content success-state" role="status" aria-live="polite">
            <CheckCircle
              size={60}
              className="success-icon"
              style={{ color: "#008BFF", margin: "0 auto 16px auto" }}
              aria-hidden="true"
            />
            <h1>E-mail enviado!</h1>
            <p className="auth-subtitle" style={{ lineHeight: "1.6" }}>
              Se o endereço <strong>{email}</strong> estiver cadastrado em nossa plataforma, enviamos um link de redefinição válido por <strong>1 hora</strong>.
              <br />
              <br />
              <span style={{ fontSize: "13px", opacity: 0.85 }}>
                Verifique também sua caixa de spam ou lixo eletrônico.
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                setEnviado(false);
                setEmail("");
                setErro("");
              }}
              className="btn-secondary-outline"
              style={{ marginTop: "16px" }}
            >
              Tentar outro e-mail
            </button>
          </div>
        )}

        <div className="auth-footer">
          <Link to="/login" className="btn-back-login">
            <ArrowLeft size={16} aria-hidden="true" />
            Voltar para o Login
          </Link>
        </div>
      </main>
    </div>
  );
}