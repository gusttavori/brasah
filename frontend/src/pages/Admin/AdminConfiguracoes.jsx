import React, { useState, useEffect } from "react";
import {
  Save,
  Globe,
  Shield,
  Bell,
  Loader2,
  CreditCard,
  Mail,
  Copy,
  Check,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Gift,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { adminService } from "../../services/adminService";
import api from "../../services/api";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import ImageUploader from "../../components/ImageUploader";
import "./AdminConfiguracoes.css";

export default function AdminConfiguracoes() {
  const { temaEscuro } = useAuth();

  // Estados gerais
  const [logoUrl, setLogoUrl] = useState("");
  const [bloquearAcessosSimultaneos, setBloquearAcessosSimultaneos] = useState(true);
  const [bloquearCapturas, setBloquearCapturas] = useState(false);
  const [emailSuporte, setEmailSuporte] = useState("suporte@absolutemobile.com.br");
  const [boasVindasEmail, setBoasVindasEmail] = useState(true);

  // Estado Bônus Geral (Google Drive)
  const [bonusTitle, setBonusTitle] = useState("");
  const [bonusUrl, setBonusUrl] = useState("");

  // Estados Integração Kiwify
  const [kiwifyEnabled, setKiwifyEnabled] = useState(false);
  const [kiwifyWebhookToken, setKiwifyWebhookToken] = useState("");
  const [kiwifyClientId, setKiwifyClientId] = useState("");
  const [kiwifyClientSecret, setKiwifyClientSecret] = useState("");
  const [kiwifyAutoCreateUser, setKiwifyAutoCreateUser] = useState(true);
  const [kiwifyRevokeOnRefund, setKiwifyRevokeOnRefund] = useState(true);
  const [kiwifyProductMap, setKiwifyProductMap] = useState([]);

  // Estados Integração Resend
  const [resendEnabled, setResendEnabled] = useState(true);
  const [resendApiKey, setResendApiKey] = useState("");
  const [resendFromEmail, setResendFromEmail] = useState("acesso@absolutemobile.com.br");
  const [resendFromName, setResendFromName] = useState("ABSOLUTE MOBILE");

  // Estados auxiliares de UI
  const [cursosDisponiveis, setCursosDisponiveis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [copiadoUrl, setCopiadoUrl] = useState(false);
  const [mostrarTokens, setMostrarTokens] = useState({
    kiwifyToken: false,
    kiwifySecret: false,
    resendKey: false,
  });

  const baseApiUrl = (api.defaults.baseURL || window.location.origin).replace(/\/$/, "");
  const webhookUrl = `${baseApiUrl}/webhooks/kiwify`;

  useEffect(() => {
    carregarDadosIniciais();
  }, []);

  async function carregarDadosIniciais() {
    try {
      setLoading(true);
      const [data, cursosRes] = await Promise.all([
        adminService.obterConfiguracoes(),
        adminService.listarCursos().catch(() => []),
      ]);

      const listaCursos = Array.isArray(cursosRes)
        ? cursosRes
        : cursosRes?.courses || cursosRes?.data || [];
      setCursosDisponiveis(listaCursos);

      if (data) {
        if (data.logoUrl !== undefined) setLogoUrl(data.logoUrl || "");

        setBloquearAcessosSimultaneos(
          data.blockSimultaneousLogin !== undefined
            ? Boolean(data.blockSimultaneousLogin)
            : Boolean(data.bloquearAcessosSimultaneos ?? true)
        );

        setBloquearCapturas(
          data.preventScreenCapture !== undefined
            ? Boolean(data.preventScreenCapture)
            : Boolean(data.bloquearCapturas ?? false)
        );

        setEmailSuporte(
          data.supportEmail || data.emailSuporte || "suporte@absolutemobile.com.br"
        );

        setBoasVindasEmail(
          data.sendWelcomeEmail !== undefined
            ? Boolean(data.sendWelcomeEmail)
            : Boolean(data.boasVindasEmail ?? true)
        );

        // Bônus Geral
        setBonusTitle(data.bonusTitle || "");
        setBonusUrl(data.bonusUrl || "");

        // Kiwify
        setKiwifyEnabled(Boolean(data.kiwifyEnabled));
        setKiwifyWebhookToken(data.kiwifyWebhookToken || "");
        setKiwifyClientId(data.kiwifyClientId || "");
        setKiwifyClientSecret(data.kiwifyClientSecret || "");
        setKiwifyAutoCreateUser(data.kiwifyAutoCreateUser !== false);
        setKiwifyRevokeOnRefund(data.kiwifyRevokeOnRefund !== false);
        setKiwifyProductMap(Array.isArray(data.kiwifyProductMap) ? data.kiwifyProductMap : []);

        // Resend
        setResendEnabled(data.resendEnabled !== false);
        setResendApiKey(data.resendApiKey || "");
        setResendFromEmail(data.resendFromEmail || "acesso@absolutemobile.com.br");
        setResendFromName(data.resendFromName || "ABSOLUTE MOBILE");
      }
    } catch (error) {
      console.error("Erro ao carregar configurações:", error);
      toast.error("Não foi possível carregar as configurações do servidor.");
    } finally {
      setLoading(false);
    }
  }

  const handleCopiarWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiadoUrl(true);
      toast.success("URL do Webhook copiada para a área de transferência!");
      setTimeout(() => setCopiadoUrl(false), 2500);
    } catch {
      toast.error("Não foi possível copiar automaticamente.");
    }
  };

  const handleAdicionarMapeamento = () => {
    const primeiroCursoId = cursosDisponiveis[0]?.id || "";
    setKiwifyProductMap((prev) => [
      ...prev,
      { kiwifyProductId: "", courseId: primeiroCursoId },
    ]);
  };

  const handleAtualizarMapeamento = (index, campo, valor) => {
    setKiwifyProductMap((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [campo]: valor } : item))
    );
  };

  const handleRemoverMapeamento = (index) => {
    setKiwifyProductMap((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSalvar = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailSuporte.trim() || !emailRegex.test(emailSuporte.trim())) {
      return toast.error("Por favor, insira um endereço de e-mail de suporte válido.");
    }

    if (resendEnabled && resendFromEmail.trim() && !emailRegex.test(resendFromEmail.trim())) {
      return toast.error("Por favor, insira um e-mail remetente válido para o Resend.");
    }

    const cleanBonusUrl = bonusUrl.trim();
    const normalizedBonusUrl = cleanBonusUrl
      ? /^https?:\/\//i.test(cleanBonusUrl)
        ? cleanBonusUrl
        : `https://${cleanBonusUrl}`
      : "";

    const mapeamentoLimpo = kiwifyProductMap
      .filter((item) => item.kiwifyProductId?.trim() && item.courseId?.trim())
      .map((item) => ({
        kiwifyProductId: item.kiwifyProductId.trim(),
        courseId: item.courseId.trim(),
      }));

    try {
      setSalvando(true);
      const payload = {
        logoUrl: logoUrl ? logoUrl.trim() : "",
        supportEmail: emailSuporte.trim(),
        blockSimultaneousLogin: Boolean(bloquearAcessosSimultaneos),
        preventScreenCapture: Boolean(bloquearCapturas),
        sendWelcomeEmail: Boolean(boasVindasEmail),

        // Bônus Geral
        bonusTitle: bonusTitle.trim(),
        bonusUrl: normalizedBonusUrl,

        // Aliases retroativos
        emailSuporte: emailSuporte.trim(),
        bloquearAcessosSimultaneos: Boolean(bloquearAcessosSimultaneos),
        bloquearCapturas: Boolean(bloquearCapturas),
        boasVindasEmail: Boolean(boasVindasEmail),

        // Kiwify
        kiwifyEnabled: Boolean(kiwifyEnabled),
        kiwifyWebhookToken: kiwifyWebhookToken.trim(),
        kiwifyClientId: kiwifyClientId.trim(),
        kiwifyClientSecret: kiwifyClientSecret.trim(),
        kiwifyAutoCreateUser: Boolean(kiwifyAutoCreateUser),
        kiwifyRevokeOnRefund: Boolean(kiwifyRevokeOnRefund),
        kiwifyProductMap: mapeamentoLimpo,

        // Resend
        resendEnabled: Boolean(resendEnabled),
        resendApiKey: resendApiKey.trim(),
        resendFromEmail: resendFromEmail.trim(),
        resendFromName: resendFromName.trim(),
      };

      const res = await adminService.salvarConfiguracoes(payload);

      if (res) {
        if (res.bonusTitle !== undefined) setBonusTitle(res.bonusTitle || "");
        if (res.bonusUrl !== undefined) setBonusUrl(res.bonusUrl || "");
        if (res.kiwifyWebhookToken !== undefined) setKiwifyWebhookToken(res.kiwifyWebhookToken);
        if (res.kiwifyClientSecret !== undefined) setKiwifyClientSecret(res.kiwifyClientSecret);
        if (res.resendApiKey !== undefined) setResendApiKey(res.resendApiKey);
        if (Array.isArray(res.kiwifyProductMap)) setKiwifyProductMap(res.kiwifyProductMap);
      }

      toast.success(res?.message || "Configurações salvas e aplicadas com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar configurações:", error);
      toast.error(
        error.response?.data?.error || "Erro ao salvar as configurações no servidor."
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div
      className={`admin-container admin-config-page ${
        temaEscuro ? "dark-mode" : "light-mode"
      } futuristic-bg`}
    >
      <AdminSidebar activeTab="configuracoes" />

      <main id="main-content" tabIndex={-1} className="admin-main fade-in-up">
        <header className="admin-header">
          <div>
            <h1 className="admin-title">Configurações Gerais</h1>
            <p className="admin-subtitle">
              Gerencie identidade visual, bônus dos alunos, segurança, e-mails e integração com a Kiwify.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary btn-save-all"
            onClick={handleSalvar}
            disabled={loading || salvando}
          >
            {salvando ? (
              <>
                <Loader2 size={18} className="spinner-icon" aria-hidden="true" />
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <Save size={18} aria-hidden="true" />
                <span>Salvar Tudo</span>
              </>
            )}
          </button>
        </header>

        {loading ? (
          <div className="loading-container" role="status" aria-live="polite">
            <Loader2 size={34} className="spinner-icon" aria-hidden="true" />
            <p>Carregando configurações da plataforma...</p>
          </div>
        ) : (
          <form onSubmit={handleSalvar} noValidate>
            <div className="settings-grid">
              {/* IDENTIDADE VISUAL */}
              <section
                className="settings-card glass-card"
                aria-labelledby="heading-identidade"
              >
                <div className="settings-card-header">
                  <div className="settings-icon-badge" aria-hidden="true">
                    <Globe size={18} />
                  </div>
                  <h2 id="heading-identidade">Identidade Visual</h2>
                </div>
                <div className="settings-form">
                  <ImageUploader
                    label="Logotipo da Plataforma (PNG ou SVG transparente)"
                    value={logoUrl}
                    onChange={setLogoUrl}
                    aspectRatio="16/6"
                    objectFit="contain"
                    placeholder="https://sua-logo.com/logo.png"
                    helperText="Recomendamos PNG ou SVG com fundo transparente (máx 5MB)"
                    maxSizeMB={5}
                  />
                </div>
              </section>

              {/* BÔNUS EXCLUSIVO DOS ALUNOS */}
              <section
                className="settings-card glass-card"
                aria-labelledby="heading-bonus"
              >
                <div className="settings-card-header">
                  <div className="settings-icon-badge" aria-hidden="true">
                    <Gift size={18} />
                  </div>
                  <h2 id="heading-bonus">Bônus Exclusivo dos Alunos</h2>
                </div>
                <div className="settings-form">
                  <div className="input-group">
                    <label htmlFor="bonus-url-input">
                      Link do Google Drive (Pack de Bônus)
                    </label>
                    <input
                      id="bonus-url-input"
                      type="url"
                      placeholder="https://drive.google.com/drive/folders/..."
                      value={bonusUrl}
                      onChange={(e) => setBonusUrl(e.target.value)}
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor="bonus-title-input">
                      Título do Bônus no Painel do Aluno
                    </label>
                    <input
                      id="bonus-title-input"
                      type="text"
                      placeholder="Ex: Pack de Imagens e Elementos de Edição"
                      value={bonusTitle}
                      onChange={(e) => setBonusTitle(e.target.value)}
                    />
                  </div>
                </div>
              </section>

              {/* SEGURANÇA E ACESSO */}
              <section
                className="settings-card glass-card"
                aria-labelledby="heading-seguranca"
              >
                <div className="settings-card-header">
                  <div className="settings-icon-badge" aria-hidden="true">
                    <Shield size={18} />
                  </div>
                  <h2 id="heading-seguranca">Segurança da Plataforma</h2>
                </div>
                <div className="settings-form">
                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="check-multi"
                      checked={bloquearAcessosSimultaneos}
                      onChange={(e) => setBloquearAcessosSimultaneos(e.target.checked)}
                    />
                    <div className="checkbox-label-block">
                      <label htmlFor="check-multi">
                        Bloquear acessos simultâneos (mesma conta)
                      </label>
                      <span>
                        Encerra sessões antigas automaticamente ao detectar novo login em outro dispositivo.
                      </span>
                    </div>
                  </div>

                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="check-print"
                      checked={bloquearCapturas}
                      onChange={(e) => setBloquearCapturas(e.target.checked)}
                    />
                    <div className="checkbox-label-block">
                      <label htmlFor="check-print">
                        Bloquear capturas de tela e atalhos no player
                      </label>
                      <span>
                        Ativa proteção de foco, bloqueio de menu de contexto e marca d&apos;água dinâmica durante a aula.
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* COMUNICAÇÃO & SUPORTE */}
              <section
                className="settings-card glass-card"
                aria-labelledby="heading-comunicacao"
              >
                <div className="settings-card-header">
                  <div className="settings-icon-badge" aria-hidden="true">
                    <Bell size={18} />
                  </div>
                  <h2 id="heading-comunicacao">Comunicação com o Aluno</h2>
                </div>
                <div className="settings-form">
                  <div className="input-group">
                    <label htmlFor="email-suporte-input">
                      E-mail de Suporte ao Aluno
                    </label>
                    <input
                      id="email-suporte-input"
                      type="email"
                      autoComplete="email"
                      placeholder="suporte@absolutemobile.com.br"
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
                    <div className="checkbox-label-block">
                      <label htmlFor="check-welcome">
                        Enviar e-mail de boas-vindas automático
                      </label>
                      <span>
                        Dispara credenciais e instruções de primeiro acesso assim que a matrícula é confirmada.
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* DISPARO DE E-MAILS (RESEND) */}
              <section
                className="settings-card glass-card"
                aria-labelledby="heading-resend"
              >
                <div className="settings-card-header">
                  <div className="settings-icon-badge" aria-hidden="true">
                    <Mail size={18} />
                  </div>
                  <h2 id="heading-resend">Serviço de E-mail (Resend)</h2>
                </div>
                <div className="settings-form">
                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="check-resend-enabled"
                      checked={resendEnabled}
                      onChange={(e) => setResendEnabled(e.target.checked)}
                    />
                    <div className="checkbox-label-block">
                      <label htmlFor="check-resend-enabled">
                        Ativar envio transacional via Resend
                      </label>
                      <span>
                        Utilizado para envio de senha provisória e recuperação de acesso.
                      </span>
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="resend-api-key">Chave de API (RESEND_API_KEY)</label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        id="resend-api-key"
                        type={mostrarTokens.resendKey ? "text" : "password"}
                        placeholder="re_xxxxxxxxxxxxxxxxxxxxxxxx"
                        value={resendApiKey}
                        onChange={(e) => setResendApiKey(e.target.value)}
                        style={{ flex: 1 }}
                      />
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() =>
                          setMostrarTokens((prev) => ({ ...prev, resendKey: !prev.resendKey }))
                        }
                        aria-label={mostrarTokens.resendKey ? "Ocultar chave" : "Mostrar chave"}
                        style={{ minWidth: "44px", padding: "0 12px" }}
                      >
                        {mostrarTokens.resendKey ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="resend-from-name">Nome do Remetente</label>
                    <input
                      id="resend-from-name"
                      type="text"
                      placeholder="ABSOLUTE MOBILE"
                      value={resendFromName}
                      onChange={(e) => setResendFromName(e.target.value)}
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor="resend-from-email">E-mail Remetente (Domínio Verificado)</label>
                    <input
                      id="resend-from-email"
                      type="email"
                      placeholder="acesso@absolutemobile.com.br"
                      value={resendFromEmail}
                      onChange={(e) => setResendFromEmail(e.target.value)}
                    />
                  </div>
                </div>
              </section>

              {/* INTEGRAÇÃO KIWIFY (CHECKOUT & WEBHOOKS) */}
              <section
                className="settings-card settings-card-wide glass-card"
                aria-labelledby="heading-kiwify"
              >
                <div className="settings-card-header">
                  <div className="settings-icon-badge" aria-hidden="true">
                    <CreditCard size={18} />
                  </div>
                  <h2 id="heading-kiwify">Integração Kiwify (Vendas e Matrículas Automáticas)</h2>
                </div>

                <div className="settings-form">
                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="check-kiwify-enabled"
                      checked={kiwifyEnabled}
                      onChange={(e) => setKiwifyEnabled(e.target.checked)}
                    />
                    <div className="checkbox-label-block">
                      <label htmlFor="check-kiwify-enabled">
                        Ativar integração automática com a Kiwify
                      </label>
                      <span>
                        Libera o curso automaticamente quando um pagamento é aprovado na Kiwify.
                      </span>
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="kiwify-webhook-url">
                      URL do Webhook (Cole em Apps &gt; Webhooks no painel da Kiwify)
                    </label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        id="kiwify-webhook-url"
                        type="text"
                        readOnly
                        value={webhookUrl}
                        style={{ flex: 1, opacity: 0.9, cursor: "text" }}
                      />
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={handleCopiarWebhook}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "0 16px",
                          minHeight: "44px",
                        }}
                      >
                        {copiadoUrl ? <Check size={16} /> : <Copy size={16} />}
                        <span>{copiadoUrl ? "Copiado" : "Copiar URL"}</span>
                      </button>
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="kiwify-webhook-token">
                      Token de Segurança do Webhook Kiwify
                    </label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        id="kiwify-webhook-token"
                        type={mostrarTokens.kiwifyToken ? "text" : "password"}
                        placeholder="Cole aqui o token gerado na Kiwify"
                        value={kiwifyWebhookToken}
                        onChange={(e) => setKiwifyWebhookToken(e.target.value)}
                        style={{ flex: 1 }}
                      />
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() =>
                          setMostrarTokens((prev) => ({
                            ...prev,
                            kiwifyToken: !prev.kiwifyToken,
                          }))
                        }
                        aria-label={mostrarTokens.kiwifyToken ? "Ocultar token" : "Mostrar token"}
                        style={{ minWidth: "44px", padding: "0 12px" }}
                      >
                        {mostrarTokens.kiwifyToken ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                      gap: "16px",
                    }}
                  >
                    <div className="input-group">
                      <label htmlFor="kiwify-client-id">Client ID Kiwify (Opcional)</label>
                      <input
                        id="kiwify-client-id"
                        type="text"
                        placeholder="client_id_..."
                        value={kiwifyClientId}
                        onChange={(e) => setKiwifyClientId(e.target.value)}
                      />
                    </div>

                    <div className="input-group">
                      <label htmlFor="kiwify-client-secret">Client Secret Kiwify (Opcional)</label>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <input
                          id="kiwify-client-secret"
                          type={mostrarTokens.kiwifySecret ? "text" : "password"}
                          placeholder="client_secret_..."
                          value={kiwifyClientSecret}
                          onChange={(e) => setKiwifyClientSecret(e.target.value)}
                          style={{ flex: 1 }}
                        />
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() =>
                            setMostrarTokens((prev) => ({
                              ...prev,
                              kiwifySecret: !prev.kiwifySecret,
                            }))
                          }
                          aria-label={
                            mostrarTokens.kiwifySecret ? "Ocultar secret" : "Mostrar secret"
                          }
                          style={{ minWidth: "44px", padding: "0 12px" }}
                        >
                          {mostrarTokens.kiwifySecret ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="check-kiwify-autocreate"
                      checked={kiwifyAutoCreateUser}
                      onChange={(e) => setKiwifyAutoCreateUser(e.target.checked)}
                    />
                    <div className="checkbox-label-block">
                      <label htmlFor="check-kiwify-autocreate">
                        Criar conta de aluno automaticamente na compra aprovada
                      </label>
                      <span>
                        Se o comprador ainda não tiver cadastro, cria o usuário com senha aleatória e libera o acesso.
                      </span>
                    </div>
                  </div>

                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="check-kiwify-refund"
                      checked={kiwifyRevokeOnRefund}
                      onChange={(e) => setKiwifyRevokeOnRefund(e.target.checked)}
                    />
                    <div className="checkbox-label-block">
                      <label htmlFor="check-kiwify-refund">
                        Revogar acesso automaticamente em reembolso ou chargeback
                      </label>
                      <span>
                        Cancela a matrícula do curso caso a Kiwify notifique reembolso ou contestação.
                      </span>
                    </div>
                  </div>

                  <div className="input-group" style={{ marginTop: "8px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "12px",
                        flexWrap: "wrap",
                        marginBottom: "8px",
                      }}
                    >
                      <label style={{ margin: 0 }}>
                        Vincular Produtos da Kiwify aos Cursos da Plataforma
                      </label>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={handleAdicionarMapeamento}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "8px 14px",
                          fontSize: "13px",
                        }}
                      >
                        <Plus size={15} />
                        <span>Adicionar Produto</span>
                      </button>
                    </div>

                    {kiwifyProductMap.length === 0 ? (
                      <div className="infra-info-box">
                        <p>
                          Nenhum produto vinculado ainda. Clique em{" "}
                          <strong>Adicionar Produto</strong> para informar o{" "}
                          <strong>ID do Produto na Kiwify</strong> e selecionar qual curso da{" "}
                          <strong>ABSOLUTE MOBILE</strong> será liberado na compra.
                        </p>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        {kiwifyProductMap.map((item, index) => (
                          <div
                            key={index}
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr auto",
                              gap: "10px",
                              alignItems: "center",
                            }}
                          >
                            <input
                              type="text"
                              placeholder="ID do Produto na Kiwify (ex: a1b2c3d4)"
                              value={item.kiwifyProductId}
                              onChange={(e) =>
                                handleAtualizarMapeamento(
                                  index,
                                  "kiwifyProductId",
                                  e.target.value
                                )
                              }
                            />

                            <select
                              value={item.courseId}
                              onChange={(e) =>
                                handleAtualizarMapeamento(index, "courseId", e.target.value)
                              }
                            >
                              <option value="">Selecione o curso...</option>
                              {cursosDisponiveis.map((curso) => (
                                <option key={curso.id} value={curso.id}>
                                  {curso.title}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => handleRemoverMapeamento(index)}
                              aria-label="Remover vínculo de produto"
                              style={{
                                minWidth: "42px",
                                height: "42px",
                                padding: "0",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#ef4444",
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}