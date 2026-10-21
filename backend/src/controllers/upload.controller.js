import path from 'path';
import fs from 'fs';
import { catchAsync } from '../utils/catchAsync.js';

export const handleFileUpload = catchAsync(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
  }

  // Gera URL pública baseada no ambiente
  const baseUrl = process.env.API_BASE_URL || `${req.protocol}://${req.get('host')}`;
  const fileUrl = `${baseUrl}/uploads/${req.file.filename}`;

  res.status(201).json({
    message: 'Arquivo enviado com sucesso!',
    url: fileUrl,
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size
  });
});
