import React, { useState, useEffect, useMemo } from "react";
import {
  Users,
  Search,
  UserX,
  ShieldCheck,
  Mail,
  Key,
  Loader2,
  X,
  UserPlus,
  CheckCircle2,
  Copy,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { adminService } from "../../services/adminService";
import api from "../../services/api";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import "./AdminAlunos.css";

export default function AdminAlunos() {
  const { temaEscuro } = useAuth();

  const [alunos, setAlunos] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [loading, setLoading] = useState(true);

  // Estados do Modal de Cadastro Manual
  const [modalAberto, setModalAberto] = useState(false);
  const [salvandoAluno, setSalvandoAluno] = useState(false);
  const [resultadoCadastro, setResultadoCadastro] = useState(null);
  const [formAluno, setFormAluno] = useState({
    nome: "",
    email: "",
    courseId: "",
    password: "",
    sendEmail: true,
  });

  useEffect(() => {
    carregarAlunos();
    carregarCursos();
  }, []);

  useEffect(() => {
    if (!modalAberto) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !salvandoAluno) {
        fecharModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalAberto, salvandoAluno]);

  async function carregarAlunos() {
    try {
      setLoading(true);
      const data = await adminService.listarAlunos();
      setAlunos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao carregar alunos:", error);
      toast.error("Erro ao conectar com o banco de dados.");
    } finally {
      setLoading(false);
    }
  }

  async function carregarCursos() {
    try {
      const response = await api.get("/courses");
      const lista = Array.isArray(response.data)
        ? response.data
        : response.data?.courses || response.data?.data || [];
      setCursos(lista);
    } catch (error) {
      console.warn("Não foi possível carregar a lista de cursos:", error);
    }
  }

  const abrirModalNovoAluno = () => {
    setResultadoCadastro(null);
    setFormAluno({
      nome: "",
      email: "",
      courseId: cursos.length === 1 ? cursos[0].id : "",
      password: "",
      sendEmail: true,
    });
    setModalAberto(true);
  };

  const fecharModal = () => {
    if (salvandoAluno) return;
    setModalAberto(false);
    setResultadoCadastro(null);
  };

  const handleCadastrarAluno = async (e) => {
    e.preventDefault();

    if (!formAluno.email.trim()) {
      toast.error("Informe o e-mail do aluno.");
      return;
    }

    try {
      setSalvandoAluno(true);
      const payload = {
        nome: formAluno.nome.trim(),
        email: formAluno.email.trim(),
        courseId: formAluno.courseId || null,
        password: formAluno.password.trim() || undefined,
        sendEmail: formAluno.sendEmail,
      };

      const { data } = await api.post("/student", payload);

      if (data.student) {
        setAlunos((prev) => {
          const existe = prev.some((item) => item.id === data.student.id);
          if (existe) {
            return prev.map((item) =>
              item.id === data.student.id ? { ...item, ...data.student } : item
            );
          }
          return [data.student, ...prev];
        });
      }

      toast.success(data.message || "Aluno cadastrado com sucesso!");
      setResultadoCadastro(data);
    } catch (error) {
      toast.error(
        error.response?.data?.error ||
          "Não foi possível cadastrar o aluno. Verifique os dados."
      );
    } finally {
      setSalvandoAluno(false);
    }
  };

  const handleCopiarSenha = async (senha) => {
    try {
      await navigator.clipboard.writeText(senha);
      toast.success("Senha provisória copiada!");
    } catch {
      toast.error("Não foi possível copiar automaticamente.");
    }
  };

  const contadores = useMemo(() => {
    const total = alunos.length;
    const ativos = alunos.filter(
      (a) => (a.status || "Ativo").toLowerCase() === "ativo"
    ).length;
    const bloqueados = total - ativos;
    return { total, ativos, bloqueados };
  }, [alunos]);

  const alunosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return alunos.filter((aluno) => {
      const statusNorm = (aluno.status || "Ativo").toLowerCase();
      const passaStatus =
        filtroStatus === "todos" || statusNorm === filtroStatus;
      const passaBusca =
        !termo ||
        (aluno.nome || "").toLowerCase().includes(termo) ||
        (aluno.email || "").toLowerCase().includes(termo) ||
        (aluno.curso || "").toLowerCase().includes(termo);

      return passaStatus && passaBusca;
    });
  }, [alunos, busca, filtroStatus]);

  const handleGerarLinkReset = async (aluno) => {
    try {
      const data = await adminService.gerarLinkReset(aluno.id);
      await navigator.clipboard.writeText(data.resetLink);

      toast.success(
        <div>
          <strong>Link copiado com sucesso!</strong>
          <br />
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>
            Link seguro gerado para {(aluno.nome || "Aluno").split(" ")[0]}{" "}
            (válido por 60 min).
          </span>
        </div>,
        { duration: 5000 }
      );
    } catch (error) {
      toast.error(
        error.response?.data?.error || "Erro ao gerar link de reset."
      );
    }
  };

  const handleToggleStatus = async (id, statusAtual, alunoNome) => {
    const statusSeguro = statusAtual || "Ativo";
    const novoStatus = statusSeguro === "Ativo" ? "Bloqueado" : "Ativo";
    const acaoTexto = novoStatus === "Bloqueado" ? "bloquear" : "desbloquear";

    if (
      !window.confirm(
        `Tem certeza que deseja ${acaoTexto} o acesso de ${
          alunoNome || "este aluno"
        }?`
      )
    ) {
      return;
    }

    setAlunos((prev) =>
      prev.map((aluno) =>
        aluno.id === id ? { ...aluno, status: novoStatus } : aluno
      )
    );

    try {
      await adminService.alterarStatusAluno(id, novoStatus);

      if (novoStatus === "Ativo") {
        toast.success(`Acesso de ${alunoNome || "aluno"} liberado com sucesso!`);
      } else {
        toast.error(`Acesso de ${alunoNome || "aluno"} bloqueado.`);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.error || "Erro ao alterar status no servidor."
      );
      setAlunos((prev) =>
        prev.map((aluno) =>
          aluno.id === id ? { ...aluno, status: statusSeguro } : aluno
        )
      );
    }
  };

  const limparFiltros = () => {
    setBusca("");
    setFiltroStatus("todos");
  };

  return (
    <div
      className={`admin-container admin-alunos-page ${
        temaEscuro ? "dark-mode" : "light-mode"
      } futuristic-bg`}
    >
      <AdminSidebar activeTab="alunos" />

      <main id="main-content" tabIndex={-1} className="admin-main fade-in-up">
        <header className="admin-header">
          <div>
            <h1 className="admin-title">Gerenciador de Alunos</h1>
            <p className="admin-subtitle">
              Visualize o progresso e faça a gestão de acessos dos seus alunos
              da ABSOLUTE MOBILE.
            </p>
          </div>

          <button
            type="button"
            className="btn-new-student"
            onClick={abrirModalNovoAluno}
          >
            <UserPlus size={18} aria-hidden="true" />
            <span>Novo Aluno</span>
          </button>
        </header>

        <section
          className="admin-toolbar glass-card"
          aria-label="Filtros e busca de alunos"
        >
          <div className="search-box-admin">
            <label htmlFor="admin-alunos-busca" className="sr-only">
              Pesquisar aluno por nome, e-mail ou curso
            </label>
            <Search
              size={18}
              className="search-icon-admin"
              aria-hidden="true"
            />
            <input
              id="admin-alunos-busca"
              type="search"
              placeholder="Pesquisar por nome, e-mail ou curso..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            {busca && (
              <button
                type="button"
                className="btn-clear-search"
                onClick={() => setBusca("")}
                aria-label="Limpar pesquisa"
                title="Limpar pesquisa"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            className="status-filter-pills"
            role="group"
            aria-label="Filtrar por status do aluno"
          >
            <button
              type="button"
              className={`filter-pill ${
                filtroStatus === "todos" ? "active" : ""
              }`}
              onClick={() => setFiltroStatus("todos")}
            >
              Todos ({contadores.total})
            </button>
            <button
              type="button"
              className={`filter-pill ${
                filtroStatus === "ativo" ? "active" : ""
              }`}
              onClick={() => setFiltroStatus("ativo")}
            >
              Ativos ({contadores.ativos})
            </button>
            <button
              type="button"
              className={`filter-pill ${
                filtroStatus === "bloqueado" ? "active" : ""
              }`}
              onClick={() => setFiltroStatus("bloqueado")}
            >
              Bloqueados ({contadores.bloqueados})
            </button>
          </div>
        </section>

        <section
          className="students-table-container glass-card"
          aria-label="Lista de alunos cadastrados"
        >
          {loading ? (
            <div
              className="table-loading-state"
              role="status"
              aria-live="polite"
            >
              <Loader2
                className="spinner-icon"
                size={40}
                aria-hidden="true"
              />
              <p>Buscando alunos no banco de dados...</p>
            </div>
          ) : (
            <table className="students-table">
              <thead>
                <tr>
                  <th scope="col">Aluno</th>
                  <th scope="col" className="th-email">
                    E-mail
                  </th>
                  <th scope="col" className="th-course">
                    Curso
                  </th>
                  <th scope="col" className="th-progress">
                    Progresso
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col" className="th-actions">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody>
                {alunosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-table-cell">
                      <div className="empty-table-content">
                        <div className="empty-table-icon" aria-hidden="true">
                          <Users size={36} />
                        </div>
                        <h3>
                          {busca || filtroStatus !== "todos"
                            ? "Nenhum aluno encontrado para os filtros aplicados"
                            : "Nenhum aluno matriculado"}
                        </h3>
                        <p>
                          {busca || filtroStatus !== "todos"
                            ? "Não encontramos resultados com os critérios atuais. Tente limpar a busca ou trocar o filtro de status."
                            : "Cadastre um aluno manualmente pelo botão acima ou aguarde novas matrículas via Kiwify."}
                        </p>
                        {busca || filtroStatus !== "todos" ? (
                          <button
                            type="button"
                            className="btn-primary btn-reset-filters"
                            onClick={limparFiltros}
                          >
                            Limpar Filtros
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-new-student"
                            onClick={abrirModalNovoAluno}
                          >
                            <UserPlus size={16} aria-hidden="true" />
                            <span>Cadastrar Primeiro Aluno</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  alunosFiltrados.map((aluno) => {
                    const statusAtual = aluno.status || "Ativo";
                    const isAtivo = statusAtual.toLowerCase() === "ativo";
                    const progresso = Math.min(
                      100,
                      Math.max(0, Number(aluno.progresso) || 0)
                    );
                    const nomeExibicao = aluno.nome || "Sem Nome";

                    return (
                      <tr key={aluno.id}>
                        <td className="td-user">
                          <div className="user-avatar-small" aria-hidden="true">
                            {aluno.avatarUrl ? (
                              <img
                                src={aluno.avatarUrl}
                                alt=""
                                className="user-avatar-img"
                              />
                            ) : (
                              nomeExibicao.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div className="user-primary-info">
                            <span className="user-name-table">
                              {nomeExibicao}
                            </span>
                            <span className="user-email-mobile">
                              {aluno.email} • {progresso}% concluído
                            </span>
                          </div>
                        </td>

                        <td className="td-email">{aluno.email}</td>

                        <td className="td-course">
                          {aluno.curso || "Formação ABSOLUTE MOBILE"}
                        </td>

                        <td className="td-progress">
                          <div
                            className="progress-mini-wrapper"
                            role="progressbar"
                            aria-valuenow={progresso}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Progresso de ${nomeExibicao}: ${progresso}%`}
                          >
                            <div className="progress-mini-track">
                              <div
                                className="progress-mini-bar"
                                style={{ width: `${progresso}%` }}
                              ></div>
                            </div>
                            <span>{progresso}%</span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${statusAtual.toLowerCase()}`}
                          >
                            {statusAtual}
                          </span>
                        </td>

                        <td className="td-actions">
                          <div className="actions-group">
                            <button
                              type="button"
                              className="btn-table-action"
                              title="Gerar link de redefinição de senha"
                              aria-label={`Gerar link de redefinição de senha para ${nomeExibicao}`}
                              onClick={() => handleGerarLinkReset(aluno)}
                            >
                              <Key size={16} aria-hidden="true" />
                            </button>

                            <a
                              href={`mailto:${aluno.email}?subject=Suporte%20-%20ABSOLUTE%20MOBILE`}
                              className="btn-table-action"
                              title={`Enviar e-mail para ${aluno.email}`}
                              aria-label={`Enviar e-mail para ${nomeExibicao}`}
                            >
                              <Mail size={16} aria-hidden="true" />
                            </a>

                            <button
                              type="button"
                              className={`btn-table-action ${
                                isAtivo ? "block" : "unblock"
                              }`}
                              title={
                                isAtivo
                                  ? "Bloquear acesso do aluno"
                                  : "Desbloquear acesso do aluno"
                              }
                              aria-label={
                                isAtivo
                                  ? `Bloquear acesso de ${nomeExibicao}`
                                  : `Desbloquear acesso de ${nomeExibicao}`
                              }
                              onClick={() =>
                                handleToggleStatus(
                                  aluno.id,
                                  statusAtual,
                                  aluno.nome
                                )
                              }
                            >
                              {isAtivo ? (
                                <UserX size={16} aria-hidden="true" />
                              ) : (
                                <ShieldCheck size={16} aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </section>
      </main>

      {/* Modal de Cadastro Manual de Aluno */}
      {modalAberto && (
        <div
          className="student-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) fecharModal();
          }}
        >
          <div
            className="student-modal-card glass-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-novo-aluno-title"
          >
            <div className="student-modal-header">
              <div>
                <h2 id="modal-novo-aluno-title">Cadastrar Novo Aluno</h2>
                <p>
                  Crie o acesso manualmente e libere o curso na hora.
                </p>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={fecharModal}
                disabled={salvandoAluno}
                aria-label="Fechar janela"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            {resultadoCadastro ? (
              <div className="student-created-summary">
                <div className="created-badge">
                  <CheckCircle2 size={28} aria-hidden="true" />
                  <div>
                    <strong>{resultadoCadastro.message}</strong>
                    <span>
                      {resultadoCadastro.emailSent
                        ? "E-mail de boas-vindas disparado via Brevo."
                        : "Acesso liberado na plataforma."}
                    </span>
                  </div>
                </div>

                <div className="credentials-box">
                  <div className="credential-row">
                    <span>E-mail:</span>
                    <strong>{resultadoCadastro.student?.email}</strong>
                  </div>

                  {resultadoCadastro.temporaryPassword && (
                    <div className="credential-row">
                      <span>Senha Provisória:</span>
                      <div className="password-copy-group">
                        <code>{resultadoCadastro.temporaryPassword}</code>
                        <button
                          type="button"
                          className="btn-copy-pass"
                          onClick={() =>
                            handleCopiarSenha(
                              resultadoCadastro.temporaryPassword
                            )
                          }
                          title="Copiar senha"
                        >
                          <Copy size={14} aria-hidden="true" />
                          <span>Copiar</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="student-modal-actions">
                  <button
                    type="button"
                    className="btn-modal-secondary"
                    onClick={abrirModalNovoAluno}
                  >
                    Cadastrar Outro
                  </button>
                  <button
                    type="button"
                    className="btn-new-student"
                    onClick={fecharModal}
                  >
                    Concluir
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleCadastrarAluno}
                className="student-modal-form"
              >
                <div className="form-group-modal">
                  <label htmlFor="novo-aluno-nome">Nome completo</label>
                  <input
                    id="novo-aluno-nome"
                    type="text"
                    placeholder="Ex.: João Silva"
                    value={formAluno.nome}
                    onChange={(e) =>
                      setFormAluno((prev) => ({
                        ...prev,
                        nome: e.target.value,
                      }))
                    }
                    disabled={salvandoAluno}
                  />
                </div>

                <div className="form-group-modal">
                  <label htmlFor="novo-aluno-email">
                    E-mail do aluno <span className="req">*</span>
                  </label>
                  <input
                    id="novo-aluno-email"
                    type="email"
                    required
                    placeholder="aluno@email.com"
                    value={formAluno.email}
                    onChange={(e) =>
                      setFormAluno((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    disabled={salvandoAluno}
                  />
                </div>

                <div className="form-group-modal">
                  <label htmlFor="novo-aluno-curso">
                    Curso para matrícula
                  </label>
                  <select
                    id="novo-aluno-curso"
                    value={formAluno.courseId}
                    onChange={(e) =>
                      setFormAluno((prev) => ({
                        ...prev,
                        courseId: e.target.value,
                      }))
                    }
                    disabled={salvandoAluno}
                  >
                    <option value="">
                      Sem matrícula inicial (apenas criar conta)
                    </option>
                    {cursos.map((curso) => (
                      <option key={curso.id} value={curso.id}>
                        {curso.title || curso.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group-modal">
                  <label htmlFor="novo-aluno-senha">
                    Senha provisória (opcional)
                  </label>
                  <input
                    id="novo-aluno-senha"
                    type="text"
                    placeholder="Deixe vazio para gerar automaticamente"
                    value={formAluno.password}
                    onChange={(e) =>
                      setFormAluno((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    disabled={salvandoAluno}
                  />
                </div>

                <label className="checkbox-send-email">
                  <input
                    type="checkbox"
                    checked={formAluno.sendEmail}
                    onChange={(e) =>
                      setFormAluno((prev) => ({
                        ...prev,
                        sendEmail: e.target.checked,
                      }))
                    }
                    disabled={salvandoAluno}
                  />
                  <span>
                    Enviar e-mail de boas-vindas com login e senha provisória
                  </span>
                </label>

                <div className="student-modal-actions">
                  <button
                    type="button"
                    className="btn-modal-secondary"
                    onClick={fecharModal}
                    disabled={salvandoAluno}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn-new-student"
                    disabled={salvandoAluno}
                  >
                    {salvandoAluno ? (
                      <>
                        <Loader2
                          size={16}
                          className="spinner-icon"
                          aria-hidden="true"
                        />
                        <span>Cadastrando...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} aria-hidden="true" />
                        <span>Cadastrar Aluno</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}