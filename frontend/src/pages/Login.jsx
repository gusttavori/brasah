import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import "./Login.css";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    // Aqui entrará a lógica de autenticação com o teu backend
    console.log("A tentar login...");
  };

  return (
    <div className="login-container futuristic-bg">
      {/* Botão para voltar atrás */}
      <button className="btn-back" onClick={() => navigate("/")}>
        <ArrowLeft size={20} />
        Voltar
      </button>

      <div className="login-card fade-in-up">
        <header className="login-header">
          <div className="login-badge">Acesso Aluno</div>
          <h1>
            Acesse seu <span className="text-gradient">Curso.</span>
          </h1>
          <p>Insira as suas credenciais para continuar a sua jornada.</p>
        </header>

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label>E-mail</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={18} />
              <input type="email" placeholder="seu@email.com" required />
            </div>
          </div>

          <div className="input-group">
            <div className="label-row">
              <label>Senha</label>
              <a href="#" className="forgot-link">Esqueceu a senha?</a>
            </div>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Sua senha secreta" 
                required 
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

          <button type="submit" className="btn-primary btn-log">
            Entrar na Plataforma
          </button>
        </form>

        <footer className="login-footer">
          <p>Não é aluno? <Link to="/">Adquirir o curso agora.</Link></p>
        </footer>
      </div>
    </div>
  );
}