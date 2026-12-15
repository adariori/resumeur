import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import * as authApi from "../api/authApi";
import { tokenStorage } from "../api/tokenStorage";
import { DEMO_USER, SKIP_AUTH } from "../config/authBypass";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [token, setToken] = useState(() => tokenStorage.getToken());
  // Vrai tant que l'on vérifie la session côté serveur au démarrage
  const [loading, setLoading] = useState(Boolean(tokenStorage.getToken()) && !SKIP_AUTH);

  const persistSession = useCallback((newToken, newUser) => {
    tokenStorage.setToken(newToken);
    if (newUser) tokenStorage.setUser(newUser);
    setToken(newToken);
    setUser(newUser ?? null);
  }, []);

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setToken(null);
    setUser(null);
  }, []);

  // Vérifie que le token est encore valide au chargement de l'application
  useEffect(() => {
    if (!tokenStorage.getToken()) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    authApi
      .fetchCurrentUser()
      .then((currentUser) => {
        if (cancelled) return;
        tokenStorage.setUser(currentUser);
        setUser(currentUser);
      })
      .catch(() => {
        if (!cancelled) clearSession();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  // Déconnexion forcée lorsque l'API renvoie 401
  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      const result = await authApi.login(credentials);
      persistSession(result.token, result.user);
      return result.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const result = await authApi.register(payload);
      persistSession(result.token, result.user);
      return result.user;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Même en cas d'échec réseau, on nettoie la session locale
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user: user ?? (SKIP_AUTH ? DEMO_USER : null),
      token,
      loading,
      isAuthenticated: SKIP_AUTH || Boolean(token),
      login,
      register,
      logout,
    }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
