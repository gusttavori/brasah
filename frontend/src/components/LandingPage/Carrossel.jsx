import React, { useState, useEffect, useCallback, useRef } from "react";
import { courseService } from "../../services/courseService";
import { lessonService } from "../../services/lessonService";
import api from "../../services/api";
import { Loader2, ChevronLeft, ChevronRight, Play, Gift } from "lucide-react";
import "./carrossel.css";

// Imagens premium que revezam nos módulos dinâmicos
const imagensFallback = [
  "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1493238792000-811347007739?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=600&auto=format&fit=crop",
];

const CarrosselModulosHolo = () => {
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [estaPausado, setEstaPausado] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);

  const touchStartX = useRef(null);
  const lockTimeoutRef = useRef(null);

  const linkKiwify = "https://pay.kiwify.com.br/SEU_LINK_AQUI";

  // Busca os módulos reais e o Módulo Bônus configurado no Admin
  useEffect(() => {
    let ativo = true;

    async function carregarModulosReais() {
      try {
        setLoading(true);
        const [cursos, publicSettingsRes] = await Promise.all([
          courseService.listarPublicos(),
          api.get("/settings/public").catch(() => null),
        ]);

        const publicSettings =
          publicSettingsRes?.data || publicSettingsRes || null;
        let modulosFormatados = [];

        if (ativo && cursos && cursos.length > 0) {
          const cursoPrincipalId = cursos[0].id;
          const dados = await lessonService.listarPorCursoPublico(
            cursoPrincipalId
          );
          const modulosReais = dados?.modulos || [];

          modulosFormatados = modulosReais.map((mod, index) => {
            const tituloModulo =
              mod.title || mod.titulo || `Módulo ${index + 1}`;
            return {
              id: mod.id || `mod-${index}`,
              isBonus: false,
              numero: (index + 1).toString(),
              titulo: tituloModulo,
              descricao:
                mod.description ||
                mod.descricao ||
                `Conteúdo destravado: Acesso a todas as aulas práticas do módulo ${tituloModulo}.`,
              imagemUrl: imagensFallback[index % imagensFallback.length],
            };
          });
        }

        // Adiciona o Módulo Bônus (Google Drive + Capa) ao final da trilha na tela inicial
        if (ativo && publicSettings?.hasBonus) {
          modulosFormatados.push({
            id: "modulo-bonus-exclusivo",
            isBonus: true,
            numero: "Bônus",
            titulo:
              publicSettings.bonusTitle ||
              "Pack Exclusivo de Edição e Recursos",
            descricao:
              publicSettings.bonusDescription ||
              "Acesso exclusivo à pasta oficial no Google Drive com packs, overlays, presets e materiais extras para alunos.",
            imagemUrl:
              publicSettings.bonusCoverUrl ||
              imagensFallback[modulosFormatados.length % imagensFallback.length],
          });
        }

        if (ativo) {
          setItens(modulosFormatados);
        }
      } catch (error) {
        console.error("Erro ao puxar módulos para a Landing Page:", error);
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregarModulosReais();

    return () => {
      ativo = false;
      if (lockTimeoutRef.current) {
        clearTimeout(lockTimeoutRef.current);
      }
    };
  }, []);

  const liberarBloqueio = useCallback(() => {
    if (lockTimeoutRef.current) {
      clearTimeout(lockTimeoutRef.current);
    }
    lockTimeoutRef.current = setTimeout(() => {
      setBloqueado(false);
    }, 550);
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
    liberarBloqueio();
  }, [bloqueado, itens.length, liberarBloqueio]);

  const rotacionarEsquerda = useCallback(() => {
    if (bloqueado || itens.length <= 1) return;
    setBloqueado(true);
    setItens((prev) => {
      const novoArr = [...prev];
      const ultimo = novoArr.pop();
      novoArr.unshift(ultimo);
      return novoArr;
    });
    liberarBloqueio();
  }, [bloqueado, itens.length, liberarBloqueio]);

  // Autoplay com pausa ao passar o mouse ou focar via teclado
  useEffect(() => {
    if (estaPausado || itens.length <= 1) return;

    const intervalo = setInterval(rotacionarDireita, 4500);
    return () => clearInterval(intervalo);
  }, [estaPausado, rotacionarDireita, itens.length]);

  // Gestos de toque (Swipe) para mobile
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setEstaPausado(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const limiteSwipe = 45;

    if (deltaX > limiteSwipe) {
      rotacionarEsquerda();
    } else if (deltaX < -limiteSwipe) {
      rotacionarDireita();
    }

    touchStartX.current = null;
    setEstaPausado(false);
  };

  // Navegação por setas do teclado
  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      rotacionarEsquerda();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      rotacionarDireita();
    }
  };

  // Identifica qual item está no centro da tela
  const itemAtivo = itens.length >= 3 ? itens[1] : itens[0];
  const totalModulosRegulares = itens.filter((item) => !item.isBonus).length;

  const obterClassePosicao = (index, total) => {
    if (total === 1) return "holo-item-front";
    if (total === 2) {
      return index === 0 ? "holo-item-front" : "holo-item-back holo-right";
    }
    if (index === 0) return "holo-item-back holo-left";
    if (index === 1) return "holo-item-front";
    if (index === 2) return "holo-item-back holo-right";
    return "holo-item-hidden";
  };

  return (
    <section
      className="holo-container"
      id="trilha-modulos"
      aria-labelledby="trilha-heading"
    >
      <div className="holo-content-wrapper">
        <div className="section-header fade-in-up">
          <div className="section-eyebrow">
            <span className="badge-dot" aria-hidden="true"></span>
            A Trilha
          </div>
          <h2 id="trilha-heading" className="holo-main-title">
            Os Módulos de <span className="text-gradient">Conhecimento</span>
          </h2>
        </div>

        {loading ? (
          <div
            className="holo-feedback-box"
            role="status"
            aria-live="polite"
          >
            <Loader2
              size={40}
              className="spinner-icon"
              color="#008BFF"
              aria-hidden="true"
            />
            <span className="sr-only">Carregando módulos do curso...</span>
          </div>
        ) : itens.length === 0 ? (
          <div className="holo-feedback-box holo-empty">
            Nenhum módulo cadastrado neste curso ainda.
          </div>
        ) : (
          <div
            className="holo-stage"
            role="region"
            aria-roledescription="carrossel"
            aria-label="Módulos do curso ABSOLUTE MOBILE"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setEstaPausado(true)}
            onMouseLeave={() => setEstaPausado(false)}
            onFocus={() => setEstaPausado(true)}
            onBlur={() => setEstaPausado(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="holo-card-stack">
              {itens.map((item, index) => {
                const classePosicao = obterClassePosicao(index, itens.length);
                const isFront = classePosicao === "holo-item-front";

                return (
                  <article
                    key={item.id}
                    className={`holo-item ${classePosicao}`}
                    aria-hidden={!isFront}
                  >
                    <div
                      className="holo-card"
                      style={
                        item.isBonus
                          ? {
                              borderColor: "rgba(56, 189, 248, 0.55)",
                              boxShadow:
                                "0 18px 45px rgba(0, 139, 255, 0.22)",
                            }
                          : undefined
                      }
                    >
                      <img
                        src={item.imagemUrl}
                        alt=""
                        aria-hidden="true"
                        className="holo-card-bg"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src =
                            imagensFallback[index % imagensFallback.length];
                        }}
                      />

                      {isFront && (
                        <div className="holo-data-overlay" aria-hidden="true">
                          <div className="holo-grid-pattern"></div>
                          <div className="holo-scanline"></div>
                        </div>
                      )}

                      <div className="holo-card-content">
                        <div
                          className="holo-modulo-id"
                          style={
                            item.isBonus
                              ? {
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                }
                              : undefined
                          }
                        >
                          {item.isBonus && (
                            <Gift size={14} aria-hidden="true" />
                          )}
                          Módulo <span>{item.numero}</span>
                        </div>
                        <h3 className="holo-modulo-title">{item.titulo}</h3>
                        <p className="holo-modulo-desc">{item.descricao}</p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {itens.length > 1 && (
              <div className="holo-controls">
                <button
                  type="button"
                  className="holo-nav-btn nav-left"
                  onClick={rotacionarEsquerda}
                  disabled={bloqueado}
                  aria-label="Módulo anterior"
                >
                  <ChevronLeft size={24} aria-hidden="true" />
                </button>

                {itemAtivo && (
                  <span className="holo-counter" aria-live="polite">
                    {itemAtivo.isBonus
                      ? "Módulo Bônus • Exclusivo"
                      : `Módulo ${itemAtivo.numero} de ${totalModulosRegulares}`}
                  </span>
                )}

                <button
                  type="button"
                  className="holo-nav-btn nav-right"
                  onClick={rotacionarDireita}
                  disabled={bloqueado}
                  aria-label="Próximo módulo"
                >
                  <ChevronRight size={24} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="holo-footer-text fade-in-up">
          <h2>Preparado para gravar e editar no celular do absoluto zero?</h2>
          <p>
            O mercado precisa de videomakers ágeis que entregam resultado.
            Garanta sua vaga agora e comece a produzir vídeos de alto impacto
            hoje mesmo.
          </p>
          <a
            href={linkKiwify}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary btn-carrossel"
          >
            <Play size={18} fill="currentColor" aria-hidden="true" />
            Matricule-se Agora
          </a>
        </div>
      </div>
    </section>
  );
};

export default CarrosselModulosHolo;