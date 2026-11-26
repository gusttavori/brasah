import { Router } from 'express';
import multer from 'multer';
import { handleFileUpload } from '../controllers/upload.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const storage = multer.memoryStorage();

const imageMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

const adminOnlyMimeTypes = [
  'video/mp4',
  'video/webm',
  'application/pdf',
];

const fileFilter = (req, file, cb) => {
  const isAdmin = req.userRole?.toUpperCase() === 'ADMIN';

  if (imageMimeTypes.includes(file.mimetype)) {
    return cb(null, true);
  }

  if (isAdmin && adminOnlyMimeTypes.includes(file.mimetype)) {
    return cb(null, true);
  }

  return cb(
    new Error('Tipo de arquivo não permitido ou sem permissão para este formato.'),
    false
  );
};

const upload = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB máximo
  },
  fileFilter,
});

const enforceRoleSizeLimit = (req, res, next) => {
  const isAdmin = req.userRole?.toUpperCase() === 'ADMIN';
  if (!isAdmin && req.file && req.file.size > 5 * 1024 * 1024) {
    return res.status(400).json({ error: 'Imagens de perfil devem ter no máximo 5MB.' });
  }
  return next();
};

const router = Router();

router.post('/', authenticate, upload.single('file'), enforceRoleSizeLimit, handleFileUpload);

export default router;