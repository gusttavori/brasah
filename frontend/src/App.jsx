import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from 'react-hot-toast';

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

// Tela de Erro (System)
import NotFound from "./pages/System/NotFound";

function LandingPage() {
  return (
    <main>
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
    // Envolvendo o App com o Provedor de Autenticação e Tema
    <AuthProvider>
      {/* O Toaster fica aqui no topo para funcionar no app todo! */}
      <Toaster position="top-right" /> 
      
      <BrowserRouter>
        <Routes>
          {/* =========================================
              ÁREA PÚBLICA & AUTENTICAÇÃO
              ========================================= */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/recuperar-senha" element={<RecuperarSenha />} />
          <Route path="/redefinir-senha" element={<RedefinirSenha />} />
          <Route path="/reset-senha" element={<RedefinirSenha />} />
          
          {/* =========================================
              PLATAFORMA DO ALUNO (PROTEGIDA)
              ========================================= */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardAluno /></ProtectedRoute>} />
          <Route path="/curso" element={<ProtectedRoute><CursoDetalhes /></ProtectedRoute>} />
          <Route path="/curso/:id" element={<ProtectedRoute><CursoDetalhes /></ProtectedRoute>} />
          
          {/* Rota da aula com o :id do curso dinamicamente */}
          <Route path="/curso/:id/aula" element={<ProtectedRoute><Aula /></ProtectedRoute>} />

          
          <Route path="/perfil" element={<ProtectedRoute><PerfilAluno /></ProtectedRoute>} />
          
          {/* =========================================
              ÁREA DO ADMINISTRADOR (PROTEGIDA EXCLUSIVA)
              ========================================= */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roleRequerida="ADMIN"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/conteudo" element={<ProtectedRoute roleRequerida="ADMIN"><AdminConteudo /></ProtectedRoute>} />
          <Route path="/admin/alunos" element={<ProtectedRoute roleRequerida="ADMIN"><AdminAlunos /></ProtectedRoute>} />
          <Route path="/admin/configuracoes" element={<ProtectedRoute roleRequerida="ADMIN"><AdminConfiguracoes /></ProtectedRoute>} />
          <Route path="/admin/curso/:id" element={<ProtectedRoute roleRequerida="ADMIN"><AdminCursoDetalhes /></ProtectedRoute>} />
          
          {/* =========================================
              ROTA DE SEGURANÇA (PÁGINA NÃO ENCONTRADA)
              ========================================= */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}