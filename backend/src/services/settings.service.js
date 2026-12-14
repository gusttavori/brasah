import { prisma } from '../config/prisma.js';

const DEFAULT_SETTINGS = {
  id: 'default',
  logoUrl: '',
  supportEmail: 'suporte@absolutemobile.com.br',
  blockSimultaneousLogin: true,
  preventScreenCapture: false,
  sendWelcomeEmail: true,
  // Kiwify
  kiwifyEnabled: false,
  kiwifyWebhookToken: process.env.KIWIFY_WEBHOOK_TOKEN || '',
  kiwifyClientId: '',
  kiwifyClientSecret: '',
  kiwifyProductMap: [],
  kiwifyAutoCreateUser: true,
  kiwifyRevokeOnRefund: true,
  // SMTP / Brevo
  smtpEnabled: true,
  smtpHost: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || process.env.BREVO_SMTP_KEY || process.env.RESEND_API_KEY || '',
  smtpFromEmail: process.env.SMTP_FROM_EMAIL || '',
  smtpFromName: 'ABSOLUTE MOBILE',
  // Legado / Compatibilidade
  resendEnabled: true,
  resendApiKey: process.env.SMTP_PASS || process.env.BREVO_SMTP_KEY || process.env.RESEND_API_KEY || '',
  resendFromEmail: process.env.SMTP_FROM_EMAIL || 'acesso@absolutemobile.com.br',
  resendFromName: 'ABSOLUTE MOBILE',
};

const maskSecret = (value) => {
  if (!value || typeof value !== 'string') return '';
  if (value.length <= 8) return '••••••••';
  return `${value.slice(0, 4)}••••••••${value.slice(-4)}`;
};

const isMaskedValue = (value) => {
  return typeof value === 'string' && value.includes('••••');
};

const normalizeProductMap = (map) => {
  if (Array.isArray(map)) return map;
  if (map && typeof map === 'object') {
    return Object.entries(map).map(([kiwifyProductId, courseId]) => ({
      kiwifyProductId,
      courseId,
    }));
  }
  return [];
};

const formatSettingsResponse = (settings, { includeSecrets = false } = {}) => {
  const rawKiwifyToken = settings.kiwifyWebhookToken ?? process.env.KIWIFY_WEBHOOK_TOKEN ?? '';
  const rawKiwifySecret = settings.kiwifyClientSecret ?? '';

  const rawSmtpPass =
    settings.smtpPass ||
    settings.resendApiKey ||
    process.env.SMTP_PASS ||
    process.env.BREVO_SMTP_KEY ||
    process.env.RESEND_API_KEY ||
    '';

  const rawSmtpUser = settings.smtpUser || process.env.SMTP_USER || '';
  const rawSmtpHost = settings.smtpHost || process.env.SMTP_HOST || 'smtp-relay.brevo.com';
  const rawSmtpPort = Number(settings.smtpPort || process.env.SMTP_PORT || 587);

  const rawFromEmail =
    settings.smtpFromEmail ||
    settings.resendFromEmail ||
    process.env.SMTP_FROM_EMAIL ||
    '';

  const rawFromName =
    settings.smtpFromName ||
    settings.resendFromName ||
    'ABSOLUTE MOBILE';

  const isMailEnabled =
    settings.smtpEnabled !== undefined
      ? Boolean(settings.smtpEnabled)
      : settings.resendEnabled !== false;

  const formattedPass = includeSecrets ? rawSmtpPass : maskSecret(rawSmtpPass);

  return {
    id: settings.id || 'default',
    logoUrl: settings.logoUrl || '',
    supportEmail: settings.supportEmail || 'suporte@absolutemobile.com.br',
    blockSimultaneousLogin: settings.blockSimultaneousLogin !== false,
    preventScreenCapture: !!settings.preventScreenCapture,
    sendWelcomeEmail: settings.sendWelcomeEmail !== false,

    // Aliases PT-BR existentes
    emailSuporte: settings.supportEmail || 'suporte@absolutemobile.com.br',
    bloquearAcessosSimultaneos: settings.blockSimultaneousLogin !== false,
    bloquearCapturas: !!settings.preventScreenCapture,
    boasVindasEmail: settings.sendWelcomeEmail !== false,

    // Kiwify
    kiwifyEnabled: Boolean(settings.kiwifyEnabled),
    kiwifyWebhookToken: includeSecrets ? rawKiwifyToken : maskSecret(rawKiwifyToken),
    hasKiwifyWebhookToken: Boolean(rawKiwifyToken),
    kiwifyClientId: settings.kiwifyClientId || '',
    kiwifyClientSecret: includeSecrets ? rawKiwifySecret : maskSecret(rawKiwifySecret),
    hasKiwifyClientSecret: Boolean(rawKiwifySecret),
    kiwifyProductMap: normalizeProductMap(settings.kiwifyProductMap),
    kiwifyAutoCreateUser: settings.kiwifyAutoCreateUser !== false,
    kiwifyRevokeOnRefund: settings.kiwifyRevokeOnRefund !== false,

    // SMTP / Brevo
    smtpEnabled: isMailEnabled,
    smtpHost: rawSmtpHost,
    smtpPort: rawSmtpPort,
    smtpUser: rawSmtpUser,
    smtpPass: formattedPass,
    hasSmtpPass: Boolean(rawSmtpPass),
    smtpFromEmail: rawFromEmail,
    smtpFromName: rawFromName,

    // Aliases Brevo / Resend (compatibilidade com serviços internos)
    brevoEnabled: isMailEnabled,
    brevoApiKey: formattedPass,
    brevoFromEmail: rawFromEmail,
    brevoFromName: rawFromName,
    resendEnabled: isMailEnabled,
    resendApiKey: formattedPass,
    hasResendApiKey: Boolean(rawSmtpPass),
    resendFromEmail: rawFromEmail,
    resendFromName: rawFromName,
  };
};

