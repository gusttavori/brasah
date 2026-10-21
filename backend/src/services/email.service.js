import { Resend } from 'resend';

const getResendClient = () => {
  if (!process.env.RESEND_API_KEY) {
    console.warn("⚠️ AVISO: RESEND_API_KEY não configurada no .env. Disparo de e-mail desativado temporariamente.");
    return null;
  }
  return new Resend(process.env.RESEND_API_KEY);
};

export const sendWelcomeEmail = async (email, password, courseName) => {
  const resend = getResendClient();
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const emailFrom = process.env.EMAIL_FROM || 'BRASAH <onboarding@resend.dev>';

  if (!resend) {
    console.log(`[SIMULAÇÃO EMAIL] Boas-vindas para ${email} (Curso: ${courseName}). Configure RESEND_API_KEY para envio real.`);
    return { id: 'mock_welcome_' + Date.now() };
  }

  try {
    const data = await resend.emails.send({
      from: emailFrom, 
      to: email,
      subject: '🎬 Seu acesso chegou! Bem-vindo(a) à BRASAH',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #09090b; color: #f4f4f5; padding: 36px 30px; border-radius: 16px; border: 1px solid #27272a;">
          <div style="text-align: center; margin-bottom: 32px;">
            <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px;">
              BRASAH
            </h1>
            <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #c084fc; font-weight: 600;">Plataforma Audiovisual</span>
          </div>
          
          <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-bottom: 12px;">Bem-vindo(a) à plataforma!</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin: 0 0 16px 0;">
            Sua matrícula no curso <strong style="color: #ffffff;">${courseName}</strong> foi confirmada com sucesso. Estamos muito felizes em ter você conosco!
          </p>
          <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin: 0 0 24px 0;">
            Para acessar sua área de aluno e iniciar as aulas agora mesmo, utilize as credenciais abaixo:
          </p>
          
          <div style="background-color: #18181b; padding: 20px 24px; border-radius: 12px; margin: 24px 0; border: 1px solid #27272a; border-left: 4px solid #a855f7;">
            <p style="margin: 0 0 8px 0; font-size: 14px; color: #d4d4d8;"><strong style="color: #ffffff;">Seu E-mail:</strong> ${email}</p>
            <p style="margin: 0; font-size: 14px; color: #d4d4d8;"><strong style="color: #ffffff;">Senha Provisória:</strong> <span style="background: #27272a; padding: 4px 10px; border-radius: 6px; font-family: monospace; color: #c084fc; font-weight: bold;">${password}</span></p>
          </div>
          
          <p style="font-size: 13px; color: #71717a; margin-bottom: 32px; line-height: 1.5;">
            🔒 <em>Dica de segurança: Recomendamos que você altere sua senha provisória na aba "Perfil" após o primeiro acesso.</em>
          </p>
          
          <div style="text-align: center; margin-bottom: 24px;">
            <a href="${frontendUrl}/login" style="display: inline-block; background-color: #9333ea; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 14px rgba(147, 51, 234, 0.4);">
              Acessar Minhas Aulas
            </a>
          </div>

          <hr style="border: none; border-top: 1px solid #27272a; margin: 32px 0 20px 0;" />
          <p style="text-align: center; font-size: 12px; color: #52525b; margin: 0;">
            © ${new Date().getFullYear()} BRASAH. Todos os direitos reservados.
          </p>
        </div>
      `
    });
    
    console.log('📧 E-mail de boas-vindas disparado com sucesso para:', email);
    return data;
  } catch (error) {
    console.error('❌ Erro no envio de e-mail pelo Resend:', error);
    throw error;
  }
};

export const sendPasswordResetEmail = async (email, nome, resetUrl) => {
  const resend = getResendClient();
  const emailFrom = process.env.EMAIL_FROM || 'BRASAH <onboarding@resend.dev>';
  const primeiroNome = nome ? nome.split(' ')[0] : 'Aluno';

  if (!resend) {
    console.log(`[SIMULAÇÃO EMAIL] Link de redefinição para ${email}: ${resetUrl}`);
    return { id: 'mock_reset_' + Date.now() };
  }

  try {
    const data = await resend.emails.send({
      from: emailFrom,
      to: email,
      subject: '🔒 Redefinição de Senha — BRASAH',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #09090b; color: #f4f4f5; padding: 36px 30px; border-radius: 16px; border: 1px solid #27272a;">
          <div style="text-align: center; margin-bottom: 32px;">
            <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px;">
              BRASAH
            </h1>
            <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #c084fc; font-weight: 600;">Plataforma Audiovisual</span>
          </div>
          
          <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-bottom: 12px;">Olá, ${primeiroNome}!</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin: 0 0 16px 0;">
            Recebemos uma solicitação para redefinir a senha da sua conta na <strong style="color: #ffffff;">BRASAH</strong>.
          </p>
          <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin: 0 0 24px 0;">
            Para criar sua nova senha, clique no botão seguro abaixo. Este link expira em <strong>30 minutos</strong>:
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="display: inline-block; background-color: #9333ea; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 14px rgba(147, 51, 234, 0.4);">
              Redefinir Minha Senha
            </a>
          </div>

          <p style="font-size: 13px; color: #71717a; line-height: 1.5; margin: 0 0 16px 0;">
            Se o botão acima não funcionar, você pode copiar e colar o link abaixo diretamente em seu navegador:
          </p>
          <p style="font-size: 12px; word-break: break-all; background-color: #18181b; padding: 12px; border-radius: 8px; color: #c084fc; border: 1px solid #27272a; margin-bottom: 24px;">
            ${resetUrl}
          </p>

          <p style="font-size: 13px; color: #71717a; line-height: 1.5;">
            <em>Se você não solicitou a redefinição de senha, nenhuma ação é necessária. Sua senha atual permanecerá segura e inalterada.</em>
          </p>

          <hr style="border: none; border-top: 1px solid #27272a; margin: 32px 0 20px 0;" />
          <p style="text-align: center; font-size: 12px; color: #52525b; margin: 0;">
            © ${new Date().getFullYear()} BRASAH. Todos os direitos reservados.
          </p>
        </div>
      `
    });

    console.log('📧 E-mail de redefinição de senha disparado com sucesso para:', email);
    return data;
  } catch (error) {
    console.error('❌ Erro no envio de e-mail de recuperação pelo Resend:', error);
    throw error;
  }
};