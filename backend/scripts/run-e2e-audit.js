/**
 * SUÍTE DE TESTES E2E E AUDITORIA COMPLETA DA BRASAH
 * Executa testes reais contra a API rodando localmente na porta 3000.
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'http://localhost:3000';

async function runAudit() {
  console.log('====================================================');
  console.log('   INICIANDO BATERIA DE TESTES DE INTEGRAÇÃO BRASAH  ');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${testName} ${details ? `-> ${details}` : ''}`);
      failed++;
    }
  }

  try {
    // ------------------------------------------------------------------
    // TESTE 1: Rota de Boas-Vindas e Healthcheck da BRASAH
    // ------------------------------------------------------------------
    const resHome = await fetch(`${BASE_URL}/`);
    const dataHome = await resHome.json();
    assert(
      resHome.status === 200 && dataHome.message === 'Welcome to the BRASAH API',
      'API Raiz retorna mensagem oficial BRASAH com status 200'
    );

    const resHealth = await fetch(`${BASE_URL}/health`);
    const dataHealth = await resHealth.json();
    assert(
      resHealth.status === 200 && dataHealth.service === 'BRASAH API',
      'Endpoint /health online e operacional'
    );

    // ------------------------------------------------------------------
    // TESTE 2: Cadastro de Aluno e Bloqueio de Auto-Promoção a ADMIN
    // ------------------------------------------------------------------
    const testEmailStudent = `teste_aluno_${Date.now()}@brasah.com.br`;
    const resRegister = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmailStudent,
        password: 'senhaSegura123',
        nome: 'Aluno Teste E2E',
        role: 'ADMIN' // Tentativa de escalonamento indevido
      })
    });
    const dataRegister = await resRegister.json();
    assert(
      resRegister.status === 201 && dataRegister.user.role === 'STUDENT',
      'Cadastro público força role STUDENT (bloqueia auto-promoção a ADMIN)'
    );

    const studentToken = dataRegister.token;
    const studentUserId = dataRegister.user.id;

    // ------------------------------------------------------------------
    // TESTE 3: RBAC - Aluno Comum Bloqueado em Rotas Administrativas
    // ------------------------------------------------------------------
    // 3.1. Tentativa de acessar métricas do dashboard admin
    const resForbiddenStats = await fetch(`${BASE_URL}/student/admin-dashboard`, {
      headers: { 'Authorization': `Bearer ${studentToken}` }
    });
    assert(
      resForbiddenStats.status === 403,
      'RBAC: Aluno comum recebe 403 ao tentar acessar /student/admin-dashboard'
    );

    // 3.2. Tentativa de listar todos os alunos
    const resForbiddenStudents = await fetch(`${BASE_URL}/student`, {
      headers: { 'Authorization': `Bearer ${studentToken}` }
    });
    assert(
      resForbiddenStudents.status === 403,
      'RBAC: Aluno comum recebe 403 ao tentar acessar lista de alunos /student'
    );

    // 3.3. Tentativa de criar curso
    const resForbiddenCourse = await fetch(`${BASE_URL}/courses`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${studentToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title: 'Curso Malicioso' })
    });
    assert(
      resForbiddenCourse.status === 403,
      'RBAC: Aluno comum recebe 403 ao tentar criar cursos em POST /courses'
    );

    // 3.4. Tentativa de criar módulo
    const resForbiddenModule = await fetch(`${BASE_URL}/modules`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${studentToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title: 'Módulo Malicioso', courseId: 'fake-id' })
    });
    assert(
      resForbiddenModule.status === 403,
      'RBAC: Aluno comum recebe 403 ao tentar criar módulos em POST /modules'
    );

    // ------------------------------------------------------------------
    // TESTE 4: Fluxo de Recuperação Real de Senha (Anti-Enumeração & Tokens)
    // ------------------------------------------------------------------
    // 4.1. Solicitação para e-mail existente
    const resForgotExist = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmailStudent })
    });
    const dataForgotExist = await resForgotExist.json();
    assert(
      resForgotExist.status === 200 && dataForgotExist.message.includes('Se o endereço estiver cadastrado'),
      'Recuperação de senha: resposta genérica anti-enumeração para e-mail cadastrado'
    );

    // 4.2. Solicitação para e-mail inexistente (deve responder identicamente)
    const resForgotNonExist = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'inexistente_12345@brasah.com.br' })
    });
    const dataForgotNonExist = await resForgotNonExist.json();
    assert(
      resForgotNonExist.status === 200 && dataForgotNonExist.message === dataForgotExist.message,
      'Recuperação de senha: anti-enumeração idêntica para e-mail não existente'
    );

    // 4.3. Teste de Redefinição com Token Inválido
    const resResetInvalid = await fetch(`${BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: 'token_falso_inexistente',
        password: 'novaSenhaSegura456'
      })
    });
    assert(
      resResetInvalid.status === 400,
      'Redefinição de senha: token inválido rejeitado com 400 Bad Request'
    );

    // ------------------------------------------------------------------
    // TESTE 5: Upload Real de Arquivo
    // ------------------------------------------------------------------
    const boundary = '----WebKitFormBoundary' + crypto.randomBytes(8).toString('hex');
    const dummyImageContent = Buffer.from('GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;');
    
    const bodyParts = [
      `--${boundary}\r\n`,
      'Content-Disposition: form-data; name="file"; filename="avatar_test.gif"\r\n',
      'Content-Type: image/gif\r\n\r\n',
      dummyImageContent,
      `\r\n--${boundary}--\r\n`
    ];
    const multipartBody = Buffer.concat(bodyParts.map(p => typeof p === 'string' ? Buffer.from(p) : p));

    const resUpload = await fetch(`${BASE_URL}/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${studentToken}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`
      },
      body: multipartBody
    });

    const dataUpload = await resUpload.json();
    assert(
      resUpload.status === 201 && dataUpload.url && dataUpload.url.includes('/uploads/'),
      'Upload real de arquivos: endpoint /upload armazena com UUID e devolve URL estática acessível'
    );

    // ------------------------------------------------------------------
    // TESTE 6: Rota Pública de Vitrine de Cursos
    // ------------------------------------------------------------------
    const resPublicCourses = await fetch(`${BASE_URL}/courses/public`);
    const dataPublicCourses = await resPublicCourses.json();
    assert(
      resPublicCourses.status === 200 && Array.isArray(dataPublicCourses),
      'Cursos públicos acessíveis sem autenticação na Landing Page'
    );

    // ------------------------------------------------------------------
    // TESTE 7: Autenticação /auth/me
    // ------------------------------------------------------------------
    const resMe = await fetch(`${BASE_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${studentToken}` }
    });
    const dataMe = await resMe.json();
    assert(
      resMe.status === 200 && dataMe.email === testEmailStudent,
      'Rota /auth/me valida token JWT e retorna perfil do aluno autenticado'
    );

  } catch (error) {
    console.error('❌ Erro fatal durante a execução dos testes:', error);
    failed++;
  }

  console.log('\n====================================================');
  console.log(`   RESULTADO FINAL DOS TESTES: ${passed} PASSADOS | ${failed} FALHADOS   `);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runAudit();