// Consulta pública — expõe EXCLUSIVAMENTE logoUrl e supportEmail para o frontend deslogado
export const getPublicSettings = async () => {
  try {
    const settings = await prisma.platformSettings.findUnique({
      where: { id: 'default' },
      select: {
        logoUrl: true,
        supportEmail: true,
      },
    });

    return {
      logoUrl: settings?.logoUrl || '',
      supportEmail: settings?.supportEmail || 'suporte@absolutemobile.com.br',
    };
  } catch (error) {
    console.warn('Falha ao buscar configurações públicas, usando fallback padrão:', error.message);
    return {
      logoUrl: DEFAULT_SETTINGS.logoUrl,
      supportEmail: DEFAULT_SETTINGS.supportEmail,
    };
  }
};

// Uso interno no Backend (Webhooks e Envio de E-mail) — retorna chaves puras
export const getRawSystemSettings = async () => {
  try {
    let settings = await prisma.platformSettings.findUnique({
      where: { id: 'default' },
    });

    if (!settings) {
      settings = await prisma.platformSettings.create({
        data: DEFAULT_SETTINGS,
      });
    }

    return formatSettingsResponse(settings, { includeSecrets: true });
  } catch (error) {
    console.warn('Falha ao buscar configurações brutas, usando fallback:', error.message);
    return formatSettingsResponse(DEFAULT_SETTINGS, { includeSecrets: true });
  }
};

// Uso na API do Painel Admin — retorna chaves mascaradas
export const getSystemSettings = async () => {
  try {
    let settings = await prisma.platformSettings.findUnique({
      where: { id: 'default' },
    });

    if (!settings) {
      settings = await prisma.platformSettings.create({
        data: DEFAULT_SETTINGS,
      });
    }

    return formatSettingsResponse(settings, { includeSecrets: false });
  } catch (error) {
    console.warn('PlatformSettings model query failed, attempting fallback:', error.message);
    try {
      const records = await prisma.systemSetting.findMany();
      const settings = { ...DEFAULT_SETTINGS };
      records.forEach((record) => {
        try {
          settings[record.key] = JSON.parse(record.value);
        } catch {
          settings[record.key] = record.value;
        }
      });
      return formatSettingsResponse(settings, { includeSecrets: false });
    } catch {
      return formatSettingsResponse(DEFAULT_SETTINGS, { includeSecrets: false });
    }
  }
};

