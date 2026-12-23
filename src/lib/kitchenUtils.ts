import type { KitchenNote, ShoppingAisle, ShoppingItem } from '../types/contract';

const SHOPPING_STORAGE_KEY = 'dapurresep_shopping_list_v2';
const NOTES_STORAGE_KEY = 'dapurresep_kitchen_notes_v2';

const UNICODE_FRACTIONS: Record<string, number> = {
  '¼': 0.25,
  '½': 0.5,
  '¾': 0.75,
  '⅓': 1 / 3,
  '⅔': 2 / 3
};

/**
 * Mengubah angka desimal ke pecahan manusiawi Indonesia (mis. 0.5 -> ½, 1.25 -> 1¼).
 */
export function formatHumanNumber(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  const whole = Math.floor(value);
  const frac = value - whole;

  const presets: Array<[number, string]> = [
    [0, ''],
    [0.25, '¼'],
    [1 / 3, '⅓'],
    [0.5, '½'],
    [2 / 3, '⅔'],
    [0.75, '¾'],
    [1, 'ONE']
  ];

  let bestLabel = '';
  let bestDiff = 999;
  for (const [target, label] of presets) {
    const diff = Math.abs(frac - target);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestLabel = label;
    }
  }

  if (bestDiff <= 0.08) {
    if (bestLabel === 'ONE') return String(whole + 1);
    if (whole === 0 && bestLabel) return bestLabel;
    if (bestLabel) return `${whole}${bestLabel}`;
    return String(whole);
  }

  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded).replace('.', ',');
}

function parseLeadingNumber(token: string): number | null {
  const cleaned = token.trim().replace(',', '.');
  if (!cleaned) return null;

  // Contoh: "1½"
  const mixedUnicode = cleaned.match(/^(\d+)([¼½¾⅓⅔])$/);
  if (mixedUnicode) {
    return Number(mixedUnicode[1]) + (UNICODE_FRACTIONS[mixedUnicode[2]] ?? 0);
  }

  // Contoh: "½"
  if (cleaned in UNICODE_FRACTIONS) {
    return UNICODE_FRACTIONS[cleaned];
  }

  // Contoh: "1/2"
  const slashMatch = cleaned.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (slashMatch && Number(slashMatch[2]) !== 0) {
    return Number(slashMatch[1]) / Number(slashMatch[2]);
  }

  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

/**
 * Menskalakan takaran pada satu baris bahan sesuai porsi target secara ramah manusia.
 */
export function scaleIngredientLine(
  line: string,
  baseServings: number,
  targetServings: number
): string {
  const trimmed = line.trim();
  if (!trimmed || baseServings <= 0 || targetServings <= 0 || baseServings === targetServings) {
    return trimmed;
  }

  const factor = targetServings / baseServings;

  // Pola rentang: "2-3 sdm kecap manis" atau "2 - 3 siung bawang"
  const rangeMatch = trimmed.match(
    /^(\d+(?:[.,]\d+)?|[¼½¾⅓⅔]|\d+[¼½¾⅓⅔]|\d+\/\d+)\s*[-–]\s*(\d+(?:[.,]\d+)?|[¼½¾⅓⅔]|\d+[¼½¾⅓⅔]|\d+\/\d+)(\s+.*)$/
  );
  if (rangeMatch) {
    const low = parseLeadingNumber(rangeMatch[1]);
    const high = parseLeadingNumber(rangeMatch[2]);
    if (low !== null && high !== null) {
      return `${formatHumanNumber(low * factor)}–${formatHumanNumber(high * factor)}${rangeMatch[3]}`;
    }
  }

  // Pola campuran: "1 1/2 sdm garam"
  const mixedSlash = trimmed.match(/^(\d+)\s+(\d+\/\d+)(\s+.*)$/);
  if (mixedSlash) {
    const frac = parseLeadingNumber(mixedSlash[2]);
    if (frac !== null) {
      const total = Number(mixedSlash[1]) + frac;
      return `${formatHumanNumber(total * factor)}${mixedSlash[3]}`;
    }
  }

  // Pola tunggal di awal baris: "500 gr ayam", "1½ sdt gula", "½ buah jeruk"
  const singleMatch = trimmed.match(
    /^(\d+(?:[.,]\d+)?|[¼½¾⅓⅔]|\d+[¼½¾⅓⅔]|\d+\/\d+)(\s+.*|(?=[a-zA-Z]).*)$/
  );
  if (singleMatch) {
    const qty = parseLeadingNumber(singleMatch[1]);
    if (qty !== null) {
      return `${formatHumanNumber(qty * factor)}${singleMatch[2]}`;
    }
  }

  return trimmed;
}

/**
 * Mengekstrak durasi menit dari teks langkah memasak (fallback jika step_timers_json kosong).
 */
export function extractStepMinutes(stepText: string, explicitMinutes?: number): number {
  if (explicitMinutes && explicitMinutes > 0) return explicitMinutes;
  const lower = stepText.toLowerCase();

  const hourMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*jam/);
  if (hourMatch) {
    const h = Number(hourMatch[1].replace(',', '.'));
    if (Number.isFinite(h) && h > 0) return Math.round(h * 60);
  }

  const minRangeMatch = lower.match(/(\d+)\s*[-–]\s*(\d+)\s*(?:menit|mnt)/);
  if (minRangeMatch) {
    return Math.max(1, Number(minRangeMatch[2]));
  }

  const minMatch = lower.match(/(\d+)\s*(?:menit|mnt)/);
  if (minMatch) {
    return Math.max(1, Number(minMatch[1]));
  }

  return 0;
}

