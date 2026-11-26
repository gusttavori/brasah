import crypto from 'crypto';
import { prisma } from '../config/prisma.js';
import bcrypt from 'bcryptjs';
import { sendWelcomeEmail } from '../services/email.service.js';
import { getRawSystemSettings } from '../services/settings.service.js';

// Gerador de senha aleatória segura para novos alunos
const generateRandomPassword = () => crypto.randomBytes(6).toString('hex');

// Extrai o valor pago do payload da Kiwify (enviado em centavos) e converte para Reais
const extractKiwifyAmountInReais = (commissions, fallbackPrice = 0) => {
  if (commissions && typeof commissions === 'object') {
    const rawCents =
      commissions.charge_amount ??
      commissions.product_base_price ??
      commissions.my_commission;

    if (rawCents !== undefined && rawCents !== null && !Number.isNaN(Number(rawCents))) {
      const parsedReais = Math.round(Number(rawCents)) / 100;
      if (parsedReais > 0) {
        return parsedReais;
      }
    }
  }
  return Number(fallbackPrice) || 0;
};

export const kiwifyWebhook = async (req, res) => {
  console.log('🔔 [WEBHOOK] Sinal recebido da Kiwify!');

  try {
    const settings = await getRawSystemSettings();

    // 1. Verifica se a integração está habilitada no painel
    if (!settings.kiwifyEnabled) {
      console.warn('⚠️ [WEBHOOK] Integração Kiwify está desativada nas configurações do sistema.');
      return res.status(503).json({ error: 'Kiwify integration is disabled in system settings' });
    }

    // 2. Validação obrigatória por Token seguro via crypto.timingSafeEqual
    const incomingToken =
      req.query?.token ||
      req.query?.signature ||
      req.headers['x-kiwify-token'] ||
      req.body?.webhook_token;

    const tokenExpected = settings.kiwifyWebhookToken || '';
    const tokenIncoming = typeof incomingToken === 'string' ? incomingToken.trim() : '';

    if (!tokenExpected) {
      console.error('❌ [WEBHOOK] Rejeitado: nenhum token de webhook Kiwify configurado no sistema.');
      return res.status(401).json({ error: 'Unauthorized webhook request: webhook token not configured' });
    }

    const bufExpected = Buffer.from(tokenExpected);
    const bufIncoming = Buffer.from(tokenIncoming);

    if (bufExpected.length !== bufIncoming.length || !crypto.timingSafeEqual(bufExpected, bufIncoming)) {
      console.error('❌ [WEBHOOK] Tentativa não autorizada: token inválido.');
      return res.status(401).json({ error: 'Unauthorized webhook request' });
    }

    const { order_id, order_status, Customer, Product, Commissions } = req.body || {};
    const statusNormalized = String(order_status || '').toLowerCase();

    // 3. Resolve o curso interno (via parâmetro de rota :courseId OU pelo mapeamento de produtos no Admin)
    let resolvedCourseId = req.params?.courseId || null;

    if (!resolvedCourseId && Product?.product_id && Array.isArray(settings.kiwifyProductMap)) {
      const mappedItem = settings.kiwifyProductMap.find(
        (item) => String(item.kiwifyProductId).trim() === String(Product.product_id).trim()
      );
      if (mappedItem?.courseId) {
        resolvedCourseId = mappedItem.courseId;
      }
    }

    // Fallback caso exista apenas 1 produto mapeado
    if (!resolvedCourseId && Array.isArray(settings.kiwifyProductMap) && settings.kiwifyProductMap.length === 1) {
      resolvedCourseId = settings.kiwifyProductMap[0].courseId;
    }

    if (!resolvedCourseId) {
      console.error('❌ [WEBHOOK] Nenhum curso interno vinculado a este produto Kiwify.');
      return res.status(400).json({
        error: 'Course not mapped. Configure the Kiwify Product ID mapping in Admin Settings or pass :courseId in URL.'
      });
    }

    const email = Customer?.email?.trim().toLowerCase();
    const customerName = Customer?.full_name || Customer?.name || null;

    if (!email) {
      return res.status(400).json({ error: 'Faltando o email do cliente no payload' });
    }

    // 4. Verifica se o curso existe na base de dados
    const course = await prisma.course.findUnique({
      where: { id: resolvedCourseId }
    });

    if (!course) {
      console.error(`❌ [WEBHOOK] Curso não encontrado para o ID ${resolvedCourseId}`);
      return res.status(404).json({ error: 'Course not found' });
    }

    // 5. Tratamento de Reembolso / Chargeback (caso ativado no painel)
    if (['refunded', 'chargedback', 'canceled', 'cancelled'].includes(statusNormalized)) {
      if (!settings.kiwifyRevokeOnRefund) {
        console.log(`⚠️ [WEBHOOK] Reembolso ignorado (revogação automática desativada): ${email}`);
        return res.status(200).json({ message: 'Refund ignored by system settings' });
      }

      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        await prisma.enrollment.updateMany({
          where: {
            userId: existingUser.id,
            courseId: course.id
          },
          data: {
            status: 'CANCELLED'
          }
        });
        console.log(`🚫 [WEBHOOK] Acesso revogado por ${statusNormalized} para ${email} no curso ${course.title}`);
      }

      return res.status(200).json({ message: 'Access revoked due to refund/chargeback' });
    }

    // 6. Ignora status que não sejam compra aprovada
    if (statusNormalized !== 'paid' && statusNormalized !== 'approved') {
      console.log(`⚠️ [WEBHOOK] Ignorado: Status do pedido é ${order_status}`);
      return res.status(200).json({ message: `Ignored status: ${order_status}` });
    }

    // 7. Busca ou cria o Aluno
    let user = await prisma.user.findUnique({ where: { email } });
    let randomPassword = null;

    if (!user) {
      if (!settings.kiwifyAutoCreateUser) {
        console.warn(`⚠️ [WEBHOOK] Usuário ${email} não existe e criação automática está desativada.`);
        return res.status(200).json({ message: 'User not found and auto-create is disabled' });
      }

      console.log(`👤 [WEBHOOK] Criando novo aluno: ${email}`);
      const salt = await bcrypt.genSalt(10);
      randomPassword = generateRandomPassword();
      const hash = await bcrypt.hash(randomPassword, salt);

      user = await prisma.user.create({
        data: {
          nome: customerName,
          email,
          password: hash,
          role: 'STUDENT',
          status: 'Ativo'
        }
      });

      console.log(`🔑 [WEBHOOK] Acesso gerado com sucesso para o e-mail: ${email}`);

      // Disparo do e-mail de boas-vindas (suporta Resend ou SMTP)
      if (settings.sendWelcomeEmail) {
        try {
          await sendWelcomeEmail(email, randomPassword, course.title, settings);
          console.log(`📧 [WEBHOOK] E-mail de acesso enviado com sucesso para ${email}`);
        } catch (emailError) {
          console.error(`❌ [WEBHOOK] Falha ao enviar e-mail para ${email}:`, emailError);
        }
      }
    } else if (user.status === 'Bloqueado') {
      await prisma.user.update({
        where: { id: user.id },
        data: { status: 'Ativo' }
      });
    }

    // 8. Cria ou reativa a Matrícula (Enrollment) com o valor real da venda na Kiwify
    const amountPaid = extractKiwifyAmountInReais(Commissions, course.price || 0);

    const enrollment = await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: course.id
        }
      },
      update: {
        status: 'ACTIVE',
        amountPaid,
        source: 'KIWIFY',
        ...(order_id ? { orderId: String(order_id) } : {})
      },
      create: {
        userId: user.id,
        courseId: course.id,
        status: 'ACTIVE',
        amountPaid,
        source: 'KIWIFY',
        ...(order_id ? { orderId: String(order_id) } : {})
      }
    });

    console.log(`✅ [WEBHOOK] Sucesso! Acesso liberado para ${email} no curso ${course.title} (R$ ${amountPaid.toFixed(2)})`);
    return res.status(200).json({ message: 'Success', enrollment });
  } catch (error) {
    console.error('❌ [WEBHOOK] Erro interno no Webhook da Kiwify:', error);
    return res.status(500).json({ error: 'Internal Server Error handling webhook' });
  }
};