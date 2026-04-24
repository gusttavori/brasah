import { PrismaClient } from '@prisma/client';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;

// Configura o pool de conexão nativo do PostgreSQL
const pool = new Pool({ connectionString });

// Passa o pool de conexão para o adapter do Prisma 7
const adapter = new PrismaPg(pool);

// Inicializa o Prisma Client usando o adapter (obrigatório no Prisma 7)
const prisma = new PrismaClient({ adapter });

export default prisma;