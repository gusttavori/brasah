import React, { useState, useEffect, useCallback } from 'react';
import { courseService } from '../../services/courseService'; 
import { lessonService } from '../../services/lessonService';
import { Loader2 } from 'lucide-react';
import './carrossel.css';

// Imagens premium que vão revezar nos seus módulos dinâmicos
const imagensFallback = [
  "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600",
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600",
  "https://images.unsplash.com/photo-1493238792000-811347007739?q=80&w=600",
  "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=600"
];

const CarrosselModulosHolo = () => {
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [estaPausado, setEstaPausado] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);

  const linkKiwify = "https://pay.kiwify.com.br/SEU_LINK_AQUI";

  // BUSCA OS DADOS REAIS DO BANCO AO CARREGAR A LANDING PAGE
  useEffect(() => {
    async function carregarModulosReais() {
      try {
        setLoading(true);
        // 1. Usa a rota PÚBLICA para não ser bloqueado!
        const cursos = await courseService.listarPublicos();
        
        if (cursos && cursos.length > 0) {
          const cursoPrincipalId = cursos[0].id;
          
          // 2. Usa a rota PÚBLICA para os módulos também
          const dados = await lessonService.listarPorCursoPublico(cursoPrincipalId);
          const modulosReais = dados.modulos || [];

          // 3. Formata os dados para o visual 3D
          const modulosFormatados = modulosReais.map((mod, index) => ({
            id: mod.id,
            numero: (index + 1).toString(),
            titulo: mod.title || mod.titulo, 
            descricao: `Conteúdo destravado: Acesso a todas as aulas práticas do módulo ${mod.title || mod.titulo}.`,
            imagemUrl: imagensFallback[index % imagensFallback.length] 
          }));

          setItens(modulosFormatados);
        }
      } catch (error) {
        console.error("Erro ao puxar módulos para a Landing Page", error);
      } finally {
        setLoading(false);
      }
    }

    carregarModulosReais();
  }, []);

  const rotacionarDireita = useCallback(() => {
    if (bloqueado || itens.length <= 1) return;
    setBloqueado(true);
    setItens((prev) => {
      const novoArr = [...prev];
      const primeiro = novoArr.shift();
      novoArr.push(primeiro);
      return novoArr;
    });
    setTimeout(() => setBloqueado(false), 600);
  }, [bloqueado, itens.length]);

  const rotacionarEsquerda = () => {
    if (bloqueado || itens.length <= 1) return;
    setBloqueado(true);
    setItens((prev) => {
      const novoArr = [...prev];
      const ultimo = novoArr.pop();
      novoArr.unshift(ultimo);
      return novoArr;
    });
    setTimeout(() => setBloqueado(false), 600);
  };

  useEffect(() => {
    let intervalo;
    if (!estaPausado && itens.length > 1) {
      intervalo = setInterval(rotacionarDireita, 4000); 
    }
    return () => clearInterval(intervalo);
  }, [estaPausado, rotacionarDireita, itens.length]);

  return (
    <section className="holo-container" id="modulos">
      <div className="holo-content-wrapper">
        
        <div className="section-header fade-in-up">
          <div className="section-eyebrow">
            <span className="badge-dot"></span>
            A Trilha
          </div>
          <h2 className="holo-main-title">
            Os Módulos de <span className="text-gradient">Conhecimento</span>
          </h2>
        </div>
        
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
            <Loader2 size={40} className="spinner-icon" color="#c952ff" />
          </div>
        ) : itens.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#888', padding: '40px 0' }}>
            Nenhum módulo cadastrado neste curso ainda.
          </div>
        ) : (
          <div 
            className="holo-stage"
            onMouseEnter={() => setEstaPausado(true)}
            onMouseLeave={() => setEstaPausado(false)}
          >
            <div className="holo-card-stack">
              {itens.map((item, index) => {
                let classePosicao = "holo-item-hidden";
                if (index === 0) classePosicao = "holo-item-back holo-left";
                if (index === 1) classePosicao = "holo-item-front";
                if (index === 2) classePosicao = "holo-item-back holo-right";

                return (
                  <div key={item.id} className={`holo-item ${classePosicao}`}>
                    <div className="holo-card">
                      <img src={item.imagemUrl} alt={item.titulo} className="holo-card-bg" />
                      
                      {classePosicao === 'holo-item-front' && (
                        <div className="holo-data-overlay">
                          <div className="holo-grid-pattern"></div>
                          <div className="holo-scanline"></div>
                        </div>
                      )}

                      <div className="holo-card-content">
                        <div className="holo-modulo-id">Módulo <span>{item.numero}</span></div>
                        <h3 className="holo-modulo-title">{item.titulo}</h3>
                        <p className="holo-modulo-desc">{item.descricao}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button className="holo-nav-btn nav-left" onClick={rotacionarEsquerda}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button className="holo-nav-btn nav-right" onClick={rotacionarDireita}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
        )}

        <div className="holo-footer-text fade-in-up">
          <h2>Preparado para dominar a edição do absoluto zero?</h2>
          <p>
            O mercado precisa de profissionais, não de amadores. Garanta sua vaga 
            agora e comece a aplicar as técnicas hoje mesmo.
          </p>
          <button className="btn-primary btn-carrossel" onClick={() => window.open(linkKiwify, "_blank")}>
            <span className="icon-wrapper">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            Matricule-se Agora
          </button>
        </div>

      </div>
    </section>
  );
};

export default CarrosselModulosHolo;