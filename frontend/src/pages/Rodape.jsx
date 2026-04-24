import React from 'react';
import { FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa'; // Ícones oficiais perfeitos
import '../pages/Rodape.css'; // Confirme se o caminho está correto

const Rodape = () => {
  return (
    <footer className="rodape-container">
      {/* Linha de brilho superior para separar suavemente a seção */}
      <div className="rodape-glow"></div>

      <div className="rodape-conteudo">
        
        {/* Seção Superior */}
        <div className="rodape-superior">
          
          {/* Logo em Texto (Não quebra nunca) e Descrição */}
          <div className="rodape-coluna rodape-marca">
            <div className="logo-text">
              BSH <span className="logo-highlight">FILMES</span>
            </div>
            <p className="rodape-descricao">
              A nova era da edição audiovisual. Transformando iniciantes em profissionais 
              altamente requisitados pelo mercado.
            </p>
          </div>

          {/* Coluna Cursos */}
          <div className="rodape-coluna">
            <h3>Cursos</h3>
            <ul>
              <li><a href="#modulos">Todos os cursos</a></li>
              <li><a href="/login">Para alunos</a></li>
            </ul>
          </div>

          {/* Coluna Redes Sociais */}
          <div className="rodape-coluna">
            <h3>Redes Sociais</h3>
            <div className="rodape-icones">
              <a href="https://instagram.com/seu_perfil" target="_blank" rel="noreferrer" aria-label="Instagram" className="social-icon">
                <FaInstagram size={22} />
              </a>
              <a href="https://wa.me/5599999999999" target="_blank" rel="noreferrer" aria-label="WhatsApp" className="social-icon">
                <FaWhatsapp size={22} />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" className="social-icon">
                <FaYoutube size={22} />
              </a>
            </div>
          </div>

        </div>

        {/* Linha Divisória */}
        <hr className="rodape-divisor" />

        {/* Seção Inferior */}
        <div className="rodape-inferior">
          <p>© {new Date().getFullYear()} <strong>BSH Filmes</strong>. Todos os direitos reservados.</p>
          <p className="rodape-creditos">
            Desenvolvido por <span className="dev-name">FLXCHE</span>
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Rodape;