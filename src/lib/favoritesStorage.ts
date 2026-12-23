const FAVORITES_KEY = 'dapurresep_favorites_v1';
const DEFAULT_INITIAL_FAVORITES = ['SEED-RCP-004', 'SEED-RCP-002', 'SEED-RCP-001'];

export function loadFavoriteIds(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (raw === null) {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(DEFAULT_INITIAL_FAVORITES));
      return DEFAULT_INITIAL_FAVORITES;
    }
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((id) => String(id));
    }
    return [];
  } catch {
    return [];
  }
}

export function saveFavoriteIds(ids: string[]): void {
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Abaikan jika browser memblokir storage (private mode)
  }
}
