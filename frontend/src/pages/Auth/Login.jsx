import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, User, ShieldCheck, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";
import "./Login.css";
import logoFallback from "../../assets/absolutemobile.png";

export default function Login() {
  const navigate = useNavigate();
  const { login, logout, usuario, loading, logoUrl } = useAuth();

  const [tipoLogin, setTipoLogin] = useState("aluno"); // "aluno" ou "admin"
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [logoErro, setLogoErro] = useState(false);

  useEffect(() => {
    setLogoErro(false);
  }, [logoUrl]);

  // Redireciona automaticamente caso o usuário já esteja autenticado
  useEffect(() => {
    if (!loading && usuario) {
      const role = usuario.role?.toUpperCase();
      navigate(role === "ADMIN" ? "/admin/dashboard" : "/dashboard", { replace: true });
    }
  }, [usuario, loading, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const emailTrim = email.trim();
    if (!emailTrim || !emailTrim.includes("@")) {
      const err = "Por favor, informe um endereço de e-mail válido.";
      setErrorMessage(err);
      return toast.error(err);
    }

    if (!senha) {
      const err = "Por favor, digite sua senha de acesso.";
      setErrorMessage(err);
      return toast.error(err);
    }

    setIsLoading(true);

    const result = await login(emailTrim, senha);
    setIsLoading(false);

    if (result.success) {
      const userRole = result.user?.role?.toUpperCase();

      if (tipoLogin === "admin") {
        if (userRole === "ADMIN") {
          toast.success(`Bem-vindo, ${result.user.nome || "Administrador"}!`);
          navigate("/admin/dashboard");
        } else {
          const msg = "Esta conta não possui privilégios de administrador.";
          setErrorMessage(msg);
          toast.error(msg);
          logout();
        }
      } else {
        toast.success(`Bem-vindo de volta, ${result.user.nome || "Aluno"}!`);
        if (userRole === "ADMIN") {
          navigate("/admin/dashboard");
        } else {
          navigate("/dashboard");
        }
      }
    } else {
      setErrorMessage(result.error);
      toast.error(result.error);
    }
  };

  const currentLogo = logoUrl && !logoErro ? logoUrl : logoFallback;

  return (
    <div className="login-container futuristic-bg">
      <button
        type="button"
        className="btn-back"
        onClick={() => navigate("/")}
        aria-label="Voltar para a página inicial"
      >
        <ArrowLeft size={20} aria-hidden="true" />
        Voltar
      </button>

      <div className="login-card fade-in-up">
        <header className="login-header">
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
          <h1>
            Acesse sua <span className="text-gradient">Conta.</span>
          </h1>
          <p>Escolha seu perfil e insira suas credenciais.</p>
        </header>

        {/* SELETOR DE TIPO DE LOGIN */}
        <div className="login-type-selector" role="group" aria-label="Tipo de acesso">
          <button
            type="button"
            className={`type-btn ${tipoLogin === "aluno" ? "active-aluno" : ""}`}
            onClick={() => {
              setTipoLogin("aluno");
              setErrorMessage("");
            }}
            aria-pressed={tipoLogin === "aluno"}
          >
            <User size={16} aria-hidden="true" />
            Sou Aluno
          </button>
          <button
            type="button"
            className={`type-btn ${tipoLogin === "admin" ? "active-admin" : ""}`}
            onClick={() => {
              setTipoLogin("admin");
              setErrorMessage("");
            }}
            aria-pressed={tipoLogin === "admin"}
          >
            <ShieldCheck size={16} aria-hidden="true" />
            Administrador
          </button>
        </div>

        <form onSubmit={handleLogin} className="login-form" noValidate>
          {/* Caixa de Erro Visível */}
          {errorMessage && (
            <div className="error-message-box" role="alert" aria-live="assertive">
              {errorMessage}
            </div>
          )}

          <div className="input-group">
            <label htmlFor="login-email">E-mail *</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={18} aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="seu@absolutemobile.com.br"
                required
                aria-invalid={!!errorMessage}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="input-group">
            <div className="label-row">
              <label htmlFor="login-password">Senha *</label>
              <Link to="/recuperar-senha" className="forgot-link">
                Esqueceu a senha?
              </Link>
            </div>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Sua senha secreta"
                required
                aria-invalid={!!errorMessage}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar senha" : "Exibir senha"}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className={`btn-primary btn-log ${tipoLogin === "admin" ? "btn-admin-log" : ""}`}
            disabled={isLoading}
          >
            {isLoading ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                <Loader2
                  size={18}
                  className="spinner-icon"
                  style={{ color: "#ffffff" }}
                  aria-hidden="true"
                />
                Autenticando...
              </span>
            ) : tipoLogin === "admin" ? (
              "Entrar no Painel Admin"
            ) : (
              "Acessar Plataforma"
            )}
          </button>
        </form>

        <footer className="login-footer">
          <p>
            Ainda não faz parte? <Link to="/">Adquira o acesso agora.</Link>
          </p>
        </footer>
      </div>
    </div>
  );
}