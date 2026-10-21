import * as settingsService from '../services/settings.service.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getSettings = catchAsync(async (req, res) => {
  const settings = await settingsService.getSystemSettings();
  res.status(200).json(settings);
});

export const updateSettings = catchAsync(async (req, res) => {
  const { logoUrl, bloquearAcessosSimultaneos, bloquearCapturas, emailSuporte, boasVindasEmail } = req.body;

  // Validação simples
  if (emailSuporte && typeof emailSuporte === 'string') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailSuporte.trim())) {
      return res.status(400).json({ error: 'O e-mail de suporte fornecido é inválido' });
    }
  }

  if (logoUrl && typeof logoUrl === 'string' && logoUrl.trim() !== '') {
    try {
      new URL(logoUrl.trim());
    } catch {
      return res.status(400).json({ error: 'A URL do logotipo fornecida é inválida' });
    }
  }

  const updated = await settingsService.updateSystemSettings({
    logoUrl: typeof logoUrl === 'string' ? logoUrl.trim() : undefined,
    bloquearAcessosSimultaneos: typeof bloquearAcessosSimultaneos === 'boolean' ? bloquearAcessosSimultaneos : undefined,
    bloquearCapturas: typeof bloquearCapturas === 'boolean' ? bloquearCapturas : undefined,
    emailSuporte: typeof emailSuporte === 'string' ? emailSuporte.trim() : undefined,
    boasVindasEmail: typeof boasVindasEmail === 'boolean' ? boasVindasEmail : undefined
  });

  res.status(200).json({
    message: 'Configurações atualizadas com sucesso',
    settings: updated
  });
});
