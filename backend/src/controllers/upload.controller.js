import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { catchAsync } from '../utils/catchAsync.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../../uploads');

const isCloudinaryConfigured = () => {
  return (
    Boolean(process.env.CLOUDINARY_CLOUD_NAME?.trim()) &&
    Boolean(process.env.CLOUDINARY_API_KEY?.trim()) &&
    Boolean(process.env.CLOUDINARY_API_SECRET?.trim())
  );
};

const uploadToCloudinary = (fileBuffer, mimetype, folder) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
    api_key: process.env.CLOUDINARY_API_KEY.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
    secure: true,
  });

  return new Promise((resolve, reject) => {
    const isVideo = mimetype.startsWith('video/');

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: isVideo ? 'video' : 'auto',
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );

    const readable = new Readable();
    readable.push(fileBuffer);
    readable.push(null);
    readable.pipe(stream);
  });
};

export const handleFileUpload = catchAsync(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
  }

  const isAdmin = req.userRole?.toUpperCase() === 'ADMIN';
  const targetFolder = isAdmin
    ? 'absolute-mobile/conteudos'
    : 'absolute-mobile/avatars';

  // 1. Upload na nuvem via Cloudinary (prioritário quando configurado)
  if (isCloudinaryConfigured()) {
    try {
      const result = await uploadToCloudinary(
        req.file.buffer,
        req.file.mimetype,
        targetFolder
      );

      return res.status(201).json({
        message: 'Arquivo enviado com sucesso para o Cloudinary!',
        url: result.secure_url || result.url,
        publicId: result.public_id,
        bytes: result.bytes,
        format: result.format,
      });
    } catch (cloudinaryError) {
      console.error('❌ Erro no upload para o Cloudinary:', cloudinaryError);
      return res.status(502).json({
        error:
          'Falha ao enviar arquivo para o Cloudinary. Verifique CLOUDINARY_CLOUD_NAME, API_KEY e API_SECRET.',
      });
    }
  }

  // 2. Bloqueia armazenamento efêmero em produção caso Cloudinary não esteja configurado
  if (process.env.NODE_ENV === 'production') {
    return res.status(500).json({
      error:
        'Serviço de armazenamento em nuvem (Cloudinary) não configurado no servidor.',
    });
  }

  // 3. Fallback local apenas para desenvolvimento sem Cloudinary
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const ext = path.extname(req.file.originalname).toLowerCase() || '.jpg';
  const uniqueName = `${crypto.randomUUID()}${ext}`;
  const filePath = path.join(uploadDir, uniqueName);

  await fs.promises.writeFile(filePath, req.file.buffer);

  const baseUrl =
    process.env.API_BASE_URL || `${req.protocol}://${req.get('host')}`;
  const fileUrl = `${baseUrl}/uploads/${uniqueName}`;

  return res.status(201).json({
    message: 'Arquivo salvo localmente (modo desenvolvimento).',
    url: fileUrl,
    filename: uniqueName,
    originalName: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
  });
});