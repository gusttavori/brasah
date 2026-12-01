import * as settingsService from '../services/settings.service.js';
import { catchAsync } from '../utils/catchAsync.js';
import { prisma } from '../config/prisma.js';

const isMaskedSecret = (value) =>
  typeof value === 'string' && value.trim().length > 0 && /^[•*]+$/.test(value.trim());

const normalizeBonusUrl = (rawUrl) => {
  if (rawUrl === undefined) return undefined;
  if (rawUrl === null) return null;
  const trimmed = String(rawUrl).trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const normalizeBonusTitle = (rawTitle) => {
  if (rawTitle === undefined) return undefined;
  if (rawTitle === null) return null;
  const trimmed = String(rawTitle).trim();
  return trimmed || null;
};

export const getPublicSettings = catchAsync(async (req, res) => {
  const publicSettings = await settingsService.getPublicSettings();
  res.status(200).json(publicSettings);
});

export const getSettings = catchAsync(async (req, res) => {
  const [settings, platformRow] = await Promise.all([
    settingsService.getSystemSettings(),
    prisma.platformSettings
      .findUnique({
        where: { id: 'default' },
        select: { bonusTitle: true, bonusUrl: true },
      })
      .catch(() => null),
  ]);

  res.status(200).json({
    ...settings,
    bonusTitle: platformRow?.bonusTitle ?? settings?.bonusTitle ?? '',
    bonusUrl: platformRow?.bonusUrl ?? settings?.bonusUrl ?? '',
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

    // Bônus Geral
    bonusTitle,
    bonusUrl,

    // Kiwify
    kiwifyEnabled,
    kiwifyWebhookToken,
    kiwifyClientId,
    kiwifyClientSecret,
    kiwifyAutoCreateUser,
    kiwifyRevokeOnRefund,
    kiwifyProductMap,

    // Resend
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

  const fromEmail = typeof resendFromEmail === 'string' ? resendFromEmail.trim() : undefined;
  if (fromEmail && !emailRegex.test(fromEmail)) {
    return res.status(400).json({ error: 'O e-mail remetente do Resend é inválido' });
  }

  const normalizedBonusUrl = normalizeBonusUrl(bonusUrl);
  const normalizedBonusTitle = normalizeBonusTitle(bonusTitle);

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

    ...(normalizedBonusUrl !== undefined && { bonusUrl: normalizedBonusUrl }),
    ...(normalizedBonusTitle !== undefined && { bonusTitle: normalizedBonusTitle }),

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

    // Resend
    ...(resendEnabled !== undefined && { resendEnabled: Boolean(resendEnabled) }),
    ...(typeof resendApiKey === 'string' &&
      !isMaskedSecret(resendApiKey) && {
        resendApiKey: resendApiKey.trim(),
      }),
    ...(fromEmail !== undefined && { resendFromEmail: fromEmail }),
    ...(typeof resendFromName === 'string' && { resendFromName: resendFromName.trim() }),
  };

  const updated = await settingsService.updateSystemSettings(payload);

  let savedBonus = {
    bonusTitle: updated?.bonusTitle ?? null,
    bonusUrl: updated?.bonusUrl ?? null,
  };

  if (normalizedBonusUrl !== undefined || normalizedBonusTitle !== undefined) {
    const bonusData = {
      ...(normalizedBonusUrl !== undefined ? { bonusUrl: normalizedBonusUrl } : {}),
      ...(normalizedBonusTitle !== undefined ? { bonusTitle: normalizedBonusTitle } : {}),
    };

    const platformRow = await prisma.platformSettings.upsert({
      where: { id: 'default' },
      update: bonusData,
      create: {
        id: 'default',
        ...bonusData,
      },
      select: { bonusTitle: true, bonusUrl: true },
    });

    savedBonus = platformRow;
  }

  const finalSettings = {
    ...updated,
    bonusTitle: savedBonus.bonusTitle || '',
    bonusUrl: savedBonus.bonusUrl || '',
  };

  res.status(200).json({
    ...finalSettings,
    message: 'Configurações atualizadas com sucesso',
    settings: finalSettings,
  });
});