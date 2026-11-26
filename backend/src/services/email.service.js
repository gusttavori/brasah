import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import { getRawSystemSettings } from './settings.service.js';

const getTransporter = () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return null;
};

const resolveMailConfig = async (providedSettings = null) => {
  const settings = providedSettings || (await getRawSystemSettings());

  const resendEnabled = settings?.resendEnabled !== false;
  const apiKey = settings?.resendApiKey || process.env.RESEND_API_KEY || '';
  const fromName = settings?.resendFromName || 'ABSOLUTE MOBILE';

  const dbFromEmail = settings?.resendFromEmail?.trim();
  const isResendSandbox =
    dbFromEmail && dbFromEmail.toLowerCase().endsWith('@resend.dev');

  const fromEmail =
    (!isResendSandbox && dbFromEmail) ||
    process.env.EMAIL_FROM ||
    'gustavomesseder2@gmail.com';

  const formattedFrom = fromEmail.includes('<')
    ? fromEmail
    : `${fromName} <${fromEmail}>`;

  return {
    resendClient: resendEnabled && apiKey ? new Resend(apiKey) : null,
    emailFrom: formattedFrom,
    supportEmail: settings?.supportEmail || 'suporte@absolutemobile.com.br',
  };
};

const dispatchEmail = async ({ to, subject, html, emailFrom, resendClient }) => {
  // 1. Provedor Principal: Brevo SMTP
  const smtp = getTransporter();
  if (smtp) {
    try {
      const info = await smtp.sendMail({
        from: emailFrom,
        to,
        subject,
        html,
      });
      console.log(
        `📧 E-mail enviado via Brevo SMTP (De: ${emailFrom} -> Para: ${to}):`,
        info.messageId
      );
      return info;
    } catch (err) {
      console.error('❌ Falha no envio via Brevo SMTP:', err.message);
    }
  }

  // 2. Fallback secundário: Resend (apenas se SMTP não estiver configurado)
  if (resendClient) {
    try {
      const data = await resendClient.emails.send({
        from: emailFrom,
        to,
        subject,
        html,
      });
      console.log('📧 E-mail enviado via Resend:', data?.id || 'ok');
      return data;
    } catch (err) {
      console.error('❌ Falha no envio via Resend:', err.message);
    }
  }

  return null;
};

export const sendWelcomeEmail = async (email, password, courseName, providedSettings = null) => {
  const configuredFrontendUrl = process.env.FRONTEND_URL;
  if (!configuredFrontendUrl && process.env.NODE_ENV === 'production') {
    throw new Error('FRONTEND_URL environment variable is required in production');
  }
  const frontendUrl = configuredFrontendUrl || 'http://localhost:5173';
  const { resendClient, emailFrom, supportEmail } = await resolveMailConfig(providedSettings);

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #050811; color: #f4f4f5; padding: 36px 30px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px;">
          ABSOLUTE MOBILE
        </h1>
        <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #38bdf8; font-weight: 700;">Formação Filmmaker Mobile</span>
      </div>
      
      <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-bottom: 12px;">Bem-vindo(a) à plataforma!</h2>
      <p style="font-size: 15px; line-height: 1.6; color: #94a3b8; margin: 0 0 16px 0;">
        Sua matrícula no curso <strong style="color: #ffffff;">${courseName}</strong> foi confirmada com sucesso. Seu acesso já está liberado!
      </p>
      
      <div style="background-color: #0b1221; padding: 20px 24px; border-radius: 12px; margin: 24px 0; border: 1px solid #1e293b; border-left: 4px solid #008BFF;">
        <p style="margin: 0 0 8px 0; font-size: 14px; color: #cbd5e1;"><strong style="color: #ffffff;">Seu E-mail:</strong> ${email}</p>
        <p style="margin: 0; font-size: 14px; color: #cbd5e1;"><strong style="color: #ffffff;">Senha Provisória:</strong> <span style="background: #172033; padding: 4px 10px; border-radius: 6px; font-family: monospace; color: #38bdf8; font-weight: bold;">${password}</span></p>
      </div>
      
      <div style="text-align: center; margin-bottom: 24px;">
        <a href="${frontendUrl}/login" style="display: inline-block; background: linear-gradient(135deg, #0066CC 0%, #008BFF 100%); background-color: #008BFF; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px;">
          Acessar Minhas Aulas
        </a>
      </div>

      <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0;">
        Dúvidas sobre o seu acesso? Fale com nossa equipe em <a href="mailto:${supportEmail}" style="color: #38bdf8; text-decoration: none;">${supportEmail}</a>.
      </p>

      <hr style="border: none; border-top: 1px solid #1e293b; margin: 32px 0 20px 0;" />
      <p style="text-align: center; font-size: 12px; color: #64748b; margin: 0;">
        © ${new Date().getFullYear()} ABSOLUTE MOBILE. Todos os direitos reservados.
      </p>
    </div>
  `;

  const sent = await dispatchEmail({
    to: email,
    subject: '🎬 Seu acesso chegou! Bem-vindo(a) à ABSOLUTE MOBILE',
    html: htmlContent,
    emailFrom,
    resendClient,
  });

  if (sent) return sent;

  if (process.env.NODE_ENV !== 'production') {
    console.log(`\n========================================`);
    console.log(`[SIMULAÇÃO BOAS-VINDAS] Para: ${email}`);
    console.log(`Curso: ${courseName} | Senha provisória: ${password}`);
    console.log(`Link: ${frontendUrl}/login`);
    console.log(`========================================\n`);
    return { simulated: true };
  }

  console.warn(`⚠️ Nenhum provedor de e-mail ativo em produção para enviar boas-vindas a ${email}`);
  return { simulated: false, skipped: true };
};

export const sendPasswordResetEmail = async (email, nome, resetUrl, providedSettings = null) => {
  const { resendClient, emailFrom, supportEmail } = await resolveMailConfig(providedSettings);
  const primeiroNome = nome ? nome.split(' ')[0] : 'Aluno';

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #050811; color: #f4f4f5; padding: 36px 30px; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px;">
          ABSOLUTE MOBILE
        </h1>
        <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #38bdf8; font-weight: 700;">Formação Filmmaker Mobile</span>
      </div>
      
      <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-bottom: 12px;">Olá, ${primeiroNome}!</h2>
      <p style="font-size: 15px; line-height: 1.6; color: #94a3b8; margin: 0 0 16px 0;">
        Recebemos uma solicitação para redefinir a senha da sua conta na <strong style="color: #ffffff;">ABSOLUTE MOBILE</strong>.
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #94a3b8; margin: 0 0 24px 0;">
        Para criar sua nova senha, clique no botão seguro abaixo. Este link expira em <strong style="color: #ffffff;">1 hora</strong>:
      </p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #0066CC 0%, #008BFF 100%); background-color: #008BFF; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px;">
          Redefinir Minha Senha
        </a>
      </div>

      <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0 0 16px 0;">
        Se o botão acima não funcionar, copie e cole o link abaixo em seu navegador:
      </p>
      <p style="font-size: 12px; word-break: break-all; background-color: #0b1221; padding: 12px; border-radius: 8px; color: #38bdf8; border: 1px solid #1e293b; margin-bottom: 24px;">
        ${resetUrl}
      </p>

      <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0;">
        <em>Se você não solicitou a redefinição de senha, nenhuma ação é necessária. Caso precise de ajuda, contate <a href="mailto:${supportEmail}" style="color: #38bdf8; text-decoration: none;">${supportEmail}</a>.</em>
      </p>

      <hr style="border: none; border-top: 1px solid #1e293b; margin: 32px 0 20px 0;" />
      <p style="text-align: center; font-size: 12px; color: #64748b; margin: 0;">
        © ${new Date().getFullYear()} ABSOLUTE MOBILE. Todos os direitos reservados.
      </p>
    </div>
  `;

  const sent = await dispatchEmail({
    to: email,
    subject: '🔒 Redefinição de Senha — ABSOLUTE MOBILE',
    html: htmlContent,
    emailFrom,
    resendClient,
  });

  if (sent) return sent;

  if (process.env.NODE_ENV !== 'production') {
    console.log('\n========================================');
    console.log('[RECUPERAÇÃO DE SENHA]');
    console.log('Destinatário:', email);
    console.log('Link de recuperação:', resetUrl);
    console.log('========================================\n');
    return { simulated: true, resetUrl };
  }

  console.warn(`⚠️ Nenhum provedor de e-mail ativo em produção para recuperação de senha de ${email}`);
  return { simulated: false, skipped: true };
};