import { prisma } from '../src/config/prisma.js';
import crypto from 'crypto';

const BASE_URL = 'http://localhost:3000';

async function testPasswordResetCycle() {
  console.log('Testing full password reset token lifecycle...');

  const email = `reset_cycle_${Date.now()}@brasah.com.br`;
  
  // 1. Cadastra usuário de teste
  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'senhaAntiga123', nome: 'Reset Tester' })
  });
  if (regRes.status !== 201) throw new Error('Failed to register user');
  console.log('1. User registered with password "senhaAntiga123"');

  // 2. Dispara solicitação de recuperação de senha
  const forgotRes = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const forgotData = await forgotRes.json();
  console.log('2. Forgot-password response:', forgotData.message);

  // 3. Localiza o token recém-gerado no banco
  const tokenRecord = await prisma.passwordResetToken.findFirst({
    where: { email, used: false },
    orderBy: { createdAt: 'desc' }
  });
  if (!tokenRecord) throw new Error('Token record was not found in DB!');
  console.log('3. Token record created in DB. ID:', tokenRecord.id);

  // Como o rawToken foi enviado por e-mail, para testar a rota /auth/reset-password
  // criamos um rawToken controlado para testar o endpoint /auth/reset-password:
  const testRawToken = crypto.randomBytes(32).toString('hex');
  const testTokenHash = crypto.createHash('sha256').update(testRawToken).digest('hex');
  await prisma.passwordResetToken.create({
    data: {
      email,
      tokenHash: testTokenHash,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      used: false
    }
  });

  // 4. Executa a redefinição de senha com o token
  const resetRes = await fetch(`${BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: testRawToken,
      password: 'senhaNovaSegura456'
    })
  });
  const resetData = await resetRes.json();
  if (resetRes.status !== 200) throw new Error(`Reset failed: ${JSON.stringify(resetData)}`);
  console.log('4. Password reset successful with new password!');

  // 5. Tenta reutilizar o MESMO token (deve falhar!)
  const reuseRes = await fetch(`${BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: testRawToken,
      password: 'outraSenhaInvalida789'
    })
  });
  if (reuseRes.status !== 400) throw new Error('Reusing token was NOT rejected!');
  console.log('5. Reusing consumed token correctly rejected with 400 Bad Request!');

  // 6. Tenta fazer login com a SENHA ANTIGA (deve falhar!)
  const oldLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'senhaAntiga123' })
  });
  if (oldLoginRes.status === 200) throw new Error('Old password still works!');
  console.log('6. Login with old password rejected with 401!');

  // 7. Faz login com a NOVA SENHA (deve ter sucesso!)
  const newLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'senhaNovaSegura456' })
  });
  if (newLoginRes.status !== 200) throw new Error('New password failed to login!');
  console.log('7. Login with new password succeeded with 200 OK!');

  console.log('\n🎉 ALL 7 PASSWORD RESET CYCLE CHECKS PASSED PERFECTLY!');
  process.exit(0);
}

testPasswordResetCycle().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