export const updateSystemSettings = async (data) => {
  const supportEmail = data.supportEmail !== undefined ? data.supportEmail : data.emailSuporte;
  const blockSimultaneousLogin =
    data.blockSimultaneousLogin !== undefined
      ? data.blockSimultaneousLogin
      : data.bloquearAcessosSimultaneos;
  const preventScreenCapture =
    data.preventScreenCapture !== undefined
      ? data.preventScreenCapture
      : data.bloquearCapturas;
  const sendWelcomeEmail =
    data.sendWelcomeEmail !== undefined
      ? data.sendWelcomeEmail
      : data.boasVindasEmail;

  const updatePayload = {};

  if (data.logoUrl !== undefined) updatePayload.logoUrl = data.logoUrl;
  if (supportEmail !== undefined) updatePayload.supportEmail = supportEmail;
  if (blockSimultaneousLogin !== undefined) {
    updatePayload.blockSimultaneousLogin = Boolean(blockSimultaneousLogin);
  }
  if (preventScreenCapture !== undefined) {
    updatePayload.preventScreenCapture = Boolean(preventScreenCapture);
  }
  if (sendWelcomeEmail !== undefined) {
    updatePayload.sendWelcomeEmail = Boolean(sendWelcomeEmail);
  }

  // Kiwify
  if (data.kiwifyEnabled !== undefined) updatePayload.kiwifyEnabled = Boolean(data.kiwifyEnabled);
  if (data.kiwifyClientId !== undefined) updatePayload.kiwifyClientId = data.kiwifyClientId;
  if (data.kiwifyAutoCreateUser !== undefined) {
    updatePayload.kiwifyAutoCreateUser = Boolean(data.kiwifyAutoCreateUser);
  }
  if (data.kiwifyRevokeOnRefund !== undefined) {
    updatePayload.kiwifyRevokeOnRefund = Boolean(data.kiwifyRevokeOnRefund);
  }

  if (data.kiwifyProductMap !== undefined) {
    updatePayload.kiwifyProductMap = normalizeProductMap(data.kiwifyProductMap);
  }

  // Só sobrescreve segredos se o admin digitou um valor novo (ignora valores mascarados)
  if (data.kiwifyWebhookToken !== undefined && !isMaskedValue(data.kiwifyWebhookToken)) {
    updatePayload.kiwifyWebhookToken = data.kiwifyWebhookToken.trim();
  }
  if (data.kiwifyClientSecret !== undefined && !isMaskedValue(data.kiwifyClientSecret)) {
    updatePayload.kiwifyClientSecret = data.kiwifyClientSecret.trim();
  }

  // SMTP / Brevo (mantendo aliases legados sincronizados)
  const resolvedMailEnabled =
    data.smtpEnabled !== undefined
      ? Boolean(data.smtpEnabled)
      : data.brevoEnabled !== undefined
      ? Boolean(data.brevoEnabled)
      : data.resendEnabled !== undefined
      ? Boolean(data.resendEnabled)
      : undefined;

  if (resolvedMailEnabled !== undefined) {
    updatePayload.smtpEnabled = resolvedMailEnabled;
    updatePayload.resendEnabled = resolvedMailEnabled;
  }

  if (data.smtpHost !== undefined && String(data.smtpHost).trim()) {
    updatePayload.smtpHost = String(data.smtpHost).trim();
  }

  if (data.smtpPort !== undefined && data.smtpPort !== '' && !Number.isNaN(Number(data.smtpPort))) {
    updatePayload.smtpPort = Number(data.smtpPort);
  }

  if (data.smtpUser !== undefined) {
    updatePayload.smtpUser = String(data.smtpUser).trim();
  }

  const rawSecret = data.smtpPass ?? data.brevoApiKey ?? data.resendApiKey;
  if (rawSecret !== undefined && !isMaskedValue(rawSecret)) {
    const cleanSecret = String(rawSecret).trim();
    updatePayload.smtpPass = cleanSecret;
    updatePayload.resendApiKey = cleanSecret;
  }

  const rawFromEmail = data.smtpFromEmail ?? data.brevoFromEmail ?? data.resendFromEmail;
  if (rawFromEmail !== undefined) {
    const cleanEmail = String(rawFromEmail).trim();
    updatePayload.smtpFromEmail = cleanEmail;
    updatePayload.resendFromEmail = cleanEmail;
  }

  const rawFromName = data.smtpFromName ?? data.brevoFromName ?? data.resendFromName;
  if (rawFromName !== undefined) {
    const cleanName = String(rawFromName).trim();
    updatePayload.smtpFromName = cleanName;
    updatePayload.resendFromName = cleanName;
  }

  try {
    const updated = await prisma.platformSettings.upsert({
      where: { id: 'default' },
      update: updatePayload,
      create: {
        id: 'default',
        ...DEFAULT_SETTINGS,
        ...updatePayload,
      },
    });

    return formatSettingsResponse(updated, { includeSecrets: false });
  } catch (error) {
    console.warn('Upsert on PlatformSettings failed, saving fallback:', error.message);
    for (const [key, value] of Object.entries(updatePayload)) {
      try {
        await prisma.systemSetting.upsert({
          where: { key },
          update: { value: JSON.stringify(value) },
          create: { key, value: JSON.stringify(value) },
        });
      } catch {
        // Ignora erro individual no fallback
      }
    }
    return formatSettingsResponse({ ...DEFAULT_SETTINGS, ...updatePayload }, { includeSecrets: false });
  }
};