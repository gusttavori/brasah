import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Importação das rotas
import authRoutes from './routes/auth.routes.js';
import courseRoutes from './routes/course.routes.js';
import lessonRoutes from './routes/lesson.routes.js';
import studentRoutes from './routes/student.routes.js';
import webhookRoutes from './routes/webhook.routes.js';

// Importação do Middleware de Erro Global
import { errorHandler } from './middlewares/errorHandler.js';

dotenv.config();

const app = express();

app.use(cors());

// CORREÇÃO: Limite aumentado para aceitar fotos convertidas em texto (Base64)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Rota de boas-vindas
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the BSH Filmes API' });
});

// Definição das rotas ativas
app.use('/auth', authRoutes);
app.use('/courses', courseRoutes);
app.use('/', lessonRoutes);
app.use('/student', studentRoutes); 
app.use('/webhooks', webhookRoutes); 

// Middleware Global de Erros (DEVE ser o último app.use antes do app.listen)
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});