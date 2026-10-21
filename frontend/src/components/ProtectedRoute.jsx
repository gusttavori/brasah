import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Loader2 } from "lucide-react"; // Importamos o ícone de carregamento

export default function ProtectedRoute({ children, roleRequerida }) {
  // Puxamos o loading e o temaEscuro do Contexto
  const { usuario, loading, temaEscuro } = useAuth();

  // =========================================================
  // 0. A MÁGICA DO F5 (Espera o localStorage carregar)
  // =========================================================
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        background: temaEscuro ? '#030303' : '#f4f4f5',
        color: temaEscuro ? '#ffffff' : '#030303'
      }}>
        <Loader2 size={40} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  // 1. Se não tiver usuário logado, manda pro login
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  // 2. Se a tela exige um cargo (ex: ADMIN) e o usuário é apenas aluno
  if (roleRequerida && usuario.role !== roleRequerida) {
    // Manda ele de volta pro dashboard dele
    return <Navigate to={usuario.role === "ADMIN" ? "/admin/dashboard" : "/dashboard"} replace />;
  }

  // 3. Se passou em todas as verificações, libera a tela
  return children;
}