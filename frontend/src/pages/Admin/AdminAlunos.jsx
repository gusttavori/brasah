import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, Video, Settings, LogOut, 
  Sun, Moon, Search, Filter, 
  UserX, ShieldCheck, Mail, Key, Loader2
} from "lucide-react";
import toast from 'react-hot-toast'; 
import { useAuth } from "../../contexts/AuthContext";
import { adminService } from "../../services/adminService"; // <-- Serviço real importado
import AdminSidebar from "../../components/Admin/AdminSidebar";
import "./AdminAlunos.css";

export default function AdminAlunos() {
  const navigate = useNavigate();
  const { temaEscuro, toggleTema, logout } = useAuth();
  
  // Estados Reais
  const [alunos, setAlunos] = useState([]);
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(true);

  // ==========================================
  // BUSCA OS DADOS REAIS NO BANCO AO ABRIR A TELA
  // ==========================================
  useEffect(() => {
    carregarAlunos();
  }, []);

  async function carregarAlunos() {
    try {
      setLoading(true);
      const data = await adminService.listarAlunos();
      // Garante que o estado seja um array, mesmo se a API falhar ou voltar vazia
      setAlunos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao carregar alunos:", error);
      toast.error("Erro ao conectar com o banco de dados.");
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const alunosFiltrados = alunos.filter(aluno => 
    (aluno.nome || "").toLowerCase().includes(busca.toLowerCase()) || 
    (aluno.email || "").toLowerCase().includes(busca.toLowerCase())
  );

  const handleGerarLinkReset = async (aluno) => {
    try {
      const data = await adminService.gerarLinkReset(aluno.id);
      await navigator.clipboard.writeText(data.resetLink);
      
      toast.success(
        <div>
          <strong>Link copiado com sucesso!</strong><br/>
          <span style={{fontSize: '12px', color: '#a0a0a0'}}>Link seguro gerado para {(aluno.nome || "Aluno").split(' ')[0]} (válido por 60 min).</span>
        </div>,
        { duration: 5000 }
      );
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao gerar link de reset.");
    }
  };

  const handleToggleStatus = async (id, statusAtual, alunoNome) => {
    const statusSeguro = statusAtual || "Ativo"; 
    const novoStatus = statusSeguro === "Ativo" ? "Bloqueado" : "Ativo";
    const acaoTexto = novoStatus === "Bloqueado" ? "bloquear" : "desbloquear";

    if (!window.confirm(`Tem certeza que deseja ${acaoTexto} o acesso de ${alunoNome || "este aluno"}?`)) {
      return;
    }
    
    // Atualiza a tela instantaneamente (Otimista)
    setAlunos(alunos.map(aluno => 
      aluno.id === id ? { ...aluno, status: novoStatus } : aluno
    ));

    try {
      await adminService.alterarStatusAluno(id, novoStatus);
      
      if (novoStatus === "Ativo") {
        toast.success(`Acesso de ${alunoNome || "aluno"} liberado com sucesso!`);
      } else {
        toast.error(`Acesso de ${alunoNome || "aluno"} bloqueado.`, { icon: '🛑' });
      }
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao alterar status no servidor.");
      setAlunos(alunos.map(aluno => 
        aluno.id === id ? { ...aluno, status: statusSeguro } : aluno
      ));
    }
  };

  return (
    <div className={`admin-container ${temaEscuro ? 'dark-mode' : 'light-mode'} futuristic-bg`}>
      <AdminSidebar activeTab="alunos" />


      <main className="admin-main fade-in-up">
        <header className="admin-header">
          <div>
            <h1 className="admin-title">Gerenciador de Alunos</h1>
            <p className="admin-subtitle">Visualize o progresso e faça a gestão de acessos dos seus alunos.</p>
          </div>
        </header>

        <section className="admin-toolbar glass-card">
          <div className="search-box-admin">
            <Search size={18} className="search-icon-admin" />
            <input 
              type="text" 
              placeholder="Pesquisar por nome ou e-mail..." 
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <button className="btn-filter-admin"><Filter size={18} /> Filtros</button>
        </section>

        <section className="students-table-container glass-card">
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', color: 'var(--text-secondary)' }}>
              <Loader2 className="spinner-icon" size={40} style={{ marginBottom: '16px' }} />
              <p>Buscando alunos no banco de dados...</p>
            </div>
          ) : (
            <table className="students-table">
              <thead>
                <tr>
                  <th>Aluno</th>
                  <th className="th-email">E-mail</th>
                  <th className="th-course">Curso</th>
                  <th className="th-progress">Progresso</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {alunosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{textAlign: 'center', padding: '40px', color: 'var(--text-secondary)'}}>
                      Nenhum aluno encontrado no banco de dados.
                    </td>
                  </tr>
                ) : (
                  alunosFiltrados.map((aluno) => {
                    const statusAtual = aluno.status || "Ativo"; // Proteção caso o banco não tenha essa coluna ainda

                    return (
                      <tr key={aluno.id}>
                        <td className="td-user">
                          <div className="user-avatar-small">
                            {aluno.avatarUrl ? (
                              <img src={aluno.avatarUrl} alt={aluno.nome} style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} />
                            ) : (
                              (aluno.nome || "A").charAt(0).toUpperCase()
                            )}
                          </div>
                          <span className="user-name-table">{aluno.nome || "Sem Nome"}</span>
                        </td>
                        <td className="td-email">{aluno.email}</td>
                        <td className="td-course">{aluno.curso || "Formação BRASAH"}</td>
                        <td className="td-progress">
                          <div className="progress-mini-wrapper">
                            <div className="progress-mini-bar" style={{ width: `${aluno.progresso || 0}%` }}></div>
                            <span>{aluno.progresso || 0}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge ${statusAtual.toLowerCase()}`}>
                            {statusAtual}
                          </span>
                        </td>
                        <td className="td-actions">
                          <div className="actions-group">
                            <button className="btn-table-action" title="Gerar Link de Redefinição" onClick={() => handleGerarLinkReset(aluno)}>
                              <Key size={16} />
                            </button>
                            <a href={`mailto:${aluno.email}?subject=Suporte%20-%20BRASAH`} className="btn-table-action" title="Enviar E-mail" style={{ textDecoration: 'none' }}>
                              <Mail size={16} />
                            </a>
                            <button 
                              className={`btn-table-action ${statusAtual === 'Ativo' ? 'block' : 'unblock'}`}
                              title={statusAtual === 'Ativo' ? 'Bloquear Aluno' : 'Desbloquear Aluno'}
                              onClick={() => handleToggleStatus(aluno.id, statusAtual, aluno.nome)}
                            >
                              {statusAtual === 'Ativo' ? <UserX size={16} /> : <ShieldCheck size={16} />}
                            </button>

                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          )}
        </section>

      </main>
    </div>
  );
}