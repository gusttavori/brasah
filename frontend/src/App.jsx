import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Importações de Contexto e Segurança
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Componentes da Landing Page
import Hero from "./components/LandingPage/Hero";
import Problems from "./components/LandingPage/Problems";
import Learn from "./components/LandingPage/Learn";
import Partners from "./components/LandingPage/Partners";
import Carrossel from "./components/LandingPage/Carrossel";
import Rodape from "./components/LandingPage/Rodape";

// Telas da Aplicação (Auth)
import Login from "./pages/Auth/Login";
import RecuperarSenha from "./pages/Auth/RecuperarSenha";
import RedefinirSenha from "./pages/Auth/RedefinirSenha";

// Telas da Aplicação (Aluno)
import DashboardAluno from "./pages/Aluno/DashboardAluno";
import CursoDetalhes from "./pages/Aluno/CursoDetalhes";
import Aula from "./pages/Aluno/Aula";
import PerfilAluno from "./pages/Aluno/PerfilAluno";

// Telas da Aplicação (Admin)
import AdminDashboard from "./pages/Admin/AdminDashboard";
import AdminConteudo from "./pages/Admin/AdminConteudo";
import AdminAlunos from "./pages/Admin/AdminAlunos";
import AdminConfiguracoes from "./pages/Admin/AdminConfiguracoes";
import AdminCursoDetalhes from "./pages/Admin/AdminCursoDetalhes";

// Telas de Sistema e Institucionais
import NotFound from "./pages/System/NotFound";
import TermosUso from "./pages/System/TermosUso";
import PoliticaPrivacidade from "./pages/System/PoliticaPrivacidade";

const ROUTE_TITLES = {
  "/": "ABSOLUTE MOBILE | Cinema no Celular em Nível Absoluto",
  "/login": "Entrar | ABSOLUTE MOBILE",
  "/recuperar-senha": "Recuperar Senha | ABSOLUTE MOBILE",
  "/redefinir-senha": "Redefinir Senha | ABSOLUTE MOBILE",
  "/reset-senha": "Redefinir Senha | ABSOLUTE MOBILE",
  "/termos": "Termos de Uso | ABSOLUTE MOBILE",
  "/privacidade": "Política de Privacidade | ABSOLUTE MOBILE",
  "/dashboard": "Meus Cursos | ABSOLUTE MOBILE",
  "/perfil": "Meu Perfil | ABSOLUTE MOBILE",
  "/admin/dashboard": "Dashboard Admin | ABSOLUTE MOBILE",
  "/admin/conteudo": "Gestão de Conteúdo | ABSOLUTE MOBILE",
  "/admin/alunos": "Gestão de Alunos | ABSOLUTE MOBILE",
  "/admin/configuracoes": "Configurações | ABSOLUTE MOBILE",
};

function RouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    const exactTitle = ROUTE_TITLES[pathname];
    if (exactTitle) {
      document.title = exactTitle;
    } else if (pathname.startsWith("/admin/curso/")) {
      document.title = "Gerenciar Curso | ABSOLUTE MOBILE";
    } else if (pathname.includes("/aula")) {
      document.title = "Sala de Aula | ABSOLUTE MOBILE";
    } else if (pathname.startsWith("/curso")) {
      document.title = "Detalhes do Curso | ABSOLUTE MOBILE";
    } else if (pathname.startsWith("/redefinir-senha")) {
      document.title = "Redefinir Senha | ABSOLUTE MOBILE";
    } else {
      document.title = "ABSOLUTE MOBILE";
    }
  }, [pathname]);

  return null;
}

function LandingPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <Problems />
      <Learn />
      <Partners />
      <Carrossel />
      <Rodape />
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#0a1224",
            color: "#ffffff",
            border: "1px solid rgba(0, 139, 255, 0.3)",
            boxShadow:
              "0 8px 30px rgba(0, 0, 0, 0.5), 0 0 15px rgba(0, 139, 255, 0.2)",
            borderRadius: "12px",
            fontSize: "14px",
            padding: "12px 16px",
          },
          success: {
            iconTheme: {
              primary: "#008BFF",
              secondary: "#ffffff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#ffffff",
            },
          },
        }}
      />

      <BrowserRouter>
        <a href="#main-content" className="skip-link">
          Pular para o conteúdo principal
        </a>
        <RouteEffects />

        <Routes>
          {/* =========================================
              ÁREA PÚBLICA & AUTENTICAÇÃO
              ========================================= */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/recuperar-senha" element={<RecuperarSenha />} />
          <Route path="/redefinir-senha" element={<RedefinirSenha />} />
          <Route path="/redefinir-senha/:token" element={<RedefinirSenha />} />
          <Route path="/reset-senha" element={<RedefinirSenha />} />
          <Route path="/termos" element={<TermosUso />} />
          <Route path="/privacidade" element={<PoliticaPrivacidade />} />

          {/* =========================================
              PLATAFORMA DO ALUNO (PROTEGIDA)
              ========================================= */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardAluno />
              </ProtectedRoute>
            }
          />
          <Route
            path="/curso"
            element={
              <ProtectedRoute>
                <CursoDetalhes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/curso/:id"
            element={
              <ProtectedRoute>
                <CursoDetalhes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/curso/:id/aula"
            element={
              <ProtectedRoute>
                <Aula />
              </ProtectedRoute>
            }
          />
          <Route
            path="/curso/:id/aula/:aulaId"
            element={
              <ProtectedRoute>
                <Aula />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <PerfilAluno />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              ÁREA DO ADMINISTRADOR (PROTEGIDA EXCLUSIVA)
              ========================================= */}
          <Route
            path="/admin"
            element={<Navigate to="/admin/dashboard" replace />}
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roleRequerida="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/conteudo"
            element={
              <ProtectedRoute roleRequerida="ADMIN">
                <AdminConteudo />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/alunos"
            element={
              <ProtectedRoute roleRequerida="ADMIN">
                <AdminAlunos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/configuracoes"
            element={
              <ProtectedRoute roleRequerida="ADMIN">
                <AdminConfiguracoes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/curso/:id"
            element={
              <ProtectedRoute roleRequerida="ADMIN">
                <AdminCursoDetalhes />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              ROTA DE SEGURANÇA (PÁGINA NÃO ENCONTRADA)
              ========================================= */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}