import { prisma } from '../config/prisma.js';
import bcrypt from 'bcryptjs';
import { sendWelcomeEmail } from '../services/email.service.js';

// Gerador de senha aleatória para novos alunos
const generateRandomPassword = () => Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

export const kiwifyWebhook = async (req, res) => {
  console.log('🔔 [WEBHOOK] Sinal recebido da Kiwify!');

  try {
    // 1. Pega o ID do curso que você vai colocar na URL lá na Kiwify
    const { courseId } = req.params; 
    const { order_status, Customer } = req.body;

    // (Opcional) Validação por Token: Se você configurar a variável KIWIFY_WEBHOOK_TOKEN no seu .env
    const { token } = req.query;
    if (process.env.KIWIFY_WEBHOOK_TOKEN && token !== process.env.KIWIFY_WEBHOOK_TOKEN) {
      console.error('❌ Tentativa não autorizada no Webhook.');
      return res.status(401).json({ error: 'Unauthorized webhook request' });
    }

    // 2. Ignora o que não for compra aprovada (retorna 200 para a Kiwify parar de insistir)
    if (order_status !== 'paid' && order_status !== 'approved') {
      console.log(`⚠️ Ignorado: Status do pedido é ${order_status}`);
      return res.status(200).json({ message: `Ignored status: ${order_status}` });
    }

    const email = Customer?.email;

    if (!email) {
      return res.status(400).json({ error: 'Faltando o email do cliente no payload' });
    }

    // 3. Verifica se o curso existe na sua base de dados
    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!course) {
      console.error(`❌ Erro: Curso não mapeado para o ID ${courseId}`);
      return res.status(404).json({ error: 'Course not found' });
    }

    // 4. Cria o Usuário se ele não existir
    let user = await prisma.user.findUnique({ where: { email } });
    let randomPassword = null;

    if (!user) {
      console.log(`👤 Criando novo aluno: ${email}`);
      const salt = await bcrypt.genSalt(10);
      randomPassword = generateRandomPassword();
      const hash = await bcrypt.hash(randomPassword, salt);

      user = await prisma.user.create({
        data: {
          email,
          password: hash,
          role: 'STUDENT',
        }
      });
      
      // DISPARO DO E-MAIL DE BOAS-VINDAS
      try {
        await sendWelcomeEmail(email, randomPassword, course.title);
        console.log(`📧 E-mail de acesso enviado com sucesso para ${email}`);
      } catch (emailError) {
        // Nós capturamos o erro do e-mail para que a matrícula não seja cancelada
        // caso o serviço de e-mail (Resend) dê alguma instabilidade momentânea.
        console.error(`❌ Falha ao enviar e-mail para ${email}:`, emailError);
      }
    }

    // 5. Cria a Matrícula (Enrollment) de forma segura
    // O upsert garante que, se o webhook bater duas vezes, não teremos erro de duplicação.
    const enrollment = await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: course.id,
        }
      },
      update: {
        status: 'ACTIVE', // Se já estava matriculado, garante que fique ativo
      },
      create: {
        userId: user.id,
        courseId: course.id,
        status: 'ACTIVE',
      }
    });

    console.log(`✅ Sucesso! Acesso liberado para ${email} no curso ${course.title}`);
    return res.status(200).json({ message: 'Success', enrollment });

  } catch (error) {
    console.error('❌ Erro no Webhook da Kiwify:', error);
    return res.status(500).json({ error: 'Internal Server Error handling webhook' });
  }
};