import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, TrendingUp, UserPlus, CreditCard, Activity,
  ArrowUpRight, ArrowDownRight, RefreshCcw, Loader2
} from "lucide-react";
import toast from 'react-hot-toast';
import { useAuth } from "../../contexts/AuthContext"; 
import { adminService } from "../../services/adminService";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import "./AdminDashboard.css";


export default function AdminDashboard() {
  const navigate = useNavigate();
  const { usuario, temaEscuro, toggleTema, logout } = useAuth();

  // Estados Dinâmicos (Banco de Dados Real)
  const [loading, setLoading] = useState(true);
  const [estatisticas, setEstatisticas] = useState(null);
  const [transacoesKiwify, setTransacoesKiwify] = useState([]);

  useEffect(() => {
    carregarDashboard();
  }, []);

  async function carregarDashboard() {
    try {
      setLoading(true);
      const data = await adminService.obterEstatisticasDashboard();
      setEstatisticas(data.stats);
      setTransacoesKiwify(data.transacoes);
    } catch (error) {
      console.error("Erro ao buscar métricas:", error);
      toast.error("Erro ao conectar com o banco de dados.");
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Mapeia os dados reais do banco para o visual dos 4 cards de cima
  const metrics = [
    { id: 1, label: "Total de Alunos", value: estatisticas?.totalAlunos || "0", icon: Users, subtext: "Alunos cadastrados", positive: true },
    { id: 2, label: "Novas Matrículas", value: estatisticas?.novasMatriculas || "0", icon: UserPlus, subtext: "Últimos 30 dias", positive: true },
    { id: 3, label: "Receita (Matrículas)", value: estatisticas?.receitaMensal || "R$ 0,00", icon: CreditCard, subtext: "Matrículas ativas", positive: true },
    { id: 4, label: "Aulas Concluídas", value: estatisticas?.aulasConcluidas || "0", icon: Activity, subtext: "Engajamento total", positive: true },
  ];

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      <AdminSidebar activeTab="dashboard" />

      {/* CONTEÚDO PRINCIPAL */}
      <main className="admin-main fade-in-up">

        
        <header className="admin-header">
          <div>
            <h1 className="admin-title">Bem-vindo, {usuario?.nome || "Administrador"}</h1>
            <p className="admin-subtitle">Aqui está o que está acontecendo na BRASAH hoje.</p>
          </div>
        </header>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
              <div className="skeleton-box" style={{ height: '110px' }}></div>
              <div className="skeleton-box" style={{ height: '110px' }}></div>
              <div className="skeleton-box" style={{ height: '110px' }}></div>
              <div className="skeleton-box" style={{ height: '110px' }}></div>
            </div>
            <div className="skeleton-box" style={{ height: '320px', borderRadius: '16px' }}></div>
          </div>
        ) : (
          <>
            {/* GRID DE MÉTRICAS REAIS */}
            <section className="metrics-grid">
              {metrics.map((m) => (
                <div key={m.id} className="metric-card glass-card">
                  <div className="metric-header">
                    <div className="metric-icon"><m.icon size={20} /></div>
                    <div className="metric-growth positive" style={{ fontSize: '11px', opacity: 0.85 }}>
                      {m.subtext}
                    </div>
                  </div>
                  <div className="metric-body">
                    <span className="metric-value">{m.value}</span>
                    <span className="metric-label">{m.label}</span>
                  </div>
                </div>
              ))}
            </section>

            {/* ÁREA DE GRÁFICOS E ATIVIDADE REAIS */}
            <div className="dashboard-charts-row">
              
              {/* Box de Gráfico */}
              <section className="chart-box glass-card">
                <div className="box-header">
                  <h3>Engajamento Semanal</h3>
                  <TrendingUp size={18} className="text-gradient-icon" />
                </div>
                <div className="chart-placeholder">
                  <div className="fake-chart-bars">
                    <div className="bar" style={{height: '40%'}}></div>
                    <div className="bar" style={{height: '70%'}}></div>
                    <div className="bar" style={{height: '55%'}}></div>
                    <div className="bar" style={{height: '90%'}}></div>
                    <div className="bar" style={{height: '65%'}}></div>
                    <div className="bar" style={{height: '80%'}}></div>
                    <div className="bar" style={{height: '95%'}}></div>
                  </div>
                  <div className="chart-days">
                    <span>Seg</span><span>Ter</span><span>Qua</span><span>Qui</span><span>Sex</span><span>Sab</span><span>Dom</span>
                  </div>
                </div>
              </section>

              {/* LOG DE TRANSAÇÕES REAIS */}
              <section className="recent-activity glass-card">
                <div className="box-header">
                  <h3>Transações Recentes</h3>
                  <button onClick={carregarDashboard} className="btn-action-small" title="Atualizar Base" style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <RefreshCcw size={16} />
                  </button>
                </div>
                
                <div className="activity-list">
                  {transacoesKiwify.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'center', marginTop: '40px' }}>
                      Nenhuma transação encontrada no banco de dados.
                    </p>
                  ) : (
                    transacoesKiwify.map((tx) => (
                      <div key={tx.id} className="activity-item">
                        <div className="activity-user-info">
                          <span className="user-name">{tx.aluno}</span>
                          <span className="user-course">{tx.curso} • <span style={{ fontFamily: 'monospace', opacity: 0.6 }}>{tx.id}</span></span>
                        </div>
                        <div className="activity-meta">
                          <span className="meta-price">{tx.valor}</span>
                          <span className={`badge-pay ${tx.status.toLowerCase()}`}>
                            {tx.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                {transacoesKiwify.length > 0 && <button className="btn-view-all">Ver relatório completo</button>}
              </section>

            </div>
          </>
        )}
      </main>
    </div>
  );
}