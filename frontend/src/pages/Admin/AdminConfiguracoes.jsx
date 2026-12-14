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
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { adminService } from "../../services/adminService";
import api from "../../services/api";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import ImageUploader from "../../components/ImageUploader";
import "./AdminConfiguracoes.css";

function normalizeResourceUrl(rawUrl) {
  const clean = (rawUrl || "").trim();
  if (!clean) return "";
  if (clean.startsWith("/") || /^https?:\/\//i.test(clean)) return clean;
  return `https://${clean}`;
}

const CONFIG_TABS = [
  { id: "geral", label: "Geral e Segurança", icon: Globe },
  { id: "aluno", label: "Bônus e Grupo VIP", icon: Gift },
  { id: "emails", label: "Comunicação e E-mail", icon: Mail },
  { id: "kiwify", label: "Integração Kiwify", icon: CreditCard },
];

export default function AdminConfiguracoes() {
  const { temaEscuro } = useAuth();
  const [abaAtiva, setAbaAtiva] = useState("geral");

  // Estados gerais
  const [logoUrl, setLogoUrl] = useState("");
  const [bloquearAcessosSimultaneos, setBloquearAcessosSimultaneos] = useState(true);
  const [bloquearCapturas, setBloquearCapturas] = useState(false);
  const [emailSuporte, setEmailSuporte] = useState("suporte@absolutemobile.com.br");
  const [boasVindasEmail, setBoasVindasEmail] = useState(true);

  // Estados Módulo Bônus Exclusivo (Google Drive + Capa)
  const [bonusTitle, setBonusTitle] = useState("");
  const [bonusDescription, setBonusDescription] = useState("");
  const [bonusCoverUrl, setBonusCoverUrl] = useState("");
  const [bonusUrl, setBonusUrl] = useState("");

  // Estados Grupo VIP
  const [vipGroupTitle, setVipGroupTitle] = useState("");
  const [vipGroupDescription, setVipGroupDescription] = useState("");
  const [vipGroupUrl, setVipGroupUrl] = useState("");

  // Estados Integração Kiwify
  const [kiwifyEnabled, setKiwifyEnabled] = useState(false);
  const [kiwifyWebhookToken, setKiwifyWebhookToken] = useState("");
  const [kiwifyClientId, setKiwifyClientId] = useState("");
  const [kiwifyClientSecret, setKiwifyClientSecret] = useState("");
  const [kiwifyAutoCreateUser, setKiwifyAutoCreateUser] = useState(true);
  const [kiwifyRevokeOnRefund, setKiwifyRevokeOnRefund] = useState(true);
  const [kiwifyProductMap, setKiwifyProductMap] = useState([]);

  // Estados SMTP (Brevo)
  const [smtpEnabled, setSmtpEnabled] = useState(true);
  const [smtpHost, setSmtpHost] = useState("smtp-relay.brevo.com");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [smtpFromEmail, setSmtpFromEmail] = useState("");
  const [smtpFromName, setSmtpFromName] = useState("ABSOLUTE MOBILE");

  // Estados auxiliares de UI
  const [cursosDisponiveis, setCursosDisponiveis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [copiadoUrl, setCopiadoUrl] = useState(false);
  const [mostrarTokens, setMostrarTokens] = useState({
    kiwifyToken: false,
    kiwifySecret: false,
    smtpPass: false,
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

        // Módulo Bônus (Google Drive + Capa)
        setBonusTitle(data.bonusTitle || "");
        setBonusDescription(data.bonusDescription || "");
        setBonusCoverUrl(data.bonusCoverUrl || "");
        setBonusUrl(data.bonusUrl || "");

        // Grupo VIP
        setVipGroupTitle(data.vipGroupTitle || "");
        setVipGroupDescription(data.vipGroupDescription || "");
        setVipGroupUrl(data.vipGroupUrl || "");

        // Kiwify
        setKiwifyEnabled(Boolean(data.kiwifyEnabled));
        setKiwifyWebhookToken(data.kiwifyWebhookToken || "");
        setKiwifyClientId(data.kiwifyClientId || "");
        setKiwifyClientSecret(data.kiwifyClientSecret || "");
        setKiwifyAutoCreateUser(data.kiwifyAutoCreateUser !== false);
        setKiwifyRevokeOnRefund(data.kiwifyRevokeOnRefund !== false);
        setKiwifyProductMap(Array.isArray(data.kiwifyProductMap) ? data.kiwifyProductMap : []);

        // Brevo SMTP (com fallback para chaves legadas)
        const enabledFlag =
          data.smtpEnabled !== undefined
            ? data.smtpEnabled
            : data.brevoEnabled !== undefined
            ? data.brevoEnabled
            : data.resendEnabled;
        setSmtpEnabled(enabledFlag !== false);
        setSmtpHost(data.smtpHost || "smtp-relay.brevo.com");
        setSmtpPort(String(data.smtpPort || "587"));
        setSmtpUser(data.smtpUser || "");

        const savedKey = data.smtpPass || data.brevoApiKey || data.resendApiKey || "";
        setSmtpPass(savedKey.startsWith("re_") ? "" : savedKey);

        const savedFrom =
          data.smtpFromEmail || data.brevoFromEmail || data.resendFromEmail || "";
        setSmtpFromEmail(savedFrom.endsWith("@resend.dev") ? "" : savedFrom);

        setSmtpFromName(
          data.smtpFromName || data.brevoFromName || data.resendFromName || "ABSOLUTE MOBILE"
        );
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

  const handleTabKeyDown = (e, currentIndex) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const nextIndex = (currentIndex + 1) % CONFIG_TABS.length;
      setAbaAtiva(CONFIG_TABS[nextIndex].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prevIndex = (currentIndex - 1 + CONFIG_TABS.length) % CONFIG_TABS.length;
      setAbaAtiva(CONFIG_TABS[prevIndex].id);
    }
  };

  const handleSalvar = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailSuporte.trim() || !emailRegex.test(emailSuporte.trim())) {
      setAbaAtiva("emails");
      return toast.error("Por favor, insira um endereço de e-mail de suporte válido.");
    }

    if (smtpEnabled && smtpFromEmail.trim() && !emailRegex.test(smtpFromEmail.trim())) {
      setAbaAtiva("emails");
      return toast.error("Por favor, insira um e-mail remetente válido.");
    }

    const normalizedBonusUrl = normalizeResourceUrl(bonusUrl);
    const normalizedBonusCover = normalizeResourceUrl(bonusCoverUrl);
    const normalizedVipUrl = normalizeResourceUrl(vipGroupUrl);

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

        // Módulo Bônus Exclusivo (Google Drive + Capa)
        bonusTitle: bonusTitle.trim(),
        bonusDescription: bonusDescription.trim(),
        bonusCoverUrl: normalizedBonusCover,
        bonusUrl: normalizedBonusUrl,

        // Grupo VIP
        vipGroupTitle: vipGroupTitle.trim(),
        vipGroupDescription: vipGroupDescription.trim(),
        vipGroupUrl: normalizedVipUrl,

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

        // Brevo SMTP
        smtpEnabled: Boolean(smtpEnabled),
        smtpHost: smtpHost.trim() || "smtp-relay.brevo.com",
        smtpPort: Number(smtpPort) || 587,
        smtpUser: smtpUser.trim(),
        smtpPass: smtpPass.trim(),
        smtpFromEmail: smtpFromEmail.trim(),
        smtpFromName: smtpFromName.trim(),

        // Aliases de compatibilidade com backend
        brevoEnabled: Boolean(smtpEnabled),
        brevoApiKey: smtpPass.trim(),
        brevoFromEmail: smtpFromEmail.trim(),
        brevoFromName: smtpFromName.trim(),
        resendEnabled: Boolean(smtpEnabled),
        resendApiKey: smtpPass.trim(),
        resendFromEmail: smtpFromEmail.trim(),
        resendFromName: smtpFromName.trim(),
      };

      const res = await adminService.salvarConfiguracoes(payload);

      if (res) {
        if (res.bonusTitle !== undefined) setBonusTitle(res.bonusTitle || "");
        if (res.bonusDescription !== undefined) setBonusDescription(res.bonusDescription || "");
        if (res.bonusCoverUrl !== undefined) setBonusCoverUrl(res.bonusCoverUrl || "");
        if (res.bonusUrl !== undefined) setBonusUrl(res.bonusUrl || "");
        if (res.vipGroupTitle !== undefined) setVipGroupTitle(res.vipGroupTitle || "");
        if (res.vipGroupDescription !== undefined) setVipGroupDescription(res.vipGroupDescription || "");
        if (res.vipGroupUrl !== undefined) setVipGroupUrl(res.vipGroupUrl || "");
        if (res.kiwifyWebhookToken !== undefined) setKiwifyWebhookToken(res.kiwifyWebhookToken);
        if (res.kiwifyClientSecret !== undefined) setKiwifyClientSecret(res.kiwifyClientSecret);
        if (res.smtpPass !== undefined || res.brevoApiKey !== undefined || res.resendApiKey !== undefined) {
          setSmtpPass(res.smtpPass ?? res.brevoApiKey ?? res.resendApiKey ?? "");
        }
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
              Gerencie identidade visual, módulo bônus, grupo VIP, segurança, e-mails e integração com a Kiwify.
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
            {/* BARRA DE ABAS */}
            <div
              className="config-tabs-bar glass-card"
              role="tablist"
              aria-label="Seções de configurações"
            >
              {CONFIG_TABS.map((tab, index) => {
                const Icon = tab.icon;
                const isSelected = abaAtiva === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    className={`config-tab-btn ${isSelected ? "active" : ""}`}
                    onClick={() => setAbaAtiva(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ABA 1: GERAL E SEGURANÇA */}
            {abaAtiva === "geral" && (
              <div
                id="panel-geral"
                role="tabpanel"
                aria-labelledby="tab-geral"
                className="settings-grid tab-panel-fade"
              >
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
              </div>
            )}

            {/* ABA 2: BÔNUS E GRUPO VIP */}
            {abaAtiva === "aluno" && (
              <div
                id="panel-aluno"
                role="tabpanel"
                aria-labelledby="tab-aluno"
                className="settings-grid tab-panel-fade"
              >
                {/* GRUPO VIP DOS ALUNOS */}
                <section
                  className="settings-card settings-card-wide glass-card"
                  aria-labelledby="heading-vip-group"
                >
                  <div className="settings-card-header">
                    <div className="settings-icon-badge" aria-hidden="true">
                      <Users size={18} />
                    </div>
                    <h2 id="heading-vip-group">Grupo VIP dos Alunos</h2>
                  </div>
                  <div className="settings-form">
                    <div className="input-group">
                      <label htmlFor="vip-url-input">
                        Link de Convite do Grupo VIP (WhatsApp, Telegram ou Discord)
                      </label>
                      <input
                        id="vip-url-input"
                        type="url"
                        placeholder="https://chat.whatsapp.com/..."
                        value={vipGroupUrl}
                        onChange={(e) => setVipGroupUrl(e.target.value)}
                      />
                    </div>

                    <div className="settings-two-col">
                      <div className="input-group">
                        <label htmlFor="vip-title-input">
                          Título do Card no Painel do Aluno
                        </label>
                        <input
                          id="vip-title-input"
                          type="text"
                          placeholder="Ex: Grupo VIP & Comunidade Oficial"
                          value={vipGroupTitle}
                          onChange={(e) => setVipGroupTitle(e.target.value)}
                        />
                      </div>

                      <div className="input-group">
                        <label htmlFor="vip-desc-input">
                          Descrição do Card VIP
                        </label>
                        <input
                          id="vip-desc-input"
                          type="text"
                          placeholder="Ex: Tire dúvidas, faça networking e receba feedbacks exclusivos da turma."
                          value={vipGroupDescription}
                          onChange={(e) => setVipGroupDescription(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* MÓDULO BÔNUS EXCLUSIVO (GOOGLE DRIVE + CAPA) */}
                <section
                  className="settings-card settings-card-wide glass-card"
                  aria-labelledby="heading-bonus"
                >
                  <div className="settings-card-header">
                    <div className="settings-icon-badge" aria-hidden="true">
                      <Gift size={18} />
                    </div>
                    <h2 id="heading-bonus">Módulo Bônus Exclusivo (Google Drive + Capa)</h2>
                  </div>

                  <div className="settings-bonus-layout">
                    <div>
                      <ImageUploader
                        label="Capa do Módulo Bônus (Tela Inicial e Painel do Aluno)"
                        value={bonusCoverUrl}
                        onChange={setBonusCoverUrl}
                        aspectRatio="16/9"
                        objectFit="cover"
                        placeholder="https://..."
                        helperText="Imagem de capa exibida no card do Módulo Bônus na vitrine e na área do aluno (16:9)"
                        maxSizeMB={5}
                      />
                    </div>

                    <div className="settings-bonus-fields">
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
                          Título do Módulo Bônus
                        </label>
                        <input
                          id="bonus-title-input"
                          type="text"
                          placeholder="Ex: Módulo Bônus • Pack de LUTs, Imagens e Elementos"
                          value={bonusTitle}
                          onChange={(e) => setBonusTitle(e.target.value)}
                        />
                      </div>

                      <div className="input-group">
                        <label htmlFor="bonus-desc-input">
                          Descrição do Módulo Bônus
                        </label>
                        <input
                          id="bonus-desc-input"
                          type="text"
                          placeholder="Ex: Acesse a pasta oficial no Google Drive com presets, overlays, trilhas e materiais extras."
                          value={bonusDescription}
                          onChange={(e) => setBonusDescription(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* ABA 3: COMUNICAÇÃO E E-MAIL */}
            {abaAtiva === "emails" && (
              <div
                id="panel-emails"
                role="tabpanel"
                aria-labelledby="tab-emails"
                className="settings-grid tab-panel-fade"
              >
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

                {/* DISPARO DE E-MAILS (BREVO SMTP) */}
                <section
                  className="settings-card glass-card"
                  aria-labelledby="heading-brevo"
                >
                  <div className="settings-card-header">
                    <div className="settings-icon-badge" aria-hidden="true">
                      <Mail size={18} />
                    </div>
                    <h2 id="heading-brevo">Serviço de E-mail (Brevo SMTP)</h2>
                  </div>
                  <div className="settings-form">
                    <div className="checkbox-group">
                      <input
                        type="checkbox"
                        id="check-smtp-enabled"
                        checked={smtpEnabled}
                        onChange={(e) => setSmtpEnabled(e.target.checked)}
                      />
                      <div className="checkbox-label-block">
                        <label htmlFor="check-smtp-enabled">
                          Ativar envio transacional via SMTP (Brevo)
                        </label>
                        <span>
                          Utilizado para envio de senha provisória, boas-vindas e recuperação de acesso.
                        </span>
                      </div>
                    </div>

                    <div className="settings-two-col">
                      <div className="input-group">
                        <label htmlFor="smtp-host">Servidor SMTP</label>
                        <input
                          id="smtp-host"
                          type="text"
                          placeholder="smtp-relay.brevo.com"
                          value={smtpHost}
                          onChange={(e) => setSmtpHost(e.target.value)}
                        />
                      </div>

                      <div className="input-group">
                        <label htmlFor="smtp-port">Porta SMTP</label>
                        <input
                          id="smtp-port"
                          type="number"
                          placeholder="587"
                          value={smtpPort}
                          onChange={(e) => setSmtpPort(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="input-group">
                      <label htmlFor="smtp-user">Login / Usuário SMTP da Brevo</label>
                      <input
                        id="smtp-user"
                        type="text"
                        placeholder="Ex: xxxxx@smtp-brevo.com ou e-mail da conta"
                        value={smtpUser}
                        onChange={(e) => setSmtpUser(e.target.value)}
                      />
                    </div>

                    <div className="input-group">
                      <label htmlFor="smtp-pass">Chave SMTP (BREVO_SMTP_KEY)</label>
                      <div className="input-with-action">
                        <input
                          id="smtp-pass"
                          type={mostrarTokens.smtpPass ? "text" : "password"}
                          placeholder="xsmtpsib-xxxxxxxxxxxxxxxxxxxxxxxx"
                          value={smtpPass}
                          onChange={(e) => setSmtpPass(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn-secondary btn-icon-only"
                          onClick={() =>
                            setMostrarTokens((prev) => ({ ...prev, smtpPass: !prev.smtpPass }))
                          }
                          aria-label={mostrarTokens.smtpPass ? "Ocultar chave" : "Mostrar chave"}
                        >
                          {mostrarTokens.smtpPass ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div className="settings-two-col">
                      <div className="input-group">
                        <label htmlFor="smtp-from-name">Nome do Remetente</label>
                        <input
                          id="smtp-from-name"
                          type="text"
                          placeholder="ABSOLUTE MOBILE"
                          value={smtpFromName}
                          onChange={(e) => setSmtpFromName(e.target.value)}
                        />
                      </div>

                      <div className="input-group">
                        <label htmlFor="smtp-from-email">E-mail Remetente Verificado</label>
                        <input
                          id="smtp-from-email"
                          type="email"
                          placeholder="gustavomesseder2@gmail.com"
                          value={smtpFromEmail}
                          onChange={(e) => setSmtpFromEmail(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* ABA 4: INTEGRAÇÃO KIWIFY */}
            {abaAtiva === "kiwify" && (
              <div
                id="panel-kiwify"
                role="tabpanel"
                aria-labelledby="tab-kiwify"
                className="settings-grid tab-panel-fade"
              >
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
                      <div className="input-with-action">
                        <input
                          id="kiwify-webhook-url"
                          type="text"
                          readOnly
                          value={webhookUrl}
                          style={{ opacity: 0.9, cursor: "text" }}
                        />
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={handleCopiarWebhook}
                          style={{ padding: "0 16px" }}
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
                      <div className="input-with-action">
                        <input
                          id="kiwify-webhook-token"
                          type={mostrarTokens.kiwifyToken ? "text" : "password"}
                          placeholder="Cole aqui o token gerado na Kiwify"
                          value={kiwifyWebhookToken}
                          onChange={(e) => setKiwifyWebhookToken(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn-secondary btn-icon-only"
                          onClick={() =>
                            setMostrarTokens((prev) => ({
                              ...prev,
                              kiwifyToken: !prev.kiwifyToken,
                            }))
                          }
                          aria-label={mostrarTokens.kiwifyToken ? "Ocultar token" : "Mostrar token"}
                        >
                          {mostrarTokens.kiwifyToken ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div className="settings-two-col">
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
                        <div className="input-with-action">
                          <input
                            id="kiwify-client-secret"
                            type={mostrarTokens.kiwifySecret ? "text" : "password"}
                            placeholder="client_secret_..."
                            value={kiwifyClientSecret}
                            onChange={(e) => setKiwifyClientSecret(e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn-secondary btn-icon-only"
                            onClick={() =>
                              setMostrarTokens((prev) => ({
                                ...prev,
                                kiwifySecret: !prev.kiwifySecret,
                              }))
                            }
                            aria-label={
                              mostrarTokens.kiwifySecret ? "Ocultar secret" : "Mostrar secret"
                            }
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
                      <div className="kiwify-map-header">
                        <label style={{ margin: 0 }}>
                          Vincular Produtos da Kiwify aos Cursos da Plataforma
                        </label>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={handleAdicionarMapeamento}
                          style={{ padding: "8px 14px", fontSize: "13px" }}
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
                        <div className="kiwify-map-list">
                          {kiwifyProductMap.map((item, index) => (
                            <div key={index} className="kiwify-map-row">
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
            )}
          </form>
        )}
      </main>
    </div>
  );
}