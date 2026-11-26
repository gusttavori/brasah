import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Lock,
  LogOut,
  Sun,
  Moon,
  ArrowLeft,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { authService } from "../../services/authService";
import ImageUploader from "../../components/ImageUploader";
import toast from "react-hot-toast";
import logoFallback from "../../assets/absolutemobile.png";
import "./PerfilAluno.css";

export default function PerfilAluno() {
  const navigate = useNavigate();
  const { usuario, atualizarUsuario, temaEscuro, toggleTema, logout, logoUrl } =
    useAuth();

  const [abaAtiva, setAbaAtiva] = useState("perfil");
  const [loading, setLoading] = useState(false);
  const [logoErro, setLogoErro] = useState(false);

  const [nome, setNome] = useState(usuario?.nome || "");
  const [fotoUrl, setFotoUrl] = useState(usuario?.avatarUrl || "");

  const [senhaNova, setSenhaNova] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenhaNova, setMostrarSenhaNova] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);

  useEffect(() => {
    setLogoErro(false);
  }, [logoUrl]);

  // Sincroniza campos caso o contexto de usuário carregue assincronamente
  useEffect(() => {
    if (usuario) {
      setNome((prev) => prev || usuario.nome || "");
      setFotoUrl((prev) => prev || usuario.avatarUrl || "");
    }
  }, [usuario]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSalvar = async (e) => {
    e.preventDefault();

    if (abaAtiva === "perfil" && !nome.trim()) {
      return toast.error("Informe seu nome completo.");
    }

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
        nome: nome.trim(),
        avatarUrl: fotoUrl || usuario?.avatarUrl,
      };

      if (abaAtiva === "seguranca") {
        dadosParaAtualizar.password = senhaNova;
      }

      const resposta = await authService.updateProfile(dadosParaAtualizar);

      if (abaAtiva === "seguranca") {
        toast.success("Senha atualizada! Faça o login novamente.");
        setSenhaNova("");
        setConfirmarSenha("");
        setTimeout(() => logout(), 1800);
      } else {
        if (resposta?.user) {
          atualizarUsuario({
            nome: resposta.user.nome,
            avatarUrl: resposta.user.avatarUrl,
          });
        }
        toast.success("Perfil salvo com sucesso!");
      }
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      toast.error(
        error.response?.data?.error || "Erro ao salvar as informações."
      );
    } finally {
      setLoading(false);
    }
  };

  const currentLogo = logoUrl && !logoErro ? logoUrl : logoFallback;

  const avatarDisplay =
    fotoUrl ||
    usuario?.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      usuario?.nome || "Aluno"
    )}&background=008BFF&color=fff&bold=true`;

  return (
    <div
      className={`profile-container ${
        temaEscuro ? "dark-mode" : "light-mode"
      } futuristic-bg`}
    >
      <header className="navbar-student-dashboard">
        <div className="navbar-student-inner">
          <Link
            to="/dashboard"
            className="navbar-logo-link"
            aria-label="ABSOLUTE MOBILE - Voltar para Meus Cursos"
          >
            <img
              src={currentLogo}
              alt="ABSOLUTE MOBILE"
              className="navbar-logo-img"
              onError={() => setLogoErro(true)}
              decoding="async"
            />
          </Link>

          <nav
            className="navbar-student-links"
            aria-label="Navegação da área do aluno"
          >
            <Link to="/dashboard" className="nav-student-link">
              Início
            </Link>
            <Link to="/dashboard" className="nav-student-link">
              Cursos
            </Link>
          </nav>

          <div className="navbar-student-profile">
            <button
              type="button"
              onClick={toggleTema}
              className="btn-theme-toggle"
              aria-label={
                temaEscuro ? "Ativar tema claro" : "Ativar tema escuro"
              }
              title={temaEscuro ? "Ativar tema claro" : "Ativar tema escuro"}
            >
              {temaEscuro ? (
                <Sun size={20} aria-hidden="true" />
              ) : (
                <Moon size={20} aria-hidden="true" />
              )}
            </button>

            <img
              src={avatarDisplay}
              alt=""
              aria-hidden="true"
              className="profile-avatar active"
            />

            <div className="profile-info">
              <span className="profile-name">{usuario?.nome || "Aluno"}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-icon-logout"
                aria-label="Sair da plataforma"
                title="Sair"
              >
                <LogOut size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="profile-main fade-in-up">
        <div className="profile-header-actions">
          <button
            type="button"
            className="btn-back-dashboard"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Voltar ao Dashboard
          </button>
          <h1 className="profile-title">Minha Conta</h1>
        </div>

        <div className="profile-grid">
          <aside className="profile-sidebar glass-card">
            <div className="profile-sidebar-header">
              <div className="avatar-wrapper">
                <img
                  src={avatarDisplay}
                  alt={`Foto de perfil de ${usuario?.nome || "Aluno"}`}
                />
              </div>
              <h2>{usuario?.nome || "Aluno"}</h2>
              <p>Aluno ABSOLUTE MOBILE</p>
            </div>

            <div
              className="profile-nav"
              role="tablist"
              aria-label="Configurações da conta"
            >
              <button
                type="button"
                role="tab"
                id="tab-perfil"
                aria-selected={abaAtiva === "perfil"}
                aria-controls="panel-perfil"
                className={`profile-nav-item ${
                  abaAtiva === "perfil" ? "active" : ""
                }`}
                onClick={() => setAbaAtiva("perfil")}
              >
                <User size={18} aria-hidden="true" />
                Meu Perfil
              </button>

              <button
                type="button"
                role="tab"
                id="tab-seguranca"
                aria-selected={abaAtiva === "seguranca"}
                aria-controls="panel-seguranca"
                className={`profile-nav-item ${
                  abaAtiva === "seguranca" ? "active" : ""
                }`}
                onClick={() => setAbaAtiva("seguranca")}
              >
                <Lock size={18} aria-hidden="true" />
                Segurança
              </button>
            </div>
          </aside>

          <section className="profile-content glass-card">
            {abaAtiva === "perfil" && (
              <div
                id="panel-perfil"
                role="tabpanel"
                aria-labelledby="tab-perfil"
                className="profile-tab-pane fade-in-up"
              >
                <h2>Dados Pessoais</h2>
                <p className="tab-subtitle">
                  Atualize suas informações básicas e sua foto de perfil na
                  ABSOLUTE MOBILE.
                </p>

                <form className="profile-form" onSubmit={handleSalvar}>
                  <div className="avatar-uploader-field">
                    <ImageUploader
                      label="Foto de Perfil (Avatar)"
                      value={fotoUrl}
                      onChange={setFotoUrl}
                      shape="circle"
                      aspectRatio="1/1"
                      placeholder="Cole o link da foto ou faça upload..."
                      helperText="Envie uma foto quadrada em JPG ou PNG para seu perfil"
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor="perfil-nome">Nome Completo</label>
                    <input
                      id="perfil-nome"
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      autoComplete="name"
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor="perfil-email">E-mail (Não editável)</label>
                    <input
                      id="perfil-email"
                      type="email"
                      value={usuario?.email || ""}
                      readOnly
                      disabled
                      className="disabled-input"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-primary btn-save-profile"
                    disabled={loading || !nome.trim()}
                  >
                    {loading ? (
                      <>
                        <Loader2
                          className="spinner-icon"
                          size={18}
                          aria-hidden="true"
                        />
                        <span>Salvando...</span>
                      </>
                    ) : (
                      "Salvar Alterações"
                    )}
                  </button>
                </form>
              </div>
            )}

            {abaAtiva === "seguranca" && (
              <div
                id="panel-seguranca"
                role="tabpanel"
                aria-labelledby="tab-seguranca"
                className="profile-tab-pane fade-in-up"
              >
                <h2>Segurança</h2>
                <p className="tab-subtitle">
                  Altere sua senha de acesso à plataforma.
                </p>

                <form className="profile-form" onSubmit={handleSalvar}>
                  <div className="input-group">
                    <label htmlFor="perfil-nova-senha">Nova Senha</label>
                    <div className="password-input-wrapper">
                      <input
                        id="perfil-nova-senha"
                        type={mostrarSenhaNova ? "text" : "password"}
                        placeholder="Mínimo 6 caracteres"
                        value={senhaNova}
                        onChange={(e) => setSenhaNova(e.target.value)}
                        autoComplete="new-password"
                        minLength={6}
                        required
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="btn-toggle-password"
                        onClick={() => setMostrarSenhaNova((prev) => !prev)}
                        aria-label={
                          mostrarSenhaNova
                            ? "Ocultar nova senha"
                            : "Mostrar nova senha"
                        }
                      >
                        {mostrarSenhaNova ? (
                          <EyeOff size={18} aria-hidden="true" />
                        ) : (
                          <Eye size={18} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="perfil-confirmar-senha">
                      Confirmar Nova Senha
                    </label>
                    <div className="password-input-wrapper">
                      <input
                        id="perfil-confirmar-senha"
                        type={mostrarConfirmarSenha ? "text" : "password"}
                        placeholder="Confirme a nova senha"
                        value={confirmarSenha}
                        onChange={(e) => setConfirmarSenha(e.target.value)}
                        autoComplete="new-password"
                        minLength={6}
                        required
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="btn-toggle-password"
                        onClick={() =>
                          setMostrarConfirmarSenha((prev) => !prev)
                        }
                        aria-label={
                          mostrarConfirmarSenha
                            ? "Ocultar confirmação de senha"
                            : "Mostrar confirmação de senha"
                        }
                      >
                        {mostrarConfirmarSenha ? (
                          <EyeOff size={18} aria-hidden="true" />
                        ) : (
                          <Eye size={18} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn-primary btn-save-profile"
                    disabled={loading || !senhaNova || !confirmarSenha}
                  >
                    {loading ? (
                      <>
                        <Loader2
                          className="spinner-icon"
                          size={18}
                          aria-hidden="true"
                        />
                        <span>Atualizando senha...</span>
                      </>
                    ) : (
                      "Atualizar Senha"
                    )}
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