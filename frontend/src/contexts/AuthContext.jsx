import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext({});

const STORAGE_KEYS = {
  USER: "@AbsoluteMobile:user",
  TOKEN: "@AbsoluteMobile:token",
  THEME: "@AbsoluteMobile:theme",
  LOGO: "absolute_platform_logo_url",
};

const LEGACY_PREFIXES = ["@BSHFilmes", "@Brasah", "@Absolute"];

export function AuthProvider({ children }) {
  // 1. Estado do Tema
  const [temaEscuro, setTemaEscuro] = useState(() => {
    const savedTheme =
      localStorage.getItem(STORAGE_KEYS.THEME) ||
      localStorage.getItem("@BSHFilmes:theme") ||
      localStorage.getItem("@Brasah:theme");
    return savedTheme !== null ? savedTheme === "dark" : true;
  });

  // 2. Estado Global da Identidade Visual e Configurações Públicas
  const [logoUrl, setLogoUrl] = useState(
    () => localStorage.getItem(STORAGE_KEYS.LOGO) || ""
  );
  const [platformSettings, setPlatformSettings] = useState(null);

  // Sincroniza a classe de tema globalmente no body
  useEffect(() => {
    const body = document.body;
    if (temaEscuro) {
      body.classList.add("dark-mode");
      body.classList.remove("light-mode");
    } else {
      body.classList.add("light-mode");
      body.classList.remove("dark-mode");
    }
  }, [temaEscuro]);

  const toggleTema = () => {
    setTemaEscuro((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEYS.THEME, next ? "dark" : "light");
      return next;
    });
  };

  // Busca as configurações públicas da plataforma (incluindo logotipo) ao abrir o site
  useEffect(() => {
    let ativo = true;

    async function carregarConfiguracoesPublicas() {
      try {
        const response = await api.get("/settings/public");
        if (!ativo) return;

        const data = response.data || {};
        setPlatformSettings(data);

        const url = data.logoUrl || "";
        setLogoUrl(url);

        if (url) {
          localStorage.setItem(STORAGE_KEYS.LOGO, url);
        } else {
          localStorage.removeItem(STORAGE_KEYS.LOGO);
        }
      } catch (error) {
        console.warn("Não foi possível carregar configurações públicas:", error);
      }
    }

    carregarConfiguracoesPublicas();

    const handleSettingsUpdated = (event) => {
      const updated = event.detail || {};
      setPlatformSettings((prev) => ({ ...(prev || {}), ...updated }));

      if (updated.logoUrl !== undefined) {
        const novaUrl = updated.logoUrl || "";
        setLogoUrl(novaUrl);
        if (novaUrl) {
          localStorage.setItem(STORAGE_KEYS.LOGO, novaUrl);
        } else {
          localStorage.removeItem(STORAGE_KEYS.LOGO);
        }
      }
    };

    window.addEventListener("platform-settings-updated", handleSettingsUpdated);
    return () => {
      ativo = false;
      window.removeEventListener(
        "platform-settings-updated",
        handleSettingsUpdated
      );
    };
  }, []);

  // 3. Estado do Usuário e Carregamento inicial (Persistência no F5)
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  // 4. Verifica sessão ativa ao abrir ou recarregar a aplicação (F5)
  useEffect(() => {
    const storagedUser =
      localStorage.getItem(STORAGE_KEYS.USER) ||
      localStorage.getItem("@BSHFilmes:user") ||
      localStorage.getItem("@Brasah:user");

    const storagedToken =
      localStorage.getItem(STORAGE_KEYS.TOKEN) ||
      localStorage.getItem("@BSHFilmes:token") ||
      localStorage.getItem("@Brasah:token");

    if (storagedUser && storagedToken) {
      try {
        const parsed = JSON.parse(storagedUser);

        // Atualiza avatar legado roxo para o azul #008BFF
        if (parsed.avatarUrl && parsed.avatarUrl.includes("ui-avatars.com")) {
          parsed.avatarUrl = parsed.avatarUrl.replace(
            /background=[a-fA-F0-9]+/g,
            "background=008BFF"
          );
        }

        setUsuario(parsed);
        api.defaults.headers.common.Authorization = `Bearer ${storagedToken}`;

        // Migra definitivamente para as chaves oficiais @AbsoluteMobile
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(parsed));
        localStorage.setItem(STORAGE_KEYS.TOKEN, storagedToken);
      } catch (e) {
        console.error("Erro ao carregar dados do usuário persistidos:", e);
      }
    }

    setLoading(false);
  }, []);

  // 5. Função de Login
  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const { user, token } = response.data;

      const nomeFormatado = user.nome || user.email.split("@")[0];
      const userData = {
        ...user,
        nome: nomeFormatado,
        avatarUrl:
          user.avatarUrl ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(nomeFormatado)}&background=008BFF&color=fff`,
      };

      setUsuario(userData);
      api.defaults.headers.common.Authorization = `Bearer ${token}`;

      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);

      return { success: true, user: userData };
    } catch (error) {
      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Erro ao conectar com o servidor da ABSOLUTE MOBILE.";
      return { success: false, error: message };
    }
  };

  // 6. Atualiza o usuário em tempo real mantendo o storage sincronizado
  const atualizarUsuario = (novosDados) => {
    setUsuario((prev) => {
      const atualizado = { ...prev, ...novosDados };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(atualizado));
      return atualizado;
    });
  };

  // 7. Função de Logout
  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);

    LEGACY_PREFIXES.forEach((prefix) => {
      localStorage.removeItem(`${prefix}:token`);
      localStorage.removeItem(`${prefix}:user`);
    });

    delete api.defaults.headers.common.Authorization;
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        logado: !!usuario,
        usuario,
        atualizarUsuario,
        temaEscuro,
        toggleTema,
        logoUrl,
        platformSettings,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);