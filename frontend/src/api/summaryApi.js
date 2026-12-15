import apiClient from "./axiosClient";

/**
 * Normalise un résumé renvoyé par l'API (gère les formats `data` et direct).
 */
export function normalizeSummary(raw) {
  if (!raw) return null;
  const keywords = Array.isArray(raw.keywords)
    ? raw.keywords
    : typeof raw.keywords === "string"
    ? raw.keywords.split(",").map((k) => k.trim()).filter(Boolean)
    : [];

  return {
    id: raw.id,
    title: raw.title ?? "Sans titre",
    summary: raw.summary ?? "",
    keywords,
    originalText: raw.original_text ?? raw.text ?? raw.content ?? "",
    createdAt: raw.created_at ?? null,
  };
}

/**
 * Crée un résumé à partir d'un texte.
 * POST /api/summaries
 */
export async function createSummary(text) {
  const { data } = await apiClient.post("/api/summaries", { text });
  return normalizeSummary(data?.data ?? data);
}

/**
 * Liste paginée des résumés.
 * GET /api/summaries?page=n
 * Gère le format paginator Laravel brut (racine) et le format Resource (meta).
 */
export async function fetchSummaries({ page = 1, perPage = 6 } = {}) {
  const { data } = await apiClient.get("/api/summaries", {
    params: { page, per_page: perPage },
  });

  const items = Array.isArray(data?.data) ? data.data : [];
  const meta = data?.meta ?? data;

  return {
    items: items.map(normalizeSummary),
    currentPage: meta.current_page ?? page,
    lastPage: meta.last_page ?? 1,
    total: meta.total ?? items.length,
  };
}

/**
 * Détail d'un résumé.
 * GET /api/summaries/{id}
 */
export async function fetchSummary(id) {
  const { data } = await apiClient.get(`/api/summaries/${id}`);
  return normalizeSummary(data?.data ?? data);
}

/**
 * Suppression d'un résumé.
 * DELETE /api/summaries/{id}
 */
export async function deleteSummary(id) {
  await apiClient.delete(`/api/summaries/${id}`);
}