/**
 * Mengelompokkan bahan belanja ke lorong pasar/supermarket agar mudah diceklis.
 */
export function classifyIngredientAisle(text: string): ShoppingAisle {
  const lower = text.toLowerCase();

  const proteinKeys = [
    'ayam', 'daging', 'sapi', 'buntut', 'ikan', 'udang', 'cumi', 'telur',
    'tempe', 'tahu', 'bakso', 'sosis', 'ati', 'ampela', 'teri', 'tongkol', 'lele'
  ];
  if (proteinKeys.some((k) => lower.includes(k))) return 'Protein & Lauk';

  const produceKeys = [
    'bawang', 'cabai', 'cabe', 'tomat', 'daun', 'serai', 'sereh', 'lengkuas',
    'jahe', 'kunyit', 'kencur', 'jeruk', 'sayur', 'kacang panjang', 'labu',
    'jagung', 'melinjo', 'wortel', 'kol', 'kubis', 'tauge', 'bayam', 'kangkung',
    'seledri', 'kemangi', 'pandan', 'asam jawa', 'mentimun', 'timun'
  ];
  if (produceKeys.some((k) => lower.includes(k))) return 'Sayur & Bumbu Basah';

  const pantryKeys = [
    'kecap', 'saus', 'garam', 'gula', 'merica', 'lada', 'ketumbar', 'kemiri',
    'jintan', 'kaldu', 'minyak', 'mentega', 'margarin', 'tepung', 'santan',
    'madu', 'cuka', 'terasi', 'nasi', 'beras', 'bihun', 'soun', 'mie', 'cendol',
    'dawet', 'cengkeh', 'kayu manis', 'pala', 'kapulaga', 'susu'
  ];
  if (pantryKeys.some((k) => lower.includes(k))) return 'Bumbu Kering & Saus';

  return 'Lainnya';
}

export function loadShoppingList(): ShoppingItem[] {
  try {
    const raw = window.localStorage.getItem(SHOPPING_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ShoppingItem =>
        Boolean(item) && typeof item === 'object' && typeof (item as ShoppingItem).text === 'string'
    );
  } catch {
    return [];
  }
}

export function saveShoppingList(items: ShoppingItem[]): void {
  try {
    window.localStorage.setItem(SHOPPING_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Abaikan jika quota storage penuh
  }
}

export function formatShoppingListForWhatsApp(items: ShoppingItem[]): string {
  const pending = items.filter((i) => !i.checked);
  if (pending.length === 0) return 'Daftar belanja DapurResep kosong.';

  const aisles: ShoppingAisle[] = [
    'Protein & Lauk',
    'Sayur & Bumbu Basah',
    'Bumbu Kering & Saus',
    'Lainnya'
  ];

  const lines: string[] = ['*Daftar Belanja — DapurResep*', ''];
  for (const aisle of aisles) {
    const group = pending.filter((i) => i.aisle === aisle);
    if (group.length === 0) continue;
    lines.push(`*${aisle}*`);
    for (const item of group) {
      const src = item.recipe_title ? ` _(${item.recipe_title})_` : '';
      lines.push(`- [ ] ${item.text}${src}`);
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

export function loadKitchenNotes(): Record<string, KitchenNote> {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, KitchenNote>;
    }
  } catch {
    // ignore
  }
  return {};
}

export function saveKitchenNote(note: KitchenNote): Record<string, KitchenNote> {
  const all = loadKitchenNotes();
  all[note.recipe_id] = note;
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
  return all;
}
