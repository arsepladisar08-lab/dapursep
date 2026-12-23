export type GasResponseCode =
  | 'OK'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'LOCK_TIMEOUT'
  | 'INTERNAL_ERROR';

export interface GasResponseMeta {
  schemaVersion?: string;
  timestamp?: string;
  idempotentReplay?: boolean;
  sessionExpired?: boolean;
  retryAfterSeconds?: number;
  active_recipe_count?: number;
}

export interface GasResponseEnvelope<T = unknown> {
  status: 'success' | 'error';
  data: T | null;
  message: string;
  code: GasResponseCode;
  meta?: GasResponseMeta;
}

/**
 * Type guard dengan discriminant narrowing eksplisit (mencegah else-branch menjadi never).
 */
export function isGasSuccess<T>(
  res: GasResponseEnvelope<T>
): res is GasResponseEnvelope<T> & { status: 'success'; code: 'OK'; data: T } {
  return res.status === 'success' && res.code === 'OK' && res.data !== null;
}

export type DifficultyLevel = 'MUDAH' | 'SEDANG' | 'SULIT';
export type RecipeStatus = 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
export type CategoryStatus = 'ACTIVE' | 'ARCHIVED';
export type BoolFlag = 'TRUE' | 'FALSE';

export interface RecipeRecord {
  id: string;
  slug: string;
  title: string;
  category_id: string;
  summary: string;
  ingredients_json: string;
  steps_json: string;
  prep_time_minutes: number;
  cook_time_minutes: number;
  servings: number;
  difficulty: DifficultyLevel;
  is_popular: BoolFlag;
  file_id: string;
  file_url: string;
  status: RecipeStatus;
  is_seed: BoolFlag;
  created_at: string;
  updated_at: string;
  /** v2 additive optional fields (kompatibel mundur dengan baris v1) */
  kitchen_tips_json?: string;
  step_timers_json?: string;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
  sort_order: number;
  status: CategoryStatus;
  is_seed: BoolFlag;
  created_at: string;
  updated_at: string;
}

export interface DiagnosticsData {
  schema_version: string;
  contract_version: string;
  timezone: string;
  drive_folder_name: string;
  drive_ready: boolean;
  counts: {
    recipes_total: number;
    recipes_seed: number;
    recipes_admin: number;
    categories_total: number;
    categories_seed: number;
    audit_logs_total: number;
  };
}

export interface MigrateV2Report {
  schema_version: string;
  backup_sheet: string;
  added_sheets: string[];
  added_columns: Array<{ sheet: string; columns: string[] }>;
  skipped: string[];
}

export interface AdminSession {
  token: string;
  expires_at: string;
  role: 'ADMIN';
}

export type StepUpAction =
  | 'recipes.delete'
  | 'categories.delete'
  | 'file.delete'
  | 'admin.purgeSeed';

export type CookedStatus = 'BELUM' | 'BERHASIL' | 'REVISI';

export interface KitchenNote {
  recipe_id: string;
  note: string;
  cooked_status: CookedStatus;
  family_rating: number;
  preferred_servings?: number;
  updated_at: string;
}

export type ShoppingAisle =
  | 'Protein & Lauk'
  | 'Sayur & Bumbu Basah'
  | 'Bumbu Kering & Saus'
  | 'Lainnya';

export interface ShoppingItem {
  id: string;
  text: string;
  aisle: ShoppingAisle;
  recipe_id?: string;
  recipe_title?: string;
  checked: boolean;
}

export function parseJsonStringList(raw: string | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((v) => String(v ?? '').trim()).filter(Boolean);
    }
  } catch {
    // fallback newline split
  }
  return raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseStepTimers(raw: string | undefined): number[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((v) => {
        const n = Number(v);
        return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
      });
    }
  } catch {
    // ignore invalid json
  }
  return [];
}

export function formatDifficultyLabel(diff: DifficultyLevel): string {
  if (diff === 'MUDAH') return 'Mudah';
  if (diff === 'SEDANG') return 'Sedang';
  return 'Sulit';
}
