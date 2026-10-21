import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, Eye, EyeOff, ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { authService } from "../../services/authService";
import toast from "react-hot-toast";
import "./RecuperarSenha.css";

export default function RedefinirSenha() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");

    if (!token) {
      setErro("Token de redefinição ausente ou inválido. Solicite um novo link.");
      return;
    }

    if (password.length < 6) {
      setErro("A nova senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setErro("As senhas digitadas não coincidem.");
      return;
    }

    setLoading(true);
    try {
      const response = await authService.resetPassword({ token, password });
      setSucesso(true);
      toast.success(response.message || "Senha redefinida com sucesso!");
    } catch (err) {
      console.error("Erro ao redefinir senha:", err);
      const msg = err.response?.data?.error || "Falha ao redefinir senha. O link pode ter expirado.";
      setErro(msg);
      toast.error(msg);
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

        {!sucesso ? (
          <div className="auth-content">
            <h1>Criar nova senha</h1>
            <p className="auth-subtitle">
              Digite e confirme sua nova senha para recuperar o acesso à plataforma.
            </p>

            {!token && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={18} />
                <span>Link inválido: nenhum código de redefinição foi fornecido.</span>
              </div>
            )}

            {erro && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={18} />
                <span>{erro}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Nova Senha</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Mínimo 6 caracteres" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading || !token}
                  />
                  <button 
                    type="button" 
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', paddingRight: '12px' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="input-group">
                <label>Confirmar Nova Senha</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Repita a nova senha" 
                    required 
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
                  <>
                    <Loader2 size={18} className="spinner-icon" style={{ animation: 'spin 1s linear infinite' }} />
                    <span>Atualizando senha...</span>
                  </>
                ) : (
                  "Salvar Nova Senha"
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="auth-content success-state">
            <CheckCircle2 size={60} className="success-icon" style={{ color: '#c084fc', margin: '0 auto 16px auto' }} />
            <h1>Senha alterada!</h1>
            <p className="auth-subtitle" style={{ lineHeight: '1.6' }}>
              Sua senha foi redefinida com sucesso. Você já pode fazer login na BRASAH com suas novas credenciais.
            </p>
            <button 
              onClick={() => navigate('/login')} 
              className="btn-primary"
              style={{ marginTop: '20px', width: '100%' }}
            >
              Ir para o Login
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
