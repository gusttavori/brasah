import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  UserPlus,
  CreditCard,
  Activity,
  TrendingUp,
  RefreshCcw,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { adminService } from "../../services/adminService";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import "./AdminDashboard.css";

const DEFAULT_WEEKLY_BARS = [
  { dia: "Seg", valor: 0, total: 0 },
  { dia: "Ter", valor: 0, total: 0 },
  { dia: "Qua", valor: 0, total: 0 },
  { dia: "Qui", valor: 0, total: 0 },
  { dia: "Sex", valor: 0, total: 0 },
  { dia: "Sáb", valor: 0, total: 0 },
  { dia: "Dom", valor: 0, total: 0 },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { usuario, temaEscuro } = useAuth();

  const [loading, setLoading] = useState(true);
  const [estatisticas, setEstatisticas] = useState(null);
  const [transacoesKiwify, setTransacoesKiwify] = useState([]);
  const [engajamentoSemanal, setEngajamentoSemanal] =
    useState(DEFAULT_WEEKLY_BARS);

  useEffect(() => {
    carregarDashboard();
  }, []);

  async function carregarDashboard() {
    try {
      setLoading(true);
      const data = await adminService.obterEstatisticasDashboard();
      setEstatisticas(data.stats);
      setTransacoesKiwify(data.transacoes || []);
      if (
        Array.isArray(data.engajamentoSemanal) &&
        data.engajamentoSemanal.length > 0
      ) {
        setEngajamentoSemanal(data.engajamentoSemanal);
      } else {
        setEngajamentoSemanal(DEFAULT_WEEKLY_BARS);
      }
    } catch (error) {
      console.error("Erro ao buscar métricas:", error);
      toast.error("Erro ao conectar com o banco de dados.");
    } finally {
      setLoading(false);
    }
  }

  const metrics = [
    {
      id: 1,
      label: "Total de Alunos",
      value: estatisticas?.totalAlunos || "0",
      icon: Users,
      subtext: "Alunos cadastrados",
    },
    {
      id: 2,
      label: "Novas Matrículas",
      value: estatisticas?.novasMatriculas || "0",
      icon: UserPlus,
      subtext: "Últimos 30 dias",
    },
    {
      id: 3,
      label: "Receita (Matrículas)",
      value: estatisticas?.receitaMensal || "R$ 0,00",
      icon: CreditCard,
      subtext: "Matrículas ativas",
    },
    {
      id: 4,
      label: "Aulas Concluídas",
      value: estatisticas?.aulasConcluidas || "0",
      icon: Activity,
      subtext: "Engajamento total",
    },
  ];

  return (
    <div
      className={`admin-container admin-dashboard-page ${
        temaEscuro ? "dark-mode" : "light-mode"
      } futuristic-bg`}
    >
      <AdminSidebar activeTab="dashboard" />

      <main id="main-content" tabIndex={-1} className="admin-main fade-in-up">
        <header className="admin-header">
          <div>
            <h1 className="admin-title">
              Bem-vindo, {usuario?.nome || "Administrador"}
            </h1>
            <p className="admin-subtitle">
              Acompanhe as métricas e a saúde da plataforma ABSOLUTE MOBILE em
              tempo real.
            </p>
          </div>
        </header>

        {loading ? (
          <div
            className="dashboard-skeleton-wrapper"
            aria-busy="true"
            aria-label="Carregando métricas do painel"
          >
            <div className="dashboard-skeleton-metrics">
              <div className="skeleton-box skeleton-metric-card"></div>
              <div className="skeleton-box skeleton-metric-card"></div>
              <div className="skeleton-box skeleton-metric-card"></div>
              <div className="skeleton-box skeleton-metric-card"></div>
            </div>
            <div className="skeleton-box skeleton-charts-area"></div>
          </div>
        ) : (
          <>
            {/* GRID DE MÉTRICAS REAIS */}
            <section
              className="metrics-grid"
              aria-label="Indicadores principais da plataforma"
            >
              {metrics.map((m) => (
                <article key={m.id} className="metric-card glass-card">
                  <div className="metric-header">
                    <div className="metric-icon" aria-hidden="true">
                      <m.icon size={20} />
                    </div>
                    <span className="metric-growth positive">{m.subtext}</span>
                  </div>
                  <div className="metric-body">
                    <span className="metric-value">{m.value}</span>
                    <span className="metric-label">{m.label}</span>
                  </div>
                </article>
              ))}
            </section>

            {/* ÁREA DE GRÁFICOS E ATIVIDADE */}
            <div className="dashboard-charts-row">
              {/* Box de Gráfico */}
              <section
                className="chart-box glass-card"
                aria-labelledby="heading-engajamento"
              >
                <div className="box-header">
                  <h2 id="heading-engajamento">Engajamento Semanal</h2>
                  <TrendingUp
                    size={18}
                    className="chart-trend-icon"
                    aria-hidden="true"
                  />
                </div>
                <div
                  className="chart-placeholder"
                  role="img"
                  aria-label="Gráfico de barras de engajamento semanal de segunda a domingo"
                >
                  <div className="fake-chart-bars">
                    {engajamentoSemanal.map((item) => {
                      const valorNum = Number(item.valor) || 0;
                      const altura =
                        valorNum > 0 ? Math.min(100, Math.max(12, valorNum)) : 6;
                      return (
                        <div
                          key={item.dia}
                          className="bar"
                          style={{ height: `${altura}%` }}
                          title={
                            item.total !== undefined
                              ? `${item.dia}: ${item.total} aula(s) concluída(s)`
                              : `${item.dia}: ${valorNum}%`
                          }
                        ></div>
                      );
                    })}
                  </div>
                  <div className="chart-days">
                    {engajamentoSemanal.map((item) => (
                      <span key={item.dia}>{item.dia}</span>
                    ))}
                  </div>
                </div>
              </section>

              {/* LOG DE TRANSAÇÕES REAIS */}
              <section
                className="recent-activity glass-card"
                aria-labelledby="heading-transacoes"
              >
                <div className="box-header">
                  <h2 id="heading-transacoes">Transações Recentes</h2>
                  <button
                    type="button"
                    onClick={carregarDashboard}
                    className="btn-refresh-dashboard"
                    title="Atualizar base de transações"
                    aria-label="Atualizar transações recentes"
                  >
                    <RefreshCcw size={16} aria-hidden="true" />
                  </button>
                </div>

                <div className="activity-list">
                  {transacoesKiwify.length === 0 ? (
                    <div className="empty-transactions">
                      <div
                        className="empty-transactions-icon"
                        aria-hidden="true"
                      >
                        <CreditCard size={28} />
                      </div>
                      <h3>Nenhuma transação registrada</h3>
                      <p>
                        As transações via webhook da Kiwify e matrículas geradas
                        aparecerão listadas aqui.
                      </p>
                      <button
                        type="button"
                        className="btn-secondary btn-reload-tx"
                        onClick={carregarDashboard}
                      >
                        Recarregar
                      </button>
                    </div>
                  ) : (
                    transacoesKiwify.map((tx) => {
                      const statusTx = tx.status || "Pendente";
                      return (
                        <div key={tx.id} className="activity-item">
                          <div className="activity-user-info">
                            <span className="user-name">{tx.aluno}</span>
                            <span className="user-course">
                              {tx.curso}{" "}
                              <span className="tx-id-mono">#{tx.id}</span>
                            </span>
                          </div>
                          <div className="activity-meta">
                            <span className="meta-price">{tx.valor}</span>
                            <span
                              className={`badge-pay ${statusTx.toLowerCase()}`}
                            >
                              {statusTx}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {transacoesKiwify.length > 0 && (
                  <button
                    type="button"
                    className="btn-view-all"
                    onClick={() => navigate("/admin/alunos")}
                  >
                    Ver todos os alunos
                  </button>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}