import { Resend } from 'resend';

export const sendWelcomeEmail = async (email, password, courseName) => {
  // 1. Instanciamos o Resend DENTRO da função. 
  // Isso garante que o arquivo .env já foi totalmente carregado pelo sistema.
  if (!process.env.RESEND_API_KEY) {
    throw new Error("⚠️ ERRO: Chave RESEND_API_KEY não encontrada no arquivo .env");
  }
  
  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const data = await resend.emails.send({
      from: 'BSH Filmes <onboarding@resend.dev>', 
      to: email,
      subject: '🎬 Seu acesso chegou! Bem-vindo(a) à BSH Filmes',
      html: `
        <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0f0f13; color: #e2e8f0; padding: 30px; border-radius: 12px; border: 1px solid #2a2a35;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">BSH <span style="color: #c952ff;">FILMES</span></h1>
          </div>
          <h2 style="color: #ffffff; font-size: 20px;">Bem-vindo(a) à plataforma!</h2>
          <p style="font-size: 16px; line-height: 1.5; color: #a0aec0;">
            Sua matrícula no curso <strong>${courseName}</strong> foi confirmada com sucesso. Estamos muito felizes em ter você conosco!
          </p>
          <p style="font-size: 16px; line-height: 1.5; color: #a0aec0;">
            Para acessar a sua área de aluno e começar a assistir às aulas agora mesmo, utilize os dados abaixo:
          </p>
          <div style="background-color: #1a1a24; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #c952ff;">
            <p style="margin: 0 0 10px 0; font-size: 15px;"><strong>Seu E-mail:</strong> ${email}</p>
            <p style="margin: 0; font-size: 15px;"><strong>Senha Provisória:</strong> <span style="background: #2a2a35; padding: 4px 8px; border-radius: 4px; font-family: monospace; color: #c952ff;">${password}</span></p>
          </div>
          <p style="font-size: 14px; color: #718096; margin-bottom: 30px;">
            <em>Dica de segurança: Recomendamos que você altere esta senha na aba "Perfil" logo após o seu primeiro login.</em>
          </p>
          <div style="text-align: center;">
            <a href="http://localhost:5173/login" style="display: inline-block; background-color: #c952ff; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold; font-size: 16px;">
              Acessar Minhas Aulas
            </a>
          </div>
        </div>
      `
    });
    
    console.log('📧 E-mail de boas-vindas disparado com sucesso para:', email);
    return data;
  } catch (error) {
    console.error('❌ Erro crítico ao enviar e-mail pelo Resend:', error);
    throw error;
  }
};