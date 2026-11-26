import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import logoFallback from "../../assets/absolutemobile.png";

export default function PoliticaPrivacidade() {
  const { logoUrl, platformSettings } = useAuth();
  const [logoErro, setLogoErro] = useState(false);

  useEffect(() => {
    setLogoErro(false);
  }, [logoUrl]);

  const currentLogo = logoUrl && !logoErro ? logoUrl : logoFallback;
  const supportEmail =
    platformSettings?.supportEmail || "suporte@absolutemobile.com.br";

  return (
    <div
      className="futuristic-bg"
      style={{
        minHeight: "100vh",
        backgroundColor: "#050811",
        color: "#e2e8f0",
        padding: "40px 20px 80px",
      }}
    >
      <div style={{ maxWidth: "860px", margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "32px",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <Link to="/" aria-label="Voltar para a página inicial">
            <img
              src={currentLogo}
              alt="ABSOLUTE MOBILE"
              style={{ height: "42px", objectFit: "contain" }}
              onError={() => setLogoErro(true)}
            />
          </Link>

          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "#38bdf8",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={16} />
            Voltar ao início
          </Link>
        </header>

        <article
          className="glass-card"
          style={{
            background: "rgba(11, 18, 33, 0.85)",
            border: "1px solid rgba(0, 139, 255, 0.25)",
            borderRadius: "16px",
            padding: "36px 32px",
            lineHeight: 1.75,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "#008BFF",
              fontSize: "13px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: "8px",
            }}
          >
            <Lock size={16} />
            Privacidade & LGPD
          </div>

          <h1
            style={{
              color: "#ffffff",
              fontSize: "28px",
              fontWeight: 800,
              margin: "0 0 8px 0",
            }}
          >
            Política de Privacidade — ABSOLUTE MOBILE
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "28px" }}>
            Última atualização: Novembro de 2026
          </p>

          <section style={{ marginBottom: "24px" }}>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              1. Compromisso com a Proteção de Dados
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px" }}>
              A <strong>ABSOLUTE MOBILE</strong> respeita a sua privacidade e trata seus dados pessoais em conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018). Esta política explica como coletamos, utilizamos e protegemos suas informações.
            </p>
          </section>

          <section style={{ marginBottom: "24px" }}>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              2. Dados Coletados
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px" }}>
              Coletamos apenas os dados necessários para a prestação do serviço educacional: nome completo, endereço de e-mail, foto de perfil (opcional), histórico de matrículas e progresso nas aulas. Os dados financeiros e de cartão são processados exclusivamente pela intermediadora de pagamentos (Kiwify) e não são armazenados em nossos servidores.
            </p>
          </section>

          <section style={{ marginBottom: "24px" }}>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              3. Finalidade do Tratamento
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px" }}>
              Seus dados são utilizados para liberar seu acesso às aulas, registrar seu progresso de estudo, enviar comunicações transacionais (como dados de acesso e redefinição de senha) e prestar suporte técnico quando solicitado. Não comercializamos nem compartilhamos dados pessoais com terceiros para fins publicitários.
            </p>
          </section>

          <section style={{ marginBottom: "24px" }}>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              4. Segurança das Informações
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px" }}>
              Adotamos práticas técnicas de segurança, incluindo criptografia de senhas, tokens com hash criptográfico para recuperação de acesso, comunicação via HTTPS e controle estrito de permissões administrativas.
            </p>
          </section>

          <section>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              5. Direitos do Titular e Contato
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px", margin: 0 }}>
              Você pode atualizar seus dados cadastrais diretamente na área <strong>Meu Perfil</strong> da plataforma ou solicitar esclarecimentos, correção ou exclusão de dados pelo e-mail{" "}
              <a
                href={`mailto:${supportEmail}`}
                style={{ color: "#38bdf8", textDecoration: "none" }}
              >
                {supportEmail}
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}