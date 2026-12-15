import axios from "axios";
import { tokenStorage } from "./tokenStorage";

const baseURL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

if (!baseURL) {
  console.warn("[API] VITE_API_URL n'est pas défini. Vérifiez votre fichier .env.");
}

/**
 * Instance axios partagée par toute l'application.
 * - Ajoute automatiquement le token Bearer (Sanctum).
 * - Émet un événement global lorsque la session expire (401).
 */
const apiClient = axios.create({
  baseURL,
  timeout: 60000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthCall = error.config?.url?.includes("/api/auth/login");

    if (status === 401 && !isAuthCall) {
      tokenStorage.clear();
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
