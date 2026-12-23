import type { DifficultyLevel } from '../types/contract';

export interface ScannedRecipeDraft {
  title: string;
  summary: string;
  category_slug: string;
  prep_time_minutes: number;
  cook_time_minutes: number;
  servings: number;
  difficulty: DifficultyLevel;
  ingredients: string[];
  steps: string[];
  detected_source: string;
}

export type PlatingStyle =
  | 'editorial_stoneware'
  | 'rustic_teak'
  | 'modern_minimal'
  | 'banana_leaf';

export type LightingMood = 'morning_sunlight' | 'warm_golden' | 'cozy_evening';

export interface CulinaryVisualSpec {
  dish_label: string;
  tagline: string;
  vessel: 'plate' | 'bowl' | 'skillet' | 'glass' | 'platter';
  dish_archetype:
    | 'broth_soup'
    | 'rice_plate'
    | 'grilled_glazed'
    | 'braised_stew'
    | 'crispy_fritter'
    | 'iced_drink';
  table_bg_hex: string;
  table_accent_hex: string;
  vessel_hex: string;
  vessel_rim_hex: string;
  food_primary_hex: string;
  food_secondary_hex: string;
  garnish_hex: string;
  accent_sambal_hex: string;
  has_steam: boolean;
  has_lime: boolean;
  has_egg: boolean;
  has_herbs: boolean;
  plating_style: PlatingStyle;
  lighting_mood: LightingMood;
  styling_note: string;
}

export async function compressImageFile(
  file: File,
  maxDim = 1280
): Promise<{ base64: string; mime: string }> {
  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;
  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Kanvas gambar tidak tersedia.');
  ctx.drawImage(bitmap, 0, 0, width, height);
  const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  return { base64: canvas.toDataURL(mime, 0.84), mime };
}

export async function scanRecipeWithAi(params: {
  imageBase64?: string;
  mimeType?: string;
  rawText?: string;
  categories: string[];
}): Promise<ScannedRecipeDraft> {
  const res = await fetch('/api/ai/scan-recipe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  const data = (await res.json().catch(() => ({}))) as {
    recipe?: ScannedRecipeDraft;
    error?: string;
  };
  if (!res.ok || !data.recipe) {
    throw new Error(data.error || 'Gagal memindai resep. Silakan coba lagi.');
  }
  return data.recipe;
}

export async function generateCulinaryVisualSpec(params: {
  dishTitle: string;
  ingredientsHint?: string;
  platingStyle: PlatingStyle;
  lightingMood: LightingMood;
}): Promise<CulinaryVisualSpec> {
  const res = await fetch('/api/ai/generate-culinary-visual', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  const data = (await res.json().catch(() => ({}))) as {
    spec?: CulinaryVisualSpec;
    error?: string;
  };
  if (!res.ok || !data.spec) {
    throw new Error(data.error || 'Gagal membuat visual kuliner. Silakan coba lagi.');
  }
  return data.spec;
}

function seededRandom(seedStr: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Merender spesifikasi art-direction dari Gemini (free tier) menjadi aset PNG 1280x960
 * yang siap diunduh maupun dilampirkan langsung ke resep publik/admin.
 */
export function renderCulinaryVisualToDataUrl(spec: CulinaryVisualSpec): string {
  const W = 1280;
  const H = 960;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Kanvas tidak tersedia.');

  const rand = seededRandom(`${spec.dish_label}-${spec.plating_style}-${spec.lighting_mood}`);

  // 1. Textured culinary tabletop backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, spec.table_bg_hex);
  bgGrad.addColorStop(1, spec.table_accent_hex);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle organic wood/linen grain lines
  ctx.save();
  ctx.globalAlpha = spec.plating_style === 'rustic_teak' ? 0.14 : 0.08;
  ctx.strokeStyle = '#2B2118';
  for (let i = 0; i < 65; i++) {
    const y = (H / 65) * i + rand() * 8;
    ctx.lineWidth = 1 + rand() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(W * 0.33, y + (rand() - 0.5) * 18, W * 0.66, y + (rand() - 0.5) * 18, W, y);
    ctx.stroke();
  }
  ctx.restore();

  // Optional linen napkin corner fold
  ctx.save();
  ctx.fillStyle = '#FAF6EE';
  ctx.globalAlpha = 0.82;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.58);
  ctx.lineTo(W * 0.28, H * 0.72);
  ctx.lineTo(W * 0.16, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Studio side lighting overlay
  const lightGrad = ctx.createRadialGradient(
    spec.lighting_mood === 'cozy_evening' ? W * 0.65 : W * 0.22,
    H * 0.18,
    40,
    W * 0.5,
    H * 0.5,
    W * 0.85
  );
  if (spec.lighting_mood === 'morning_sunlight') {
    lightGrad.addColorStop(0, 'rgba(255, 252, 240, 0.36)');
    lightGrad.addColorStop(1, 'rgba(19, 42, 36, 0.18)');
  } else if (spec.lighting_mood === 'warm_golden') {
    lightGrad.addColorStop(0, 'rgba(254, 215, 130, 0.34)');
    lightGrad.addColorStop(1, 'rgba(42, 24, 12, 0.24)');
  } else {
    lightGrad.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
    lightGrad.addColorStop(1, 'rgba(11, 27, 23, 0.45)');
  }
  ctx.fillStyle = lightGrad;
  ctx.fillRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.49;

  // 2. Optional banana leaf underlay
  if (spec.plating_style === 'banana_leaf') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#255D38';
    ctx.beginPath();
    ctx.ellipse(0, 12, 345, 225, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    for (let x = -280; x <= 280; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, -170);
      ctx.lineTo(x + 24, 175);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Soft realistic contact shadow under vessel
  ctx.save();
  ctx.filter = 'blur(26px)';
  ctx.fillStyle = 'rgba(19, 28, 24, 0.34)';
  ctx.beginPath();
  ctx.ellipse(cx + 26, cy + 36, spec.vessel === 'glass' ? 145 : 295, spec.vessel === 'glass' ? 145 : 255, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Vessel rendering
  if (spec.vessel === 'glass' || spec.dish_archetype === 'iced_drink') {
    const gx = cx;
    const gy = cy;
    ctx.save();
    // Coaster
    ctx.fillStyle = spec.vessel_rim_hex;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 150, 145, 58, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tall layered glass
    const topW = 190;
    const botW = 152;
    const gh = 360;
    const topY = gy - 195;
    const botY = topY + gh;

    ctx.beginPath();
    ctx.moveTo(gx - topW / 2, topY);
    ctx.lineTo(gx + topW / 2, topY);
    ctx.lineTo(gx + botW / 2, botY);
    ctx.quadraticCurveTo(gx, botY + 26, gx - botW / 2, botY);
    ctx.closePath();
    ctx.clip();

    const drinkGrad = ctx.createLinearGradient(gx, topY, gx, botY);
    drinkGrad.addColorStop(0, '#FDFBF7');
    drinkGrad.addColorStop(0.45, spec.food_primary_hex);
    drinkGrad.addColorStop(1, spec.food_secondary_hex);
    ctx.fillStyle = drinkGrad;
    ctx.fillRect(gx - topW / 2, topY, topW, gh + 30);

    // Ice cubes & toppings
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.58)' : spec.garnish_hex;
      ctx.globalAlpha = i % 3 === 0 ? 0.65 : 0.72;
      const ix = gx + (rand() - 0.5) * 130;
      const iy = topY + 45 + rand() * 210;
      ctx.beginPath();
      ctx.roundRect(ix, iy, 22 + rand() * 14, 16 + rand() * 12, 6);
      ctx.fill();
    }
    ctx.restore();

    // Glass rim highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(gx, topY, topW / 2, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const outerR = spec.vessel === 'bowl' ? 255 : 295;
    const innerR = spec.vessel === 'bowl' ? 216 : 242;

    // Skillet handle if skillet
    if (spec.vessel === 'skillet') {
      ctx.save();
      ctx.strokeStyle = '#1E2422';
      ctx.lineWidth = 34;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + outerR - 20, cy + 40);
      ctx.lineTo(cx + outerR + 170, cy + 125);
      ctx.stroke();
      ctx.restore();
    }

    // Outer stoneware vessel
    const vesselGrad = ctx.createRadialGradient(cx - 80, cy - 80, 30, cx, cy, outerR);
    vesselGrad.addColorStop(0, spec.vessel_hex);
    vesselGrad.addColorStop(1, spec.vessel_rim_hex);
    ctx.fillStyle = vesselGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fill();

    // Ceramic speckles
    ctx.save();
    ctx.fillStyle = 'rgba(19, 42, 36, 0.12)';
    for (let i = 0; i < 90; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * (outerR - 6);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1 + rand() * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Inner recessed well
    ctx.strokeStyle = 'rgba(19, 42, 36, 0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.stroke();

    // 5. Food body composition
    if (spec.dish_archetype === 'broth_soup') {
      const soupGrad = ctx.createRadialGradient(cx - 40, cy - 40, 20, cx, cy, innerR - 8);
      soupGrad.addColorStop(0, spec.food_secondary_hex);
      soupGrad.addColorStop(1, spec.food_primary_hex);
      ctx.fillStyle = soupGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, innerR - 10, 0, Math.PI * 2);
      ctx.fill();

      // Savory broth oil droplets
      ctx.fillStyle = 'rgba(255, 245, 200, 0.34)';
      for (let i = 0; i < 24; i++) {
        const a = rand() * Math.PI * 2;
        const r = 35 + rand() * (innerR - 60);
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 6 + rand() * 10, 4 + rand() * 7, rand(), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Layered plated dish elements (pieces / rice mound / fritters)
    const pieceCount = spec.dish_archetype === 'rice_plate' ? 28 : 11;
    for (let i = 0; i < pieceCount; i++) {
      const a = (Math.PI * 2 * i) / pieceCount + rand() * 0.5;
      const dist = (spec.dish_archetype === 'rice_plate' ? 115 : 108) * Math.sqrt(rand());
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist;
      const rx = spec.dish_archetype === 'rice_plate' ? 42 + rand() * 24 : 52 + rand() * 34;
      const ry = spec.dish_archetype === 'rice_plate' ? 30 + rand() * 18 : 38 + rand() * 24;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rand() * Math.PI);
      const pGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
      pGrad.addColorStop(0, spec.food_secondary_hex);
      pGrad.addColorStop(1, spec.food_primary_hex);
      ctx.fillStyle = pGrad;
      ctx.shadowColor = 'rgba(15, 20, 18, 0.25)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Caramelized glaze highlight
      ctx.fillStyle = 'rgba(255, 248, 232, 0.2)';
      ctx.beginPath();
      ctx.ellipse(-rx * 0.22, -ry * 0.22, rx * 0.35, ry * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Optional egg half / sunny side up
    if (spec.has_egg) {
      ctx.save();
      ctx.translate(cx - 72, cy - 42);
      ctx.fillStyle = '#FFFDF9';
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 46, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(4, -2, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(-4, -9, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Optional lime wedge
    if (spec.has_lime) {
      ctx.save();
      ctx.translate(cx + 125, cy - 84);
      ctx.rotate(0.45);
      ctx.fillStyle = '#2F7D32';
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#D9F99D';
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0.1, Math.PI - 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Fresh herb & chili garnish scatter
    if (spec.has_herbs) {
      for (let i = 0; i < 18; i++) {
        const a = rand() * Math.PI * 2;
        const dist = rand() * 145;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist);
        ctx.rotate(rand() * Math.PI);
        ctx.fillStyle = i % 4 === 0 ? spec.accent_sambal_hex : spec.garnish_hex;
        ctx.beginPath();
        ctx.ellipse(0, 0, i % 4 === 0 ? 11 : 18, i % 4 === 0 ? 6 : 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Small ceramic sambal ramekin at top-right
    ctx.save();
    ctx.translate(cx + 285, cy - 175);
    ctx.fillStyle = 'rgba(19, 28, 24, 0.22)';
    ctx.beginPath();
    ctx.arc(8, 10, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.vessel_hex;
    ctx.beginPath();
    ctx.arc(0, 0, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.accent_sambal_hex;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 6. Optional gentle warm steam arcs
  if (spec.has_steam) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const sx = cx + i * 52;
      ctx.beginPath();
      ctx.moveTo(sx, cy - 170);
      ctx.bezierCurveTo(sx - 24, cy - 230, sx + 26, cy - 275, sx - 8, cy - 335);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Subtle editorial magazine corner plate stamp (bottom-left)
  ctx.save();
  const barGrad = ctx.createLinearGradient(0, H - 180, 0, H);
  barGrad.addColorStop(0, 'rgba(13, 31, 26, 0)');
  barGrad.addColorStop(1, 'rgba(13, 31, 26, 0.72)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, H - 180, W, 180);

  ctx.fillStyle = '#FDE68A';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('DAPURRESEP STUDIO · GEMINI VISUAL', 54, H - 86);

  ctx.fillStyle = '#FDFBF7';
  ctx.font = '600 36px Georgia, serif';
  ctx.fillText(spec.dish_label.slice(0, 46), 54, H - 42);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
