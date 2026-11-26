import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import logoFallback from "../../assets/absolutemobile.png";

export default function TermosUso() {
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
            <ShieldCheck size={16} />
            Documento Legal
          </div>

          <h1
            style={{
              color: "#ffffff",
              fontSize: "28px",
              fontWeight: 800,
              margin: "0 0 8px 0",
            }}
          >
            Termos de Uso — ABSOLUTE MOBILE
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "28px" }}>
            Última atualização: Novembro de 2026
          </p>

          <section style={{ marginBottom: "24px" }}>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              1. Aceitação dos Termos
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px" }}>
              Ao acessar a plataforma <strong>ABSOLUTE MOBILE</strong>, criar uma conta ou adquirir qualquer formação disponível, você concorda integralmente com estes Termos de Uso. Caso não concorde com alguma condição, não utilize nossos serviços.
            </p>
          </section>

          <section style={{ marginBottom: "24px" }}>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              2. Acesso à Plataforma e Conta do Aluno
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px" }}>
              Após a confirmação do pagamento pela plataforma processadora (Kiwify), as credenciais de acesso são enviadas para o e-mail informado no momento da compra. O acesso é estritamente pessoal, individual e intransferível, sendo proibido o compartilhamento de login e senha com terceiros.
            </p>
          </section>

          <section style={{ marginBottom: "24px" }}>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              3. Propriedade Intelectual
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px" }}>
              Todo o conteúdo disponibilizado na ABSOLUTE MOBILE — incluindo videoaulas, materiais complementares, presets, identidade visual, textos e marcas — é protegido pela legislação brasileira de direitos autorais. É expressamente proibida a reprodução, distribuição, revenda, gravação de tela ou compartilhamento não autorizado do conteúdo.
            </p>
          </section>

          <section style={{ marginBottom: "24px" }}>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              4. Pagamentos, Garantia e Reembolso
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px" }}>
              Em conformidade com o artigo 49 do Código de Defesa do Consumidor, o aluno dispõe do prazo legal de 7 (sete) dias corridos, contados a partir da confirmação da compra, para solicitar o cancelamento e reembolso integral diretamente pela plataforma de pagamento. Após a confirmação do reembolso ou chargeback, o acesso ao curso é automaticamente revogado.
            </p>
          </section>

          <section style={{ marginBottom: "24px" }}>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              5. Suspensão ou Bloqueio de Acesso
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px" }}>
              A administração reserva-se o direito de suspender ou bloquear contas em caso de violação destes termos, uso simultâneo abusivo, tentativa de pirataria ou fraude financeira.
            </p>
          </section>

          <section>
            <h2 style={{ color: "#ffffff", fontSize: "18px", marginBottom: "8px" }}>
              6. Contato e Suporte
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "15px", margin: 0 }}>
              Para dúvidas relacionadas a estes Termos de Uso ou suporte técnico, entre em contato pelo e-mail{" "}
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