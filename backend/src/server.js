import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Importando as rotas que já criamos
import authRoutes from './routes/auth.routes.js';
import courseRoutes from './routes/course.routes.js'; // Rota de cursos ativada!

// Rotas futuras (Comentadas temporariamente para o Node não dar erro de arquivo inexistente)
// import lessonRoutes from './routes/lesson.routes.js';
// import webhookRoutes from './routes/webhook.routes.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Rota básica para verificar se a API está online
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the BSH Filmes API' });
});

// Rotas Ativas
app.use('/auth', authRoutes);
app.use('/courses', courseRoutes); // Rota de cursos ativada!

// Rotas Futuras (Vamos descomentar conforme formos criando os arquivos)
// app.use('/lessons', lessonRoutes);
// app.use('/webhooks', webhookRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});