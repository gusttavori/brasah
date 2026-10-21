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

// Configuração flexível e segura de CORS
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Permite requisições sem origin (como curl, mobile apps ou postman)
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(new Error('Origem não permitida pelo CORS da BRASAH'));
  },
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Pasta pública para arquivos enviados (uploads)
const uploadsDirectory = path.resolve(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsDirectory));

// Rota de boas-vindas e healthcheck
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the BRASAH API', status: 'online' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'BRASAH API', timestamp: new Date().toISOString() });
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
  console.log(`🚀 BRASAH Server is running on port ${PORT}`);
});