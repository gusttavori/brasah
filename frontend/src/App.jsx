import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Suas seções da Landing Page
import Hero from "./pages/Hero";
import Problems from "./pages/Problems";
import Learn from "./pages/Learn";
import Partners from "./pages/Partners";
import Carrossel from "./pages/carrossel";
import Rodape from "./pages/Rodape";

// Telas da Aplicação
import Login from "./pages/Login";
import DashboardAluno from "./pages/DashboardAluno";
import Aula from "./pages/Aula"; // <-- Importação da Sala de Aula
import CursoDetalhes from "./pages/CursoDetalhes";
import PerfilAluno from "./pages/PerfilAluno";
import AdminConteudo from "./pages/AdminConteudo";

// 1. Agrupamos toda a sua Landing Page em um único componente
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

// 2. O App agora é o gerenciador de rotas da aplicação inteira
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page completa */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Autenticação */}
        <Route path="/login" element={<Login />} />
        
        {/* Plataforma do Aluno */}
        <Route path="/dashboard" element={<DashboardAluno />} />
        
        {/* Sala de Aula */}
        <Route path="/aula" element={<Aula />} /> {/* <-- Rota ativada! */}

        <Route path="/curso" element={<CursoDetalhes />} />

        <Route path="/perfil" element={<PerfilAluno />} />
        
        <Route path="/admin/conteudo" element={<AdminConteudo />} />
      </Routes>
    </BrowserRouter>
  );
}