import { prisma } from '../config/prisma.js';

const DEFAULT_SETTINGS = {
  logoUrl: '',
  bloquearAcessosSimultaneos: true,
  bloquearCapturas: false,
  emailSuporte: 'suporte@brasah.com.br',
  boasVindasEmail: true
};

export const getSystemSettings = async () => {
  try {
    const records = await prisma.systemSetting.findMany();
    const settings = { ...DEFAULT_SETTINGS };

    records.forEach(record => {
      try {
        settings[record.key] = JSON.parse(record.value);
      } catch {
        settings[record.key] = record.value;
      }
    });

    return settings;
  } catch (error) {
    console.error('Erro ao buscar configurações no banco:', error);
    return DEFAULT_SETTINGS;
  }
};

export const updateSystemSettings = async (newSettings) => {
  const allowedKeys = [
    'logoUrl',
    'bloquearAcessosSimultaneos',
    'bloquearCapturas',
    'emailSuporte',
    'boasVindasEmail'
  ];

  const results = {};

  for (const key of allowedKeys) {
    if (newSettings[key] !== undefined) {
      const stringValue = JSON.stringify(newSettings[key]);
      await prisma.systemSetting.upsert({
        where: { key },
        update: { value: stringValue },
        create: { key, value: stringValue }
      });
      results[key] = newSettings[key];
    }
  }

  return await getSystemSettings();
};
