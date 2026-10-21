import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  // 1. Estado do Tema
  const [temaEscuro, setTemaEscuro] = useState(() => {
    const savedTheme = localStorage.getItem("@Brasah:theme");
    return savedTheme !== null ? savedTheme === "dark" : true;
  });

  const toggleTema = () => {
    setTemaEscuro((prev) => {
      const next = !prev;
      localStorage.setItem("@Brasah:theme", next ? "dark" : "light");
      return next;
    });
  };

  // 2. Estado do Usuário e Carregamento inicial
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  // 3. Verifica se há sessão ativa ao abrir o app (com migração de chaves legadas)
  useEffect(() => {
    const storagedUser = localStorage.getItem("@Brasah:user") || localStorage.getItem("@BSHFilmes:user");
    const storagedToken = localStorage.getItem("@Brasah:token") || localStorage.getItem("@BSHFilmes:token");

    if (storagedUser && storagedToken) {
      try {
        const parsed = JSON.parse(storagedUser);
        setUsuario(parsed);
        // Migra para o padrão novo BRASAH
        localStorage.setItem("@Brasah:user", storagedUser);
        localStorage.setItem("@Brasah:token", storagedToken);
      } catch (e) {
        console.error("Erro ao carregar dados do usuário", e);
      }
    }
    setLoading(false);
  }, []);

  // 4. Função de Login
  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const { user, token } = response.data;

      const nomeFormatado = user.nome || user.email.split('@')[0];
      const userData = {
        ...user,
        nome: nomeFormatado,
        avatarUrl: user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(nomeFormatado)}&background=9333ea&color=fff`
      };

      setUsuario(userData);
      localStorage.setItem("@Brasah:user", JSON.stringify(userData));
      localStorage.setItem("@Brasah:token", token);
      
      // Limpa chaves legadas
      localStorage.removeItem("@BSHFilmes:user");
      localStorage.removeItem("@BSHFilmes:token");
      
      return { success: true, user: userData };
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || "Erro ao conectar com o servidor da BRASAH.";
      return { success: false, error: message };
    }
  };

  // 5. Atualiza o usuário em tempo real
  const atualizarUsuario = (novosDados) => {
    setUsuario((prev) => {
      const atualizado = { ...prev, ...novosDados };
      localStorage.setItem("@Brasah:user", JSON.stringify(atualizado));
      return atualizado;
    });
  };

  // 6. Função de Logout
  const logout = () => {
    localStorage.removeItem("@Brasah:token");
    localStorage.removeItem("@Brasah:user");
    localStorage.removeItem("@BSHFilmes:token");
    localStorage.removeItem("@BSHFilmes:user");
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ 
      logado: !!usuario, 
      usuario, 
      atualizarUsuario, 
      temaEscuro, 
      toggleTema, 
      login, 
      logout, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);