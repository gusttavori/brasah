import * as settingsService from '../services/settings.service.js';
import { catchAsync } from '../utils/catchAsync.js';
import { prisma } from '../config/prisma.js';

const isMaskedSecret = (value) =>
  typeof value === 'string' && value.trim().length > 0 && /^[•*]+$/.test(value.trim());

const normalizeUrl = (rawUrl) => {
  if (rawUrl === undefined) return undefined;
  if (rawUrl === null) return null;
  const trimmed = String(rawUrl).trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const normalizeText = (rawText) => {
  if (rawText === undefined) return undefined;
  if (rawText === null) return null;
  const trimmed = String(rawText).trim();
  return trimmed || null;
};

export const getPublicSettings = catchAsync(async (req, res) => {
  const [publicSettings, platformRow] = await Promise.all([
    settingsService.getPublicSettings(),
    prisma.platformSettings
      .findUnique({
        where: { id: 'default' },
        select: {
          bonusTitle: true,
          bonusDescription: true,
          bonusCoverUrl: true,
          bonusUrl: true,
        },
      })
      .catch(() => null),
  ]);

  res.status(200).json({
    ...publicSettings,
    bonusTitle: platformRow?.bonusTitle || '',
    bonusDescription: platformRow?.bonusDescription || '',
    bonusCoverUrl: platformRow?.bonusCoverUrl || '',
    hasBonus: Boolean(platformRow?.bonusUrl || platformRow?.bonusTitle),
  });
});

export const getSettings = catchAsync(async (req, res) => {
  const [settings, platformRow] = await Promise.all([
    settingsService.getSystemSettings(),
    prisma.platformSettings
      .findUnique({
        where: { id: 'default' },
        select: {
          bonusTitle: true,
          bonusDescription: true,
          bonusCoverUrl: true,
          bonusUrl: true,
          vipGroupTitle: true,
          vipGroupDescription: true,
          vipGroupUrl: true,
        },
      })
      .catch(() => null),
  ]);

  res.status(200).json({
    ...settings,
    bonusTitle: platformRow?.bonusTitle ?? settings?.bonusTitle ?? '',
    bonusDescription: platformRow?.bonusDescription ?? settings?.bonusDescription ?? '',
    bonusCoverUrl: platformRow?.bonusCoverUrl ?? settings?.bonusCoverUrl ?? '',
    bonusUrl: platformRow?.bonusUrl ?? settings?.bonusUrl ?? '',
    vipGroupTitle: platformRow?.vipGroupTitle ?? settings?.vipGroupTitle ?? '',
    vipGroupDescription:
      platformRow?.vipGroupDescription ?? settings?.vipGroupDescription ?? '',
    vipGroupUrl: platformRow?.vipGroupUrl ?? settings?.vipGroupUrl ?? '',
  });
});

export const updateSettings = catchAsync(async (req, res) => {
  const {
    logoUrl,
    supportEmail,
    emailSuporte,
    blockSimultaneousLogin,
    bloquearAcessosSimultaneos,
    preventScreenCapture,
    bloquearCapturas,
    sendWelcomeEmail,
    boasVindasEmail,

    // Módulo Bônus Exclusivo (Google Drive + Capa)
    bonusTitle,
    bonusDescription,
    bonusCoverUrl,
    bonusUrl,

    // Grupo VIP dos Alunos
    vipGroupTitle,
    vipGroupDescription,
    vipGroupUrl,

    // Kiwify
    kiwifyEnabled,
    kiwifyWebhookToken,
    kiwifyClientId,
    kiwifyClientSecret,
    kiwifyAutoCreateUser,
    kiwifyRevokeOnRefund,
    kiwifyProductMap,

    // SMTP / Brevo (novos campos)
    smtpEnabled,
    smtpHost,
    smtpPort,
    smtpUser,
    smtpPass,
    smtpFromEmail,
    smtpFromName,

    // Aliases Brevo / Resend (legado)
    brevoEnabled,
    brevoApiKey,
    brevoFromEmail,
    brevoFromName,
    resendEnabled,
    resendApiKey,
    resendFromEmail,
    resendFromName,
  } = req.body;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const email = (supportEmail || emailSuporte || '').trim();
  if (email && !emailRegex.test(email)) {
    return res.status(400).json({ error: 'O e-mail de suporte fornecido é inválido' });
  }

  const rawFromEmail = smtpFromEmail ?? brevoFromEmail ?? resendFromEmail;
  const fromEmail = typeof rawFromEmail === 'string' ? rawFromEmail.trim() : undefined;
  if (fromEmail && !emailRegex.test(fromEmail)) {
    return res.status(400).json({ error: 'O e-mail remetente fornecido é inválido' });
  }

  const resolvedMailEnabled =
    smtpEnabled !== undefined
      ? Boolean(smtpEnabled)
      : brevoEnabled !== undefined
      ? Boolean(brevoEnabled)
      : resendEnabled !== undefined
      ? Boolean(resendEnabled)
      : undefined;

  const rawMailSecret = smtpPass ?? brevoApiKey ?? resendApiKey;
  const validMailSecret =
    typeof rawMailSecret === 'string' && !isMaskedSecret(rawMailSecret)
      ? rawMailSecret.trim()
      : undefined;

  const rawFromName = smtpFromName ?? brevoFromName ?? resendFromName;
  const fromName = typeof rawFromName === 'string' ? rawFromName.trim() : undefined;

  const parsedPort =
    smtpPort !== undefined && smtpPort !== '' && !Number.isNaN(Number(smtpPort))
      ? Number(smtpPort)
      : undefined;

  const normalizedBonusTitle = normalizeText(bonusTitle);
  const normalizedBonusDescription = normalizeText(bonusDescription);
  const normalizedBonusCoverUrl = normalizeUrl(bonusCoverUrl);
  const normalizedBonusUrl = normalizeUrl(bonusUrl);

  const normalizedVipGroupTitle = normalizeText(vipGroupTitle);
  const normalizedVipGroupDescription = normalizeText(vipGroupDescription);
  const normalizedVipGroupUrl = normalizeUrl(vipGroupUrl);

  const payload = {
    logoUrl: typeof logoUrl === 'string' ? logoUrl.trim() : undefined,
    supportEmail: email || undefined,
    emailSuporte: email || undefined,
    blockSimultaneousLogin:
      blockSimultaneousLogin !== undefined
        ? Boolean(blockSimultaneousLogin)
        : bloquearAcessosSimultaneos !== undefined
        ? Boolean(bloquearAcessosSimultaneos)
        : undefined,
    preventScreenCapture:
      preventScreenCapture !== undefined
        ? Boolean(preventScreenCapture)
        : bloquearCapturas !== undefined
        ? Boolean(bloquearCapturas)
        : undefined,
    sendWelcomeEmail:
      sendWelcomeEmail !== undefined
        ? Boolean(sendWelcomeEmail)
        : boasVindasEmail !== undefined
        ? Boolean(boasVindasEmail)
        : undefined,

    // Módulo Bônus Exclusivo
    ...(normalizedBonusTitle !== undefined && { bonusTitle: normalizedBonusTitle }),
    ...(normalizedBonusDescription !== undefined && {
      bonusDescription: normalizedBonusDescription,
    }),
    ...(normalizedBonusCoverUrl !== undefined && {
      bonusCoverUrl: normalizedBonusCoverUrl,
    }),
    ...(normalizedBonusUrl !== undefined && { bonusUrl: normalizedBonusUrl }),

    // Grupo VIP
    ...(normalizedVipGroupTitle !== undefined && {
      vipGroupTitle: normalizedVipGroupTitle,
    }),
    ...(normalizedVipGroupDescription !== undefined && {
      vipGroupDescription: normalizedVipGroupDescription,
    }),
    ...(normalizedVipGroupUrl !== undefined && { vipGroupUrl: normalizedVipGroupUrl }),

    // Kiwify
    ...(kiwifyEnabled !== undefined && { kiwifyEnabled: Boolean(kiwifyEnabled) }),
    ...(typeof kiwifyWebhookToken === 'string' &&
      !isMaskedSecret(kiwifyWebhookToken) && {
        kiwifyWebhookToken: kiwifyWebhookToken.trim(),
      }),
    ...(typeof kiwifyClientId === 'string' && { kiwifyClientId: kiwifyClientId.trim() }),
    ...(typeof kiwifyClientSecret === 'string' &&
      !isMaskedSecret(kiwifyClientSecret) && {
        kiwifyClientSecret: kiwifyClientSecret.trim(),
      }),
    ...(kiwifyAutoCreateUser !== undefined && {
      kiwifyAutoCreateUser: Boolean(kiwifyAutoCreateUser),
    }),
    ...(kiwifyRevokeOnRefund !== undefined && {
      kiwifyRevokeOnRefund: Boolean(kiwifyRevokeOnRefund),
    }),
    ...(Array.isArray(kiwifyProductMap) && {
      kiwifyProductMap: kiwifyProductMap
        .filter((item) => item?.kiwifyProductId?.trim() && item?.courseId?.trim())
        .map((item) => ({
          kiwifyProductId: item.kiwifyProductId.trim(),
          courseId: item.courseId.trim(),
        })),
    }),

    // SMTP / Brevo
    ...(resolvedMailEnabled !== undefined && {
      smtpEnabled: resolvedMailEnabled,
      brevoEnabled: resolvedMailEnabled,
      resendEnabled: resolvedMailEnabled,
    }),
    ...(typeof smtpHost === 'string' &&
      smtpHost.trim() && { smtpHost: smtpHost.trim() }),
    ...(parsedPort !== undefined && { smtpPort: parsedPort }),
    ...(typeof smtpUser === 'string' && { smtpUser: smtpUser.trim() }),
    ...(validMailSecret !== undefined && {
      smtpPass: validMailSecret,
      brevoApiKey: validMailSecret,
      resendApiKey: validMailSecret,
    }),
    ...(fromEmail !== undefined && {
      smtpFromEmail: fromEmail,
      brevoFromEmail: fromEmail,
      resendFromEmail: fromEmail,
    }),
    ...(fromName !== undefined && {
      smtpFromName: fromName,
      brevoFromName: fromName,
      resendFromName: fromName,
    }),
  };

  const updated = await settingsService.updateSystemSettings(payload);

  const platformExtrasData = {
    ...(normalizedBonusTitle !== undefined ? { bonusTitle: normalizedBonusTitle } : {}),
    ...(normalizedBonusDescription !== undefined
      ? { bonusDescription: normalizedBonusDescription }
      : {}),
    ...(normalizedBonusCoverUrl !== undefined
      ? { bonusCoverUrl: normalizedBonusCoverUrl }
      : {}),
    ...(normalizedBonusUrl !== undefined ? { bonusUrl: normalizedBonusUrl } : {}),
    ...(normalizedVipGroupTitle !== undefined
      ? { vipGroupTitle: normalizedVipGroupTitle }
      : {}),
    ...(normalizedVipGroupDescription !== undefined
      ? { vipGroupDescription: normalizedVipGroupDescription }
      : {}),
    ...(normalizedVipGroupUrl !== undefined ? { vipGroupUrl: normalizedVipGroupUrl } : {}),
  };

  let savedExtras = {
    bonusTitle: updated?.bonusTitle ?? null,
    bonusDescription: updated?.bonusDescription ?? null,
    bonusCoverUrl: updated?.bonusCoverUrl ?? null,
    bonusUrl: updated?.bonusUrl ?? null,
    vipGroupTitle: updated?.vipGroupTitle ?? null,
    vipGroupDescription: updated?.vipGroupDescription ?? null,
    vipGroupUrl: updated?.vipGroupUrl ?? null,
  };

  if (Object.keys(platformExtrasData).length > 0) {
    const platformRow = await prisma.platformSettings.upsert({
      where: { id: 'default' },
      update: platformExtrasData,
      create: {
        id: 'default',
        ...platformExtrasData,
      },
      select: {
        bonusTitle: true,
        bonusDescription: true,
        bonusCoverUrl: true,
        bonusUrl: true,
        vipGroupTitle: true,
        vipGroupDescription: true,
        vipGroupUrl: true,
      },
    });

    savedExtras = platformRow;
  }

  const finalSettings = {
    ...updated,
    bonusTitle: savedExtras.bonusTitle || '',
    bonusDescription: savedExtras.bonusDescription || '',
    bonusCoverUrl: savedExtras.bonusCoverUrl || '',
    bonusUrl: savedExtras.bonusUrl || '',
    vipGroupTitle: savedExtras.vipGroupTitle || '',
    vipGroupDescription: savedExtras.vipGroupDescription || '',
    vipGroupUrl: savedExtras.vipGroupUrl || '',
  };

  res.status(200).json({
    ...finalSettings,
    message: 'Configurações atualizadas com sucesso',
    settings: finalSettings,
  });
});