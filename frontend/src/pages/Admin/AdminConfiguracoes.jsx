import React, { useState, useEffect } from "react";
import { 
  Save, 
  Globe, 
  Shield, 
  Bell, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle
} from "lucide-react";
import toast from 'react-hot-toast';
import { useAuth } from "../../contexts/AuthContext"; 
import { adminService } from "../../services/adminService";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import "./AdminConfiguracoes.css";

export default function AdminConfiguracoes() {
  const { temaEscuro } = useAuth();

  // Estados dos campos de configuração
  const [logoUrl, setLogoUrl] = useState("");
  const [bloquearAcessosSimultaneos, setBloquearAcessosSimultaneos] = useState(true);
  const [bloquearCapturas, setBloquearCapturas] = useState(false);
  const [emailSuporte, setEmailSuporte] = useState("suporte@brasah.com.br");
  const [boasVindasEmail, setBoasVindasEmail] = useState(true);

  // Estados de controle
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    carregarConfiguracoes();
  }, []);

  async function carregarConfiguracoes() {
    try {
      setLoading(true);
      const data = await adminService.obterConfiguracoes();
      if (data) {
        if (data.logoUrl !== undefined) setLogoUrl(data.logoUrl || "");
        if (data.bloquearAcessosSimultaneos !== undefined) setBloquearAcessosSimultaneos(!!data.bloquearAcessosSimultaneos);
        if (data.bloquearCapturas !== undefined) setBloquearCapturas(!!data.bloquearCapturas);
        if (data.emailSuporte !== undefined) setEmailSuporte(data.emailSuporte || "suporte@brasah.com.br");
        if (data.boasVindasEmail !== undefined) setBoasVindasEmail(!!data.boasVindasEmail);
      }
    } catch (error) {
      console.error("Erro ao carregar configurações:", error);
      toast.error("Não foi possível carregar as configurações do servidor.");
    } finally {
      setLoading(false);
    }
  }

  const handleSalvar = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    // Validação de E-mail
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailSuporte.trim() || !emailRegex.test(emailSuporte.trim())) {
      return toast.error("Por favor, insira um endereço de e-mail de suporte válido.");
    }

    // Validação de URL do Logotipo (opcional)
    if (logoUrl.trim() !== "") {
      try {
        new URL(logoUrl.trim());
      } catch {
        return toast.error("A URL do logotipo deve ser um link válido (ex: https://...).");
      }
    }

    try {
      setSalvando(true);
      const payload = {
        logoUrl: logoUrl.trim(),
        bloquearAcessosSimultaneos,
        bloquearCapturas,
        emailSuporte: emailSuporte.trim(),
        boasVindasEmail
      };

      const res = await adminService.salvarConfiguracoes(payload);
      toast.success(res?.message || "Configurações salvas e aplicadas com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar configurações:", error);
      toast.error(error.response?.data?.error || "Erro ao salvar as configurações no servidor.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      <AdminSidebar activeTab="configuracoes" />

      {/* ÁREA PRINCIPAL */}
      <main className="admin-main fade-in-up">
        <header className="admin-header">
          <div>
            <h1 className="admin-title">Configurações Gerais</h1>
            <p className="admin-subtitle">Ajuste a identidade visual, segurança e notificações da BRASAH.</p>
          </div>
          <button 
            type="button" 
            className="btn-primary" 
            onClick={handleSalvar}
            disabled={loading || salvando}
          >
            {salvando ? (
              <>
                <Loader2 size={18} className="spinner-icon" style={{ animation: 'spin 1s linear infinite' }} />
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <Save size={18} />
                <span>Salvar Tudo</span>
              </>
            )}
          </button>
        </header>

        {loading ? (
          <div className="loading-container">
            <Loader2 size={32} className="spinner-icon" style={{ animation: 'spin 1s linear infinite' }} />
            <p>Carregando configurações da plataforma...</p>
          </div>
        ) : (
          <form onSubmit={handleSalvar}>
            <div className="settings-grid">
              
              {/* IDENTIDADE VISUAL */}
              <section className="settings-card glass-card">
                <div className="settings-card-header">
                  <Globe size={20} className="text-gradient-icon" />
                  <h3>Identidade Visual</h3>
                </div>
                <div className="settings-form">
                  <div className="input-group">
                    <label htmlFor="logo-url-input">URL do Logotipo da Plataforma (PNG/SVG)</label>
                    <input 
                      id="logo-url-input"
                      type="url" 
                      placeholder="https://link-da-sua-logo.com/logo.png" 
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                    />
                    <small style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                      Deixe vazio para utilizar a tipografia padrão BRASAH.
                    </small>
                  </div>
                  {logoUrl.trim() && (
                    <div style={{ marginTop: '12px', padding: '12px', background: 'var(--card-bg)', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Pré-visualização:</span>
                      <img src={logoUrl} alt="Preview Logo" style={{ maxHeight: '36px', maxWidth: '160px', objectFit: 'contain' }} onError={(e) => { e.target.style.display = 'none'; }} />
                    </div>
                  )}
                </div>
              </section>

              {/* SEGURANÇA E ACESSO */}
              <section className="settings-card glass-card">
                <div className="settings-card-header">
                  <Shield size={20} className="text-gradient-icon" />
                  <h3>Segurança da Plataforma</h3>
                </div>
                <div className="settings-form">
                  <div className="checkbox-group">
                    <input 
                      type="checkbox" 
                      id="check-multi" 
                      checked={bloquearAcessosSimultaneos}
                      onChange={(e) => setBloquearAcessosSimultaneos(e.target.checked)}
                    />
                    <label htmlFor="check-multi">Bloquear acessos simultâneos (mesma conta)</label>
                  </div>
                  <div className="checkbox-group">
                    <input 
                      type="checkbox" 
                      id="check-print" 
                      checked={bloquearCapturas}
                      onChange={(e) => setBloquearCapturas(e.target.checked)}
                    />
                    <label htmlFor="check-print">Tentar bloquear capturas de tela e print no player</label>
                  </div>
                </div>
              </section>

              {/* COMUNICAÇÃO & SUPORTE */}
              <section className="settings-card glass-card">
                <div className="settings-card-header">
                  <Bell size={20} className="text-gradient-icon" />
                  <h3>Comunicação com o Aluno</h3>
                </div>
                <div className="settings-form">
                  <div className="input-group">
                    <label htmlFor="email-suporte-input">E-mail de Suporte ao Aluno</label>
                    <input 
                      id="email-suporte-input"
                      type="email" 
                      placeholder="suporte@brasah.com.br"
                      value={emailSuporte}
                      onChange={(e) => setEmailSuporte(e.target.value)}
                      required 
                    />
                  </div>
                  <div className="checkbox-group">
                    <input 
                      type="checkbox" 
                      id="check-welcome" 
                      checked={boasVindasEmail}
                      onChange={(e) => setBoasVindasEmail(e.target.checked)}
                    />
                    <label htmlFor="check-welcome">Enviar e-mail de boas-vindas automático para novos alunos</label>
                  </div>
                </div>
              </section>

              {/* INFRAESTRUTURA & VARIÁVEIS DE AMBIENTE */}
              <section className="settings-card glass-card" style={{ gridColumn: '1 / -1' }}>
                <div className="settings-card-header">
                  <HelpCircle size={20} className="text-gradient-icon" />
                  <h3>Infraestrutura e Integrações Externas</h3>
                </div>
                <div style={{ padding: '16px 20px', fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  <p>
                    As integrações de envio transacional (<strong>Resend API</strong>), webhooks de pagamentos (<strong>Kiwify</strong>) e chaves criptográficas (<strong>JWT_SECRET</strong>) são gerenciadas diretamente pelas variáveis de ambiente do servidor para máxima segurança da BRASAH.
                  </p>
                </div>
              </section>

            </div>
          </form>
        )}
      </main>
    </div>
  );
}