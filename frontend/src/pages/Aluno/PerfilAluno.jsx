import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Lock, Camera, LogOut, Sun, Moon, ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext"; 
import { authService } from "../../services/authService"; 
import { uploadService } from "../../services/uploadService";
import toast from 'react-hot-toast'; 
import "./PerfilAluno.css";

export default function PerfilAluno() {
  const navigate = useNavigate();
  const { usuario, atualizarUsuario, temaEscuro, toggleTema, logout } = useAuth();
  
  const [abaAtiva, setAbaAtiva] = useState("perfil");
  const [loading, setLoading] = useState(false);
  const [uploadingFoto, setUploadingFoto] = useState(false);

  const [nome, setNome] = useState(usuario?.nome || "");
  const [senhaNova, setSenhaNova] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  
  // Estados para a Foto
  const [fotoUrl, setFotoUrl] = useState(usuario?.avatarUrl || "");
  const [fotoPreview, setFotoPreview] = useState(usuario?.avatarUrl || "");
  const fileInputRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleFotoChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { 
        return toast.error("A imagem deve ter no máximo 5MB.");
      }

      // Preview imediato
      const localUrl = URL.createObjectURL(file);
      setFotoPreview(localUrl);
      setUploadingFoto(true);

      try {
        // Envia para o backend real via uploadService
        const res = await uploadService.uploadFile(file);
        setFotoUrl(res.url);
        toast.success("Foto enviada com sucesso!");
      } catch (err) {
        console.warn("Upload de arquivo falhou, usando fallback Base64:", err);
        const reader = new FileReader();
        reader.onloadend = () => {
          setFotoUrl(reader.result);
        };
        reader.readAsDataURL(file);
      } finally {
        setUploadingFoto(false);
      }
    }
  };

  const handleSalvar = async (e) => {
    e.preventDefault();

    if (abaAtiva === "seguranca") {
      if (!senhaNova || senhaNova.length < 6) {
        return toast.error("A nova senha deve ter no mínimo 6 caracteres.");
      }
      if (senhaNova !== confirmarSenha) {
        return toast.error("As senhas não coincidem!");
      }
    }

    try {
      setLoading(true);
      
      const dadosParaAtualizar = { 
        nome,
        avatarUrl: fotoUrl || usuario?.avatarUrl
      };

      if (abaAtiva === "seguranca") {
        dadosParaAtualizar.password = senhaNova;
      }

      const resposta = await authService.updateProfile(dadosParaAtualizar);
      
      if (abaAtiva === "seguranca") {
        toast.success("Senha atualizada! Faça o login novamente.");
        setTimeout(() => logout(), 2000); 
      } else {
        if (resposta.user) {
          atualizarUsuario({ 
            nome: resposta.user.nome,
            avatarUrl: resposta.user.avatarUrl
          });
        }
        toast.success("Perfil salvo com sucesso!");
      }

    } catch (error) {
      console.error(error);
      toast.error("Erro ao salvar as informações.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`profile-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      <header className="navbar-student-dashboard">
        <div className="logo-text" style={{ fontSize: '22px', fontWeight: '900', letterSpacing: '1.5px', color: '#ffffff' }}>
          BRASAH
        </div>
        <nav className="navbar-student-links">
          <Link to="/dashboard" className="nav-student-link">Início</Link>
          <Link to="/dashboard" className="nav-student-link">Cursos</Link>
        </nav>
        <div className="navbar-student-profile">
          <button onClick={toggleTema} className="btn-theme-toggle">
            {temaEscuro ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <img 
            src={usuario?.avatarUrl || `https://ui-avatars.com/api/?name=${usuario?.nome || "Aluno"}&background=c952ff&color=fff`} 
            alt={usuario?.nome} 
            className="profile-avatar active" 
          />
          <div className="profile-info">
            <span className="profile-name">{usuario?.nome}</span>
            <button onClick={handleLogout} className="btn-icon" title="Sair"><LogOut size={16} /></button>
          </div>
        </div>
      </header>

      <main className="profile-main fade-in-up">
        <div className="profile-header-actions">
          <button className="btn-back-dashboard" onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={18} /> Voltar ao Dashboard
          </button>
          <h1 className="profile-title">Minha Conta</h1>
        </div>

        <div className="profile-grid">
          <aside className="profile-sidebar glass-card">
            <div className="profile-sidebar-header">
              <div className="avatar-wrapper">
                <img 
                  src={fotoPreview || `https://ui-avatars.com/api/?name=${usuario?.nome || "Aluno"}&background=c952ff&color=fff`} 
                  alt="Avatar" 
                  style={{ objectFit: 'cover' }}
                />
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  style={{ display: 'none' }} 
                  onChange={handleFotoChange}
                />
                <button 
                  className="btn-change-avatar" 
                  onClick={() => fileInputRef.current.click()}
                  type="button"
                >
                  <Camera size={16} />
                </button>
              </div>
              <h3>{usuario?.nome || "Aluno"}</h3>
              <p>Aluno Pro</p>
            </div>

            <nav className="profile-nav">
              <button className={`profile-nav-item ${abaAtiva === "perfil" ? "active" : ""}`} onClick={() => setAbaAtiva("perfil")}><User size={18} /> Meu Perfil</button>
              <button className={`profile-nav-item ${abaAtiva === "seguranca" ? "active" : ""}`} onClick={() => setAbaAtiva("seguranca")}><Lock size={18} /> Segurança</button>
            </nav>
          </aside>

          <section className="profile-content glass-card">
            {abaAtiva === "perfil" && (
              <div className="profile-tab-pane fade-in-up">
                <h2>Dados Pessoais</h2>
                <p className="tab-subtitle">Atualize suas informações básicas e sua foto de perfil.</p>
                <form className="profile-form" onSubmit={handleSalvar}>
                  <div className="input-group">
                    <label>Nome Completo</label>
                    <input type="text" value={nome} onChange={e => setNome(e.target.value)} required />
                  </div>
                  <div className="input-group">
                    <label>E-mail</label>
                    <input type="email" defaultValue={usuario?.email} disabled className="disabled-input" />
                  </div>
                  <button type="submit" className="btn-primary btn-save-profile" disabled={loading}>
                    {loading ? <Loader2 className="spinner-icon" size={18} /> : "Salvar Alterações"}
                  </button>
                </form>
              </div>
            )}

            {abaAtiva === "seguranca" && (
              <div className="profile-tab-pane fade-in-up">
                <h2>Segurança</h2>
                <p className="tab-subtitle">Altere sua senha de acesso.</p>
                <form className="profile-form" onSubmit={handleSalvar}>
                  <div className="input-group">
                    <label>Nova Senha</label>
                    <input type="password" value={senhaNova} onChange={e => setSenhaNova(e.target.value)} required />
                  </div>
                  <div className="input-group">
                    <label>Confirmar Nova Senha</label>
                    <input type="password" value={confirmarSenha} onChange={e => setConfirmarSenha(e.target.value)} required />
                  </div>
                  <button type="submit" className="btn-primary btn-save-profile" disabled={loading}>
                    {loading ? <Loader2 className="spinner-icon" size={18} /> : "Atualizar Senha"}
                  </button>
                </form>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}