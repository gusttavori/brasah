import bcrypt from 'bcryptjs';
import { prisma } from '../src/config/prisma.js';

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@absolutemobile.com.br';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin@Brasah';

  const hash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: 'ADMIN',
      password: hash,
      status: 'Ativo',
    },
    create: {
      nome: 'Administrador',
      email: adminEmail,
      password: hash,
      role: 'ADMIN',
      status: 'Ativo',
    },
  });

  console.log(`✅ Senha e role atualizadas para: ${admin.email}`);
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });