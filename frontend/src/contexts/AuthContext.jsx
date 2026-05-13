import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  // 1. Estado do Tema
  const [temaEscuro, setTemaEscuro] = useState(true);
  const toggleTema = () => setTemaEscuro(!temaEscuro);

  // 2. Estado do Usuário e Carregamento inicial
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  // 3. Verifica se há sessão ativa ao abrir o app
  useEffect(() => {
    const storagedUser = localStorage.getItem("@BSHFilmes:user");
    const storagedToken = localStorage.getItem("@BSHFilmes:token");

    if (storagedUser && storagedToken) {
      setUsuario(JSON.parse(storagedUser));
    }
    setLoading(false);
  }, []);

  // 4. Função de Login REA (Conectada ao Node.js)
  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const { user, token } = response.data;

      // CORREÇÃO: Prioriza a avatarUrl do banco. Se não tiver, gera uma com a inicial do nome.
      const nomeFormatado = user.nome || user.email.split('@')[0];
      const userData = {
        ...user,
        nome: nomeFormatado,
        avatarUrl: user.avatarUrl || `https://ui-avatars.com/api/?name=${nomeFormatado}&background=c952ff&color=fff`
      };

      setUsuario(userData);
      localStorage.setItem("@BSHFilmes:user", JSON.stringify(userData));
      localStorage.setItem("@BSHFilmes:token", token);
      
      return { success: true, user: userData };
    } catch (error) {
      const message = error.response?.data?.message || "Erro ao conectar com o servidor.";
      return { success: false, error: message };
    }
  };

  // 5. NOVA FUNÇÃO: Atualiza o usuário em tempo real na tela e no navegador
  const atualizarUsuario = (novosDados) => {
    const usuarioAtualizado = { ...usuario, ...novosDados };
    setUsuario(usuarioAtualizado); // Atualiza a tela na hora
    localStorage.setItem("@BSHFilmes:user", JSON.stringify(usuarioAtualizado)); // Salva no navegador
  };

  // 6. Função de Logout
  const logout = () => {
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