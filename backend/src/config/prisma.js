import { PrismaClient } from '@prisma/client';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('ERRO CRÍTICO: DATABASE_URL não foi definida nas variáveis de ambiente.');
}

const pool = new Pool({
  connectionString,
  max: parseInt(process.env.DB_POOL_MAX || '10', 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  ssl: process.env.NODE_ENV === 'production' && !connectionString.includes('localhost')
    ? { rejectUnauthorized: false }
    : undefined
});

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool Error]: Erro inesperado em conexão ociosa:', err.message);
});

const adapter = new PrismaPg(pool);
export const prisma = new PrismaClient({
  adapter,
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']
});