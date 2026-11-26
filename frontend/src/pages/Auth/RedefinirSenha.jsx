import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Lock, Eye, EyeOff, ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { authService } from "../../services/authService";
import toast from "react-hot-toast";
import "./RecuperarSenha.css";
import logoFallback from "../../assets/absolutemobile.png";

export default function RedefinirSenha() {
  const { token: routeToken } = useParams();
  const [searchParams] = useSearchParams();
  const queryToken = searchParams.get("token");
  const token = routeToken || queryToken;

  const navigate = useNavigate();
  const { logoUrl } = useAuth();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [logoErro, setLogoErro] = useState(false);

  useEffect(() => {
    setLogoErro(false);
  }, [logoUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");

    if (!token) {
      const msg = "Token de redefinição ausente ou inválido. Solicite um novo link.";
      setErro(msg);
      return toast.error(msg);
    }

    if (password.length < 6) {
      const msg = "A nova senha deve ter no mínimo 6 caracteres.";
      setErro(msg);
      return toast.error(msg);
    }

    if (password !== confirmPassword) {
      const msg = "As senhas digitadas não coincidem.";
      setErro(msg);
      return toast.error(msg);
    }

    setLoading(true);
    try {
      const response = await authService.resetPassword({ token, password });
      setSucesso(true);
      toast.success(response.message || "Senha redefinida com sucesso!");
    } catch (err) {
      console.error("Erro ao redefinir senha:", err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Falha ao redefinir senha. O link pode ter expirado.";
      setErro(msg);
      toast.error(msg);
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

        {!sucesso ? (
          <div className="auth-content">
            <h1>Criar nova senha</h1>
            <p className="auth-subtitle">
              Digite e confirme sua nova senha para recuperar o acesso à plataforma.
            </p>

            {!token && (
              <div
                style={{
                  background: "rgba(239, 68, 68, 0.12)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  color: "#f87171",
                  padding: "12px 16px",
                  borderRadius: "10px",
                  fontSize: "14px",
                  marginBottom: "16px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  textAlign: "left",
                  lineHeight: "1.45",
                }}
                role="alert"
              >
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} aria-hidden="true" />
                <div>
                  <span>Link inválido ou expirado: nenhum código de redefinição foi encontrado. </span>
                  <Link
                    to="/recuperar-senha"
                    style={{ color: "#4DAEFF", fontWeight: 600, textDecoration: "underline" }}
                  >
                    Solicitar novo link
                  </Link>
                </div>
              </div>
            )}

            {erro && (
              <div
                style={{
                  background: "rgba(239, 68, 68, 0.12)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  color: "#f87171",
                  padding: "12px 16px",
                  borderRadius: "10px",
                  fontSize: "14px",
                  marginBottom: "16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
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
                <label htmlFor="nova-senha">Nova Senha *</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" aria-hidden="true" />
                  <input
                    id="nova-senha"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Mínimo 6 caracteres"
                    required
                    aria-invalid={!!erro}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading || !token}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar senha" : "Exibir senha"}
                    aria-pressed={showPassword}
                    disabled={loading || !token}
                  >
                    {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="confirma-senha">Confirmar Nova Senha *</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" aria-hidden="true" />
                  <input
                    id="confirma-senha"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repita a nova senha"
                    required
                    aria-invalid={!!erro}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading || !token}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary btn-auth"
                disabled={loading || !token}
              >
                {loading ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                    <Loader2
                      size={18}
                      className="spinner-icon"
                      style={{ color: "#ffffff" }}
                      aria-hidden="true"
                    />
                    <span>Atualizando senha...</span>
                  </span>
                ) : (
                  "Salvar Nova Senha"
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="auth-content success-state" role="status" aria-live="polite">
            <CheckCircle2
              size={60}
              className="success-icon"
              style={{ color: "#008BFF", margin: "0 auto 16px auto" }}
              aria-hidden="true"
            />
            <h1>Senha alterada!</h1>
            <p className="auth-subtitle" style={{ lineHeight: "1.6" }}>
              Sua senha foi redefinida com sucesso. Você já pode fazer login na{" "}
              <strong>ABSOLUTE MOBILE</strong> com suas novas credenciais.
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="btn-primary"
              style={{ marginTop: "20px", width: "100%" }}
            >
              Ir para o Login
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