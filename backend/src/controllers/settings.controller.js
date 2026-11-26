import * as settingsService from '../services/settings.service.js';
import { catchAsync } from '../utils/catchAsync.js';

const isMaskedSecret = (value) =>
  typeof value === 'string' && value.trim().length > 0 && /^[•*]+$/.test(value.trim());

export const getPublicSettings = catchAsync(async (req, res) => {
  const publicSettings = await settingsService.getPublicSettings();
  res.status(200).json(publicSettings);
});

export const getSettings = catchAsync(async (req, res) => {
  const settings = await settingsService.getSystemSettings();
  res.status(200).json(settings);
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

  res.status(200).json({
    ...updated,
    message: 'Configurações atualizadas com sucesso',
    settings: updated,
  });
});