import { defineConfig } from '@prisma/config';
import dotenv from 'dotenv';

// Carrega as variáveis do seu .env
dotenv.config();

export default defineConfig({
  // Exigido para o comando 'npx prisma db push' e para o Prisma Studio
  datasource: {
    url: process.env.DATABASE_URL,
  },
  // Exigido para os comandos de 'npx prisma migrate'
  migrate: {
    databaseUrl: process.env.DATABASE_URL,
  },
});