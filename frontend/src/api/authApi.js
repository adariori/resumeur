import apiClient from "./axiosClient";

/** Connexion : renvoie { token, user } */
export async function login({ email, password }) {
  const { data } = await apiClient.post("/api/auth/login", { email, password });
  return normalizeAuth(data);
}

/** Inscription : renvoie { token, user } */
export async function register({ name, email, password, password_confirmation }) {
  const { data } = await apiClient.post("/api/auth/register", {
    name,
    email,
    password,
    password_confirmation,
  });
  return normalizeAuth(data);
}

/** Déconnexion côté serveur (révoque le token Sanctum courant) */
export async function logout() {
  await apiClient.post("/api/auth/logout");
}

/** Profil de l'utilisateur connecté */
export async function fetchCurrentUser() {
  const { data } = await apiClient.get("/api/user");
  return data?.data ?? data;
}

function normalizeAuth(data) {
  const payload = data?.data ?? data;
  return {
    token: payload.token ?? payload.access_token,
    user: payload.user ?? null,
  };
}
