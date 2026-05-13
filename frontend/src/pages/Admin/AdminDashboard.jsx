import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, TrendingUp, UserPlus, CreditCard, Activity,
  ArrowUpRight, ArrowDownRight
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext"; // <-- Importando o Hook Global
import "./AdminDashboard.css";

// Dados simulados para o Dashboard
const metrics = [
  { id: 1, label: "Total de Alunos", value: "1,254", icon: Users, growth: "+12%", positive: true },
  { id: 2, label: "Novas Matrículas", value: "85", icon: UserPlus, growth: "+5.4%", positive: true },
  { id: 3, label: "Receita Mensal", value: "R$ 12.450", icon: CreditCard, growth: "+8%", positive: true },
  { id: 4, label: "Taxa de Conclusão", value: "64%", icon: Activity, growth: "-2%", positive: false },
];

const ultimasVendas = [
  { id: 1, aluno: "Marcos Oliveira", curso: "Dev Web Completo", data: "Há 5 min", valor: "R$ 297,00" },
  { id: 2, aluno: "Ana Beatriz", curso: "UI/UX com IA", data: "Há 12 min", valor: "R$ 197,00" },
  { id: 3, aluno: "Ricardo Santos", curso: "Marketing Digital", data: "Há 45 min", valor: "R$ 497,00" },
  { id: 4, aluno: "Julia Lopes", curso: "Dev Web Completo", data: "Há 1h", valor: "R$ 297,00" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  
  // Puxando do Contexto Global
  const { usuario, temaEscuro, toggleTema, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      
      {/* SIDEBAR (Mesma do AdminConteudo para consistência) */}
      <aside className="admin-sidebar glass-card">
        <div className="admin-sidebar-header">
          <div className="logo-text">
            BSH <span className="logo-highlight">ADMIN</span>
          </div>
        </div>

        <nav className="admin-nav">
          <Link to="/admin/dashboard" className="admin-nav-item active">
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link to="/admin/alunos" className="admin-nav-item">
            <Users size={20} />
            Alunos
          </Link>
          <Link to="/admin/conteudo" className="admin-nav-item">
            <Video size={20} />
            Conteúdo
          </Link>
          <Link to="/admin/configuracoes" className="admin-nav-item">
            <Settings size={20} />
            Configurações
          </Link>
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={toggleTema} className="btn-admin-action">
            {temaEscuro ? <Sun size={18} /> : <Moon size={18} />}
            <span>Tema</span>
          </button>
          <button onClick={handleLogout} className="btn-admin-action logout">
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="admin-main fade-in-up">
        
        <header className="admin-header">
          <div>
            {/* Agora puxa o nome do Administrador vindo do Login! */}
            <h1 className="admin-title">Bem-vindo, {usuario?.nome || "Administrador"}</h1>
            <p className="admin-subtitle">Aqui está o que está acontecendo na BSH Filmes hoje.</p>
          </div>
        </header>

        {/* GRID DE MÉTRICAS */}
        <section className="metrics-grid">
          {metrics.map((m) => (
            <div key={m.id} className="metric-card glass-card">
              <div className="metric-header">
                <div className="metric-icon">
                  <m.icon size={20} />
                </div>
                <div className={`metric-growth ${m.positive ? 'positive' : 'negative'}`}>
                  {m.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {m.growth}
                </div>
              </div>
              <div className="metric-body">
                <span className="metric-value">{m.value}</span>
                <span className="metric-label">{m.label}</span>
              </div>
            </div>
          ))}
        </section>

        {/* ÁREA DE GRÁFICOS E ATIVIDADE */}
        <div className="dashboard-charts-row">
          
          {/* Box de Gráfico (Simulado com CSS) */}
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

          {/* Últimas Vendas / Matrículas */}
          <section className="recent-activity glass-card">
            <div className="box-header">
              <h3>Últimas Matrículas</h3>
            </div>
            <div className="activity-list">
              {ultimasVendas.map((venda) => (
                <div key={venda.id} className="activity-item">
                  <div className="activity-user-info">
                    <span className="user-name">{venda.aluno}</span>
                    <span className="user-course">{venda.curso}</span>
                  </div>
                  <div className="activity-meta">
                    <span className="meta-price">{venda.valor}</span>
                    <span className="meta-time">{venda.data}</span>
                  </div>
                </div>
              ))}
            </div>
            <button className="btn-view-all">Ver todos os alunos</button>
          </section>

        </div>
      </main>
    </div>
  );
}