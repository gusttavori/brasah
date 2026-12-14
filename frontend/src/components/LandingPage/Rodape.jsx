import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaInstagram, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { useAuth } from "../../contexts/AuthContext";
import "./Rodape.css";
import logoFallback from "../../assets/absolutemobile.png";

const Rodape = () => {
  const { logoUrl, platformSettings } = useAuth();
  const [logoErro, setLogoErro] = useState(false);

  useEffect(() => {
    setLogoErro(false);
  }, [logoUrl]);

  const handleScrollToModules = (e) => {
    const modulesSection = document.getElementById("modulos");
    if (modulesSection) {
      e.preventDefault();
      modulesSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const currentLogo = logoUrl && !logoErro ? logoUrl : logoFallback;
  const supportEmail =
    platformSettings?.supportEmail || "suporte@absolutemobile.com.br";

  return (
    <footer className="rodape-container">
      <div className="rodape-glow" aria-hidden="true"></div>

      <div className="rodape-conteudo">
        <div className="rodape-superior">
          {/* Logo e Descrição */}
          <div className="rodape-coluna rodape-marca">
            <div className="logo-text">
              <img
                src={currentLogo}
                alt="ABSOLUTE MOBILE"
                className="rodape-logo-img"
                onError={() => setLogoErro(true)}
                loading="lazy"
                decoding="async"
              />
            </div>
            <p className="rodape-descricao">
              A nova era do VideoMaker Mobile por Gustavo Messeder (@brasah7).
              Transformando iniciantes em referências em aftermovies, eventos e
              vídeos comerciais.
            </p>
          </div>

          {/* Coluna Plataforma */}
          <nav className="rodape-coluna" aria-label="Links da plataforma">
            <h3>Plataforma</h3>
            <ul>
              <li>
                <a href="/#modulos" onClick={handleScrollToModules}>
                  Trilha de Cursos
                </a>
              </li>
              <li>
                <Link to="/login">Área do Aluno</Link>
              </li>
              <li>
                <a href={`mailto:${supportEmail}`}>Suporte Técnico</a>
              </li>
              <li>
                <Link to="/termos">Termos de Uso</Link>
              </li>
              <li>
                <Link to="/privacidade">Política de Privacidade</Link>
              </li>
            </ul>
          </nav>

          {/* Coluna Redes Sociais */}
          <div className="rodape-coluna">
            <h3>Redes Sociais</h3>
            <div className="rodape-icones">
              <a
                href="https://instagram.com/brasah7"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram do @brasah7 (abre em nova aba)"
                className="social-icon"
              >
                <FaInstagram size={22} aria-hidden="true" />
              </a>
              <a
                href="https://wa.me/5599999999999"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp da ABSOLUTE MOBILE (abre em nova aba)"
                className="social-icon"
              >
                <FaWhatsapp size={22} aria-hidden="true" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube da ABSOLUTE MOBILE (abre em nova aba)"
                className="social-icon"
              >
                <FaYoutube size={22} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <hr className="rodape-divisor" />

        <div className="rodape-inferior">
          <p>
            © {new Date().getFullYear()} <strong>ABSOLUTE MOBILE</strong>. Todos os direitos reservados.
          </p>
          <p className="rodape-creditos">
            Plataforma Oficial <span className="dev-name">ABSOLUTE</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Rodape;