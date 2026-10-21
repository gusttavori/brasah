import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, User, ShieldCheck } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  
  const [tipoLogin, setTipoLogin] = useState("aluno"); // Pode ser "aluno" ou "admin"
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);
    
    const result = await login(email, senha); 
    setIsLoading(false);

    if (result.success) {
      // Pega a role do banco e garante que fique toda em MAIÚSCULAS para a verificação não falhar
      const userRole = result.user?.role?.toUpperCase(); 

      if (tipoLogin === "admin") {
        if (userRole === "ADMIN") {
          navigate("/admin/dashboard");
        } else {
          setErrorMessage("Esta conta não possui privilégios de administrador.");
          logout(); 
        }
      } else {
        // Aba de Aluno
        if (userRole === "ADMIN") {
          navigate("/admin/dashboard");
        } else {
          navigate("/dashboard");
        }
      }
    } else {
      setErrorMessage(result.error);
    }
  };

  return (
    <div className="login-container futuristic-bg">
      <button className="btn-back" onClick={() => navigate("/")}>
        <ArrowLeft size={20} />
        Voltar
      </button>

      <div className="login-card fade-in-up">
        <header className="login-header">
          <div className="logo-text" style={{ fontSize: '24px', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '16px', color: '#ffffff' }}>
            BRASAH
          </div>
          <h1>
            Acesse sua <span className="text-gradient">Conta.</span>
          </h1>
          <p>Escolha seu perfil e insira suas credenciais.</p>
        </header>

        {/* SELETOR DE TIPO DE LOGIN */}
        <div className="login-type-selector">
          <button 
            className={`type-btn ${tipoLogin === "aluno" ? "active-aluno" : ""}`}
            onClick={() => { setTipoLogin("aluno"); setErrorMessage(""); }}
          >
            <User size={16} />
            Sou Aluno
          </button>
          <button 
            className={`type-btn ${tipoLogin === "admin" ? "active-admin" : ""}`}
            onClick={() => { setTipoLogin("admin"); setErrorMessage(""); }}
          >
            <ShieldCheck size={16} />
            Administrador
          </button>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          
          {/* Caixa de Erro Visível */}
          {errorMessage && (
            <div className="error-message-box">
              {errorMessage}
            </div>
          )}

          <div className="input-group">
            <label>E-mail</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={18} />
              <input 
                type="email" 
                placeholder="seu@email.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <div className="label-row">
              <label>Senha</label>
              <Link to="/recuperar-senha" className="forgot-link">Esqueceu a senha?</Link>
            </div>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Sua senha secreta" 
                required 
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
              <button 
                type="button" 
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className={`btn-primary btn-log ${tipoLogin === "admin" ? "btn-admin-log" : ""}`} 
            disabled={isLoading}
          >
            {isLoading 
              ? "Autenticando..." 
              : tipoLogin === "admin" 
                ? "Entrar no Painel Admin" 
                : "Acessar Plataforma"}
          </button>
        </form>

        <footer className="login-footer">
          <p>Ainda não faz parte? <Link to="/">Adquira o acesso agora.</Link></p>
        </footer>
      </div>
    </div>
  );
}