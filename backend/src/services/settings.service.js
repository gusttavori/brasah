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
  // Resend
  resendEnabled: true,
  resendApiKey: process.env.RESEND_API_KEY || '',
  resendFromEmail: 'acesso@absolutemobile.com.br',
  resendFromName: 'ABSOLUTE MOBILE'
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
      courseId
    }));
  }
  return [];
};

const formatSettingsResponse = (settings, { includeSecrets = false } = {}) => {
  const rawKiwifyToken = settings.kiwifyWebhookToken ?? process.env.KIWIFY_WEBHOOK_TOKEN ?? '';
  const rawKiwifySecret = settings.kiwifyClientSecret ?? '';
  const rawResendKey = settings.resendApiKey ?? process.env.RESEND_API_KEY ?? '';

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

    // Resend
    resendEnabled: settings.resendEnabled !== false,
    resendApiKey: includeSecrets ? rawResendKey : maskSecret(rawResendKey),
    hasResendApiKey: Boolean(rawResendKey),
    resendFromEmail: settings.resendFromEmail || 'acesso@absolutemobile.com.br',
    resendFromName: settings.resendFromName || 'ABSOLUTE MOBILE'
  };
};

// Consulta pública — expõe EXCLUSIVAMENTE logoUrl e supportEmail para o frontend deslogado
export const getPublicSettings = async () => {
  try {
    const settings = await prisma.platformSettings.findUnique({
      where: { id: 'default' },
      select: {
        logoUrl: true,
        supportEmail: true
      }
    });

    return {
      logoUrl: settings?.logoUrl || '',
      supportEmail: settings?.supportEmail || 'suporte@absolutemobile.com.br'
    };
  } catch (error) {
    console.warn('Falha ao buscar configurações públicas, usando fallback padrão:', error.message);
    return {
      logoUrl: DEFAULT_SETTINGS.logoUrl,
      supportEmail: DEFAULT_SETTINGS.supportEmail
    };
  }
};

// Uso interno no Backend (Webhooks e Envio de E-mail) — retorna chaves puras
export const getRawSystemSettings = async () => {
  try {
    let settings = await prisma.platformSettings.findUnique({
      where: { id: 'default' }
    });

    if (!settings) {
      settings = await prisma.platformSettings.create({
        data: DEFAULT_SETTINGS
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
      where: { id: 'default' }
    });

    if (!settings) {
      settings = await prisma.platformSettings.create({
        data: DEFAULT_SETTINGS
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
  if (blockSimultaneousLogin !== undefined) updatePayload.blockSimultaneousLogin = Boolean(blockSimultaneousLogin);
  if (preventScreenCapture !== undefined) updatePayload.preventScreenCapture = Boolean(preventScreenCapture);
  if (sendWelcomeEmail !== undefined) updatePayload.sendWelcomeEmail = Boolean(sendWelcomeEmail);

  // Kiwify
  if (data.kiwifyEnabled !== undefined) updatePayload.kiwifyEnabled = Boolean(data.kiwifyEnabled);
  if (data.kiwifyClientId !== undefined) updatePayload.kiwifyClientId = data.kiwifyClientId;
  if (data.kiwifyAutoCreateUser !== undefined) updatePayload.kiwifyAutoCreateUser = Boolean(data.kiwifyAutoCreateUser);
  if (data.kiwifyRevokeOnRefund !== undefined) updatePayload.kiwifyRevokeOnRefund = Boolean(data.kiwifyRevokeOnRefund);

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

  // Resend
  if (data.resendEnabled !== undefined) updatePayload.resendEnabled = Boolean(data.resendEnabled);
  if (data.resendFromEmail !== undefined) updatePayload.resendFromEmail = data.resendFromEmail.trim();
  if (data.resendFromName !== undefined) updatePayload.resendFromName = data.resendFromName.trim();

  if (data.resendApiKey !== undefined && !isMaskedValue(data.resendApiKey)) {
    updatePayload.resendApiKey = data.resendApiKey.trim();
  }

  try {
    const updated = await prisma.platformSettings.upsert({
      where: { id: 'default' },
      update: updatePayload,
      create: {
        id: 'default',
        ...DEFAULT_SETTINGS,
        ...updatePayload
      }
    });

    return formatSettingsResponse(updated, { includeSecrets: false });
  } catch (error) {
    console.warn('Upsert on PlatformSettings failed, saving fallback:', error.message);
    for (const [key, value] of Object.entries(updatePayload)) {
      try {
        await prisma.systemSetting.upsert({
          where: { key },
          update: { value: JSON.stringify(value) },
          create: { key, value: JSON.stringify(value) }
        });
      } catch {
        // Ignora erro individual no fallback
      }
    }
    return formatSettingsResponse({ ...DEFAULT_SETTINGS, ...updatePayload }, { includeSecrets: false });
  }
};