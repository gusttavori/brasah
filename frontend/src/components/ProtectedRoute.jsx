import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute({ children, roleRequerida }) {
  const { usuario } = useAuth();

  // 1. Se não tiver usuário logado, manda pro login
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  // 2. Se a tela exige um cargo (ex: admin) e o usuário é apenas aluno
  if (roleRequerida && usuario.role !== roleRequerida) {
    // Manda ele de volta pro dashboard dele
    return <Navigate to={usuario.role === "admin" ? "/admin/dashboard" : "/dashboard"} replace />;
  }

  // 3. Se passou em todas as verificações, libera a tela
  return children;
}