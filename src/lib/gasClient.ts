import type {
  AdminSession,
  CategoryRecord,
  DiagnosticsData,
  GasResponseEnvelope,
  RecipeRecord,
  StepUpAction
} from '../types/contract';
import { SEED_CATEGORIES, SEED_RECIPES } from './seedData';

const SESSION_KEY = 'dapurresep_admin_session_v1';
const PUBLIC_RECIPES_KEY = 'dapurresep_public_recipes_v1';
export const FRESH_TTL_MS = 45_000;
const SIM_PASSPHRASE = 'dapurresep-admin-2026';
const SIM_PIN = '123456';

let memorySession: AdminSession | null = null;
let onSessionExpiredHandler: (() => void) | null = null;

function loadStoredPublicRecipes(): RecipeRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PUBLIC_RECIPES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RecipeRecord[]) : [];
  } catch {
    return [];
  }
}

function saveStoredPublicRecipes(list: RecipeRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PUBLIC_RECIPES_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

// In-memory simulation state + persisted public recipes
let simRecipes: RecipeRecord[] = [
  ...loadStoredPublicRecipes(),
  ...SEED_RECIPES.map((r) => ({ ...r }))
];
let simCategories: CategoryRecord[] = SEED_CATEGORIES.map((c) => ({ ...c }));
let simAuditCount = 12;
let simStepUpTokens: Record<string, StepUpAction> = {};

export function getGasExecUrl(): string {
  return String(import.meta.env.VITE_GAS_EXEC_URL || '').trim();
}

export function isSimulationMode(): boolean {
  return getGasExecUrl().length === 0;
}

export function registerSessionExpiredCallback(cb: () => void): void {
  onSessionExpiredHandler = cb;
}

export function getSession(): AdminSession | null {
  if (memorySession) return memorySession;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    if (parsed && parsed.token) {
      memorySession = parsed;
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function setSession(session: AdminSession): void {
  memorySession = session;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // memory fallback only
  }
}

export function clearSession(): void {
  memorySession = null;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function generateIdemKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'idem-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
}

function makeSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-') || 'item';
}

function nowIsoLocal(): string {
  return new Date().toISOString();
}

function simOk<T>(data: T, message: string): GasResponseEnvelope<T> {
  return {
    status: 'success',
    code: 'OK',
    message,
    data,
    meta: { schemaVersion: '2.0.0', timestamp: nowIsoLocal() }
  };
}

function simErr<T = never>(
  code: GasResponseEnvelope<T>['code'],
  message: string,
  extraMeta?: GasResponseEnvelope<T>['meta']
): GasResponseEnvelope<T> {
  return {
    status: 'error',
    code,
    message,
    data: null,
    meta: { schemaVersion: '2.0.0', timestamp: nowIsoLocal(), ...extraMeta }
  };
}

async function handleSimulation<T>(
  action: string,
  payload: Record<string, unknown>,
  requireAuth: boolean
): Promise<GasResponseEnvelope<T>> {
  await new Promise((resolve) => setTimeout(resolve, 140));
  const session = getSession();
  if (requireAuth && !session) {
    return simErr('FORBIDDEN', 'Sesi admin telah berakhir. Silakan masuk kembali.', {
      sessionExpired: true
    });
  }

  switch (action) {
    case 'auth.login': {
      const pass = String(payload.passphrase || '').trim();
      if (pass !== SIM_PASSPHRASE) {
        return simErr('FORBIDDEN', 'Passphrase admin tidak cocok.');
      }
      const issued: AdminSession = {
        token: 'sim-token-' + Date.now(),
        expires_at: new Date(Date.now() + 7200 * 1000).toISOString(),
        role: 'ADMIN'
      };
      return simOk(issued as unknown as T, 'Berhasil masuk ke Panel Admin (Mode Simulasi).');
    }

    case 'auth.logout': {
      return simOk({ logged_out: true } as unknown as T, 'Sesi admin berhasil diakhiri.');
    }

    case 'auth.verifyPin': {
      const pin = String(payload.pin || '').trim();
      const targetAction = String(payload.targetAction || '') as StepUpAction;
      if (pin !== SIM_PIN) {
        return simErr('FORBIDDEN', 'PIN Step-Up salah.');
      }
      const token = 'sim-stepup-' + generateIdemKey();
      simStepUpTokens[token] = targetAction;
      return simOk({ stepUpToken: token, expires_in_seconds: 300 } as unknown as T, 'PIN terverifikasi.');
    }

    case 'recipes.list': {
      const includeDrafts = Boolean(session && payload.include_drafts);
      const q = String(payload.q || '').trim().toLowerCase();
      const catId = String(payload.category_id || '').trim();
      const diff = String(payload.difficulty || '').trim().toUpperCase();
      const popOnly = payload.is_popular === true || payload.is_popular === 'TRUE';

      const items = simRecipes.filter((r) => {
        if (r.status === 'ARCHIVED') return false;
        if (!includeDrafts && r.status !== 'PUBLISHED') return false;
        if (catId && r.category_id !== catId) return false;
        if (diff && r.difficulty !== diff) return false;
        if (popOnly && r.is_popular !== 'TRUE') return false;
        if (q) {
          const hay = `${r.title} ${r.summary} ${r.ingredients_json}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      return simOk({ items, total: items.length } as unknown as T, 'Daftar resep berhasil dimuat.');
    }

    case 'recipes.get': {
      const id = String(payload.id || '');
      const slug = String(payload.slug || '');
      const found = simRecipes.find(
        (r) => r.status !== 'ARCHIVED' && (r.id === id || r.slug === slug)
      );
      if (!found) return simErr('NOT_FOUND', 'Resep tidak ditemukan.');
      return simOk({ item: found } as unknown as T, 'Detail resep berhasil dimuat.');
    }

    case 'recipes.create': {
      const title = String(payload.title || '').trim();
      if (!title) return simErr('VALIDATION_ERROR', 'Judul resep wajib diisi.');
      const now = nowIsoLocal();
      const seq = String(simRecipes.length + 1).padStart(4, '0');
      const rec: RecipeRecord = {
        id: `RCP-${now.slice(0, 10).replace(/-/g, '')}-${seq}`,
        slug: makeSlug(title) + '-' + seq,
        title,
        category_id: String(payload.category_id || 'SEED-CAT-001'),
        summary: String(payload.summary || ''),
        ingredients_json: Array.isArray(payload.ingredients_json)
          ? JSON.stringify(payload.ingredients_json)
          : String(payload.ingredients_json || '[]'),
        steps_json: Array.isArray(payload.steps_json)
          ? JSON.stringify(payload.steps_json)
          : String(payload.steps_json || '[]'),
        prep_time_minutes: Number(payload.prep_time_minutes) || 10,
        cook_time_minutes: Number(payload.cook_time_minutes) || 20,
        servings: Number(payload.servings) || 4,
        difficulty: (String(payload.difficulty || 'MUDAH').toUpperCase() as RecipeRecord['difficulty']),
        is_popular: payload.is_popular === true || payload.is_popular === 'TRUE' ? 'TRUE' : 'FALSE',
        file_id: '',
        file_url: '',
        status: (String(payload.status || 'PUBLISHED').toUpperCase() as RecipeRecord['status']),
        is_seed: 'FALSE',
        created_at: now,
        updated_at: now
      };
      simRecipes = [rec, ...simRecipes];
      simAuditCount++;
      return simOk({ item: rec } as unknown as T, 'Resep berhasil ditambahkan.');
    }

    case 'recipes.submitPublic': {
      const title = String(payload.title || '').trim();
      const author = String(payload.author_name || '').trim();
      const rawSummary = String(payload.summary || '').trim();
      const ingList = Array.isArray(payload.ingredients_json)
        ? payload.ingredients_json.map((v) => String(v || '').trim()).filter(Boolean)
        : [];
      const stepList = Array.isArray(payload.steps_json)
        ? payload.steps_json.map((v) => String(v || '').trim()).filter(Boolean)
        : [];

      if (!title) return simErr('VALIDATION_ERROR', 'Judul resep wajib diisi.');
      if (ingList.length === 0 || stepList.length === 0) {
        return simErr('VALIDATION_ERROR', 'Minimal harus ada 1 bahan dan 1 langkah memasak.');
      }

      const photoData = String(payload.photo_base64 || '').trim();
      const safePhoto = photoData.startsWith('data:image/') ? photoData : '';
      const now = nowIsoLocal();
      const seq = String(Date.now()).slice(-5);
      const summary = author
        ? `${rawSummary || 'Resep rumahan kiriman komunitas DapurResep.'} (Kiriman ${author})`
        : rawSummary || 'Resep rumahan kiriman komunitas DapurResep.';

      const rec: RecipeRecord = {
        id: `PUB-${now.slice(0, 10).replace(/-/g, '')}-${seq}`,
        slug: makeSlug(title) + '-' + seq,
        title,
        category_id: String(payload.category_id || 'SEED-CAT-001'),
        summary,
        ingredients_json: JSON.stringify(ingList),
        steps_json: JSON.stringify(stepList),
        prep_time_minutes: Math.max(0, Number(payload.prep_time_minutes) || 10),
        cook_time_minutes: Math.max(0, Number(payload.cook_time_minutes) || 20),
        servings: Math.max(1, Number(payload.servings) || 4),
        difficulty: (String(payload.difficulty || 'MUDAH').toUpperCase() as RecipeRecord['difficulty']),
        is_popular: 'FALSE',
        file_id: safePhoto,
        file_url: safePhoto ? '#public-local-image' : '',
        status: 'PUBLISHED',
        is_seed: 'FALSE',
        created_at: now,
        updated_at: now
      };

      simRecipes = [rec, ...simRecipes];
      const existingPublic = loadStoredPublicRecipes();
      saveStoredPublicRecipes([rec, ...existingPublic]);
      simAuditCount++;
      return simOk({ item: rec } as unknown as T, 'Resep Anda berhasil dipublikasikan ke katalog!');
    }

    case 'recipes.update': {
      const id = String(payload.id || '');
      const idx = simRecipes.findIndex((r) => r.id === id && r.status !== 'ARCHIVED');
      if (idx === -1) return simErr('NOT_FOUND', 'Resep tidak ditemukan.');
      const cur = simRecipes[idx];
      if (payload.expected_updated_at && payload.expected_updated_at !== cur.updated_at) {
        return simErr('CONFLICT', 'Resep telah diperbarui oleh sesi lain. Muat ulang data terbaru.');
      }
      const next: RecipeRecord = {
        ...cur,
        title: payload.title !== undefined ? String(payload.title).trim() : cur.title,
        category_id: payload.category_id !== undefined ? String(payload.category_id) : cur.category_id,
        summary: payload.summary !== undefined ? String(payload.summary) : cur.summary,
        ingredients_json:
          payload.ingredients_json !== undefined
            ? Array.isArray(payload.ingredients_json)
              ? JSON.stringify(payload.ingredients_json)
              : String(payload.ingredients_json)
            : cur.ingredients_json,
        steps_json:
          payload.steps_json !== undefined
            ? Array.isArray(payload.steps_json)
              ? JSON.stringify(payload.steps_json)
              : String(payload.steps_json)
            : cur.steps_json,
        prep_time_minutes:
          payload.prep_time_minutes !== undefined
            ? Number(payload.prep_time_minutes)
            : cur.prep_time_minutes,
        cook_time_minutes:
          payload.cook_time_minutes !== undefined
            ? Number(payload.cook_time_minutes)
            : cur.cook_time_minutes,
        servings: payload.servings !== undefined ? Number(payload.servings) : cur.servings,
        difficulty:
          payload.difficulty !== undefined
            ? (String(payload.difficulty).toUpperCase() as RecipeRecord['difficulty'])
            : cur.difficulty,
        is_popular:
          payload.is_popular !== undefined
            ? payload.is_popular === true || payload.is_popular === 'TRUE'
              ? 'TRUE'
              : 'FALSE'
            : cur.is_popular,
        status:
          payload.status !== undefined
            ? (String(payload.status).toUpperCase() as RecipeRecord['status'])
            : cur.status,
        updated_at: nowIsoLocal()
      };
      simRecipes[idx] = next;
      simAuditCount++;
      return simOk({ item: next } as unknown as T, 'Perubahan resep berhasil disimpan.');
    }

    case 'recipes.delete': {
      const stepTok = String(payload.stepUpToken || '');
      if (simStepUpTokens[stepTok] !== 'recipes.delete') {
        return simErr('FORBIDDEN', 'Token PIN Step-Up tidak valid.');
      }
      delete simStepUpTokens[stepTok];
      const id = String(payload.id || '');
      const idx = simRecipes.findIndex((r) => r.id === id);
      if (idx === -1) return simErr('NOT_FOUND', 'Resep tidak ditemukan.');
      simRecipes[idx] = { ...simRecipes[idx], status: 'ARCHIVED', updated_at: nowIsoLocal() };
      simAuditCount++;
      return simOk({ id, status: 'ARCHIVED' } as unknown as T, 'Resep berhasil diarsipkan.');
    }

    case 'categories.list': {
      const items = simCategories
        .filter((c) => c.status !== 'ARCHIVED')
        .sort((a, b) => a.sort_order - b.sort_order);
      return simOk({ items, total: items.length } as unknown as T, 'Daftar kategori berhasil dimuat.');
    }

    case 'categories.create': {
      const name = String(payload.name || '').trim();
      if (!name) return simErr('VALIDATION_ERROR', 'Nama kategori wajib diisi.');
      const slug = makeSlug(name);
      if (simCategories.some((c) => c.status !== 'ARCHIVED' && c.slug === slug)) {
        return simErr('CONFLICT', `Kategori "${name}" sudah tersedia.`);
      }
      const now = nowIsoLocal();
      const cat: CategoryRecord = {
        id: `CAT-${now.slice(0, 10).replace(/-/g, '')}-${String(simCategories.length + 1).padStart(4, '0')}`,
        slug,
        name,
        description: String(payload.description || ''),
        sort_order: Number(payload.sort_order) || simCategories.length + 1,
        status: 'ACTIVE',
        is_seed: 'FALSE',
        created_at: now,
        updated_at: now
      };
      simCategories = [...simCategories, cat];
      simAuditCount++;
      return simOk({ item: cat } as unknown as T, 'Kategori masakan berhasil ditambahkan.');
    }

    case 'categories.update': {
      const id = String(payload.id || '');
      const idx = simCategories.findIndex((c) => c.id === id && c.status !== 'ARCHIVED');
      if (idx === -1) return simErr('NOT_FOUND', 'Kategori tidak ditemukan.');
      const cur = simCategories[idx];
      const nextName = payload.name !== undefined ? String(payload.name).trim() : cur.name;
      const next: CategoryRecord = {
        ...cur,
        name: nextName,
        slug: makeSlug(nextName),
        description: payload.description !== undefined ? String(payload.description) : cur.description,
        sort_order: payload.sort_order !== undefined ? Number(payload.sort_order) : cur.sort_order,
        updated_at: nowIsoLocal()
      };
      simCategories[idx] = next;
      simAuditCount++;
      return simOk({ item: next } as unknown as T, 'Kategori masakan berhasil diperbarui.');
    }

    case 'categories.delete': {
      const stepTok = String(payload.stepUpToken || '');
      if (simStepUpTokens[stepTok] !== 'categories.delete') {
        return simErr('FORBIDDEN', 'Token PIN Step-Up tidak valid.');
      }
      delete simStepUpTokens[stepTok];
      const id = String(payload.id || '');
      const target = simCategories.find((c) => c.id === id && c.status !== 'ARCHIVED');
      if (!target) return simErr('NOT_FOUND', 'Kategori tidak ditemukan.');
      const activeCount = simRecipes.filter(
        (r) => r.category_id === id && r.status !== 'ARCHIVED'
      ).length;
      if (activeCount > 0) {
        return simErr(
          'CONFLICT',
          `Kategori ${target.name} masih terhubung ke ${activeCount} resep aktif. Pindahkan atau arsipkan resep tersebut terlebih dahulu.`,
          { active_recipe_count: activeCount }
        );
      }
      simCategories = simCategories.map((c) =>
        c.id === id ? { ...c, status: 'ARCHIVED', updated_at: nowIsoLocal() } : c
      );
      simAuditCount++;
      return simOk({ id, status: 'ARCHIVED' } as unknown as T, 'Kategori berhasil diarsipkan.');
    }

    case 'file.upload':
    case 'file.replace': {
      const entityId = String(payload.entity_id || '');
      const b64 = String(payload.base64 || '');
      const idx = simRecipes.findIndex((r) => r.id === entityId);
      if (idx === -1) return simErr('NOT_FOUND', 'Resep target tidak ditemukan.');
      const now = nowIsoLocal();
      simRecipes[idx] = {
        ...simRecipes[idx],
        file_id: b64,
        file_url: '#sim-local-image',
        updated_at: now
      };
      return simOk(
        { entity_id: entityId, file_id: b64, file_url: '#sim-local-image', updated_at: now } as unknown as T,
        'Foto resep berhasil disimpan (Mode Simulasi).'
      );
    }

    case 'file.delete': {
      const stepTok = String(payload.stepUpToken || '');
      if (simStepUpTokens[stepTok] !== 'file.delete') {
        return simErr('FORBIDDEN', 'Token PIN Step-Up tidak valid.');
      }
      delete simStepUpTokens[stepTok];
      const entityId = String(payload.entity_id || '');
      simRecipes = simRecipes.map((r) =>
        r.id === entityId ? { ...r, file_id: '', file_url: '', updated_at: nowIsoLocal() } : r
      );
      return simOk({ entity_id: entityId, file_id: '', file_url: '' } as unknown as T, 'Foto resep dihapus.');
    }

    case 'admin.diagnostics': {
      const activeRecipes = simRecipes.filter((r) => r.status !== 'ARCHIVED');
      const seedRecipes = activeRecipes.filter((r) => r.is_seed === 'TRUE');
      const activeCats = simCategories.filter((c) => c.status !== 'ARCHIVED');
      const diag: DiagnosticsData = {
        schema_version: '1.0.0',
        contract_version: '1.0.0',
        timezone: 'Asia/Jakarta',
        drive_folder_name: '/DapurResep_Uploads/recipes',
        drive_ready: true,
        counts: {
          recipes_total: activeRecipes.length,
          recipes_seed: seedRecipes.length,
          recipes_admin: activeRecipes.length - seedRecipes.length,
          categories_total: activeCats.length,
          categories_seed: activeCats.filter((c) => c.is_seed === 'TRUE').length,
          audit_logs_total: simAuditCount
        }
      };
      return simOk(diag as unknown as T, 'Diagnostik sistem berhasil dimuat.');
    }

    case 'admin.purgeSeed': {
      const stepTok = String(payload.stepUpToken || '');
      if (simStepUpTokens[stepTok] !== 'admin.purgeSeed') {
        return simErr('FORBIDDEN', 'Token PIN Step-Up tidak valid.');
      }
      delete simStepUpTokens[stepTok];
      const beforeR = simRecipes.length;
      simRecipes = simRecipes.filter((r) => r.is_seed !== 'TRUE');
      const removedRecipes = beforeR - simRecipes.length;
      const usedCats = new Set(simRecipes.filter((r) => r.status !== 'ARCHIVED').map((r) => r.category_id));
      const beforeC = simCategories.length;
      simCategories = simCategories.filter((c) => c.is_seed !== 'TRUE' || usedCats.has(c.id));
      const removedCategories = beforeC - simCategories.length;
      simAuditCount++;
      return simOk(
        { removed_recipes: removedRecipes, removed_categories: removedCategories } as unknown as T,
        `Berhasil membersihkan ${removedRecipes} resep contoh dan ${removedCategories} kategori contoh.`
      );
    }

    case 'admin.migrateV2': {
      simAuditCount++;
      return simOk(
        {
          schema_version: '2.0.0',
          backup_sheet: 'RECIPES_backup_sim',
          added_sheets: [],
          added_columns: [
            { sheet: 'RECIPES', columns: ['kitchen_tips_json', 'step_timers_json'] }
          ],
          skipped: ['CATEGORIES', 'AUDIT_LOGS']
        } as unknown as T,
        'Migrasi skema DapurResep v2 selesai dijalankan (Mode Simulasi).'
      );
    }

    default:
      return simErr('NOT_FOUND', `Action tidak dikenal: ${action}`);
  }
}

export async function callGasApi<T>(
  action: string,
  payload: Record<string, unknown> = {},
  options: { requireAuth?: boolean; requireIdem?: boolean; idemKey?: string } = {}
): Promise<GasResponseEnvelope<T>> {
  const { requireAuth = false, requireIdem = false } = options;

  if (isSimulationMode() || action === 'recipes.submitPublic') {
    return handleSimulation<T>(action, payload, requireAuth);
  }

  const execUrl = getGasExecUrl();
  const session = getSession();
  const idem = requireIdem ? (options.idemKey || generateIdemKey()) : null;

  const bodyStr = JSON.stringify({
    action,
    v: 1,
    auth: session ? session.token : null,
    idem,
    payload
  });

  const maxAttempts = !requireIdem || idem ? 3 : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);

    try {
      let res = await fetch(execUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        body: bodyStr,
        signal: controller.signal
      });
      window.clearTimeout(timer);

      const envelope = (await res.json()) as GasResponseEnvelope<T>;

      // Gate W-09: clearSession() HANYA bila FORBIDDEN disertai meta.sessionExpired === true
      if (envelope.code === 'FORBIDDEN' && envelope.meta?.sessionExpired === true) {
        clearSession();
        if (onSessionExpiredHandler) onSessionExpiredHandler();
        return envelope;
      }

      if (envelope.code === 'LOCK_TIMEOUT' && attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 400 * attempt));
        continue;
      }

      return envelope;
    } catch {
      window.clearTimeout(timer);
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 500 * attempt));
        continue;
      }
      return {
        status: 'error',
        code: 'INTERNAL_ERROR',
        message: 'Gagal terhubung ke server DapurResep. Periksa koneksi internet Anda lalu coba lagi.',
        data: null
      };
    }
  }

  return {
    status: 'error',
    code: 'INTERNAL_ERROR',
    message: 'Permintaan tidak dapat diselesaikan.',
    data: null
  };
}
