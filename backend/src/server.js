import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Importação das rotas
import authRoutes from './routes/auth.routes.js';
import courseRoutes from './routes/course.routes.js';
import lessonRoutes from './routes/lesson.routes.js';
import studentRoutes from './routes/student.routes.js';
import webhookRoutes from './routes/webhook.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import settingsRoutes from './routes/settings.routes.js';

// Importação do Middleware de Erro Global
import { errorHandler } from './middlewares/errorHandler.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Necessário para rate-limit identificar IPs reais atrás de proxy reverso (Render, Railway, Cloudflare, Nginx)
app.set('trust proxy', 1);

// Configuração flexível e segura de CORS
const prodOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = process.env.NODE_ENV === 'production'
  ? prodOrigins
  : [...prodOrigins, 'http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: (origin, callback) => {
    // Permite requisições sem origin (webhooks server-to-server, curl, mobile apps)
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      process.env.NODE_ENV === 'development'
    ) {
      return callback(null, true);
    }
    return callback(new Error('Origem não permitida pelo CORS da ABSOLUTE MOBILE'));
  },
  credentials: true
}));

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ limit: '2mb', extended: true }));

// Pasta pública para arquivos enviados (uploads)
const uploadsDirectory = path.resolve(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsDirectory));

// Rota de boas-vindas e healthcheck
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the ABSOLUTE MOBILE API', status: 'online' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'ABSOLUTE MOBILE API', timestamp: new Date().toISOString() });
});

// Definição das rotas ativas
app.use('/auth', authRoutes);
app.use('/courses', courseRoutes);
app.use('/', lessonRoutes);
app.use('/student', studentRoutes);
app.use('/webhooks', webhookRoutes);
app.use('/upload', uploadRoutes);
app.use('/settings', settingsRoutes);

// Middleware Global de Erros
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 ABSOLUTE MOBILE Server is running on port ${PORT}`);
});