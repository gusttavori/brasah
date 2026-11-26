import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Loader2 } from "lucide-react";

export default function ProtectedRoute({ children, roleRequerida }) {
  const { usuario, loading, temaEscuro } = useAuth();

  // 0. Preserva a sessão no F5 aguardando o carregamento do localStorage
  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: "12px",
          height: "100vh",
          background: temaEscuro ? "#050811" : "#f8fafc",
          color: temaEscuro ? "#ffffff" : "#0f172a",
        }}
      >
        <Loader2
          size={40}
          className="spinner-icon"
          style={{ color: "#008BFF" }}
          aria-hidden="true"
        />
        <span className="sr-only">Verificando autenticação...</span>
      </div>
    );
  }

  // 1. Se não tiver usuário logado, redireciona para o login
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  // 2. Se a tela exige um cargo específico (ex: ADMIN) e o usuário tem outro perfil
  const userRole = usuario.role?.toUpperCase();
  const requiredRole = roleRequerida?.toUpperCase();

  if (requiredRole && userRole !== requiredRole) {
    return (
      <Navigate
        to={userRole === "ADMIN" ? "/admin/dashboard" : "/dashboard"}
        replace
      />
    );
  }

  // 3. Liberado
  return children;
}