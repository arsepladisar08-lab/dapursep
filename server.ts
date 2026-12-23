import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_PLATING_STYLES = new Set([
  'editorial_stoneware',
  'rustic_teak',
  'modern_minimal',
  'banana_leaf'
]);
const ALLOWED_LIGHTING_MOODS = new Set([
  'morning_sunlight',
  'warm_golden',
  'cozy_evening'
]);

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
  });
}

function sanitizeHex(value: unknown, fallback: string): string {
  const str = String(value || '').trim();
  return HEX_COLOR_RE.test(str) ? str : fallback;
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err || 'Kesalahan server');
  const lower = raw.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'API key Gemini tidak valid atau belum memiliki izin. Periksa pengaturan di Settings > Secrets.'
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Batas kuota Gemini API free tier sedang penuh. Tunggu sebentar lalu coba lagi.'
    };
  }
  return {
    status: 500,
    message: 'Layanan AI DapurResep sedang sibuk. Silakan coba beberapa saat lagi.'
  };
}

async function runWithRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    const transient = msg.includes('503') || msg.includes('unavailable') || msg.includes('timeout');
    if (!transient) throw err;
    await new Promise((r) => setTimeout(r, 600));
    return fn();
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, model: 'gemini-helium' });
  });

  // 1. Smart AI Scan Resep (tulisan tangan, foto buku resep, screenshot, atau teks mentah)
  app.post('/api/ai/scan-recipe', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY belum tersedia di server. Silakan atur di Settings > Secrets.'
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const rawText = typeof body.rawText === 'string' ? body.rawText.trim() : '';
    const imageBase64Raw = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : 'image/jpeg';
    const categories = Array.isArray(body.categories)
      ? body.categories
          .slice(0, 20)
          .map((c) => String(c || '').trim())
          .filter(Boolean)
      : [];

    if (!rawText && !imageBase64Raw) {
      res.status(400).json({ error: 'Unggah foto/screenshot resep atau tempel teks resep terlebih dahulu.' });
      return;
    }

    if (rawText.length > 12_000) {
      res.status(400).json({ error: 'Teks resep terlalu panjang (maksimal 12.000 karakter).' });
      return;
    }

    let cleanBase64 = '';
    if (imageBase64Raw) {
      if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
        res.status(400).json({ error: 'Format gambar harus JPG, PNG, atau WebP.' });
        return;
      }
      cleanBase64 = imageBase64Raw.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      if (cleanBase64.length > 8_000_000) {
        res.status(400).json({ error: 'Ukuran gambar terlalu besar. Maksimal 5 MB.' });
        return;
      }
    }

    const categoryHint =
      categories.length > 0
        ? `Pilih category_slug paling cocok dari daftar berikut: ${categories.join(', ')}.`
        : 'Gunakan salah satu slug: masakan-rumahan, lauk-harian, sarapan-cepat, sayur-sup, camilan-dessert, minuman.';

    const promptText = [
      'Ekstrak seluruh detail resep dari sumber yang diberikan (bisa berupa catatan tulisan tangan, foto buku resep, screenshot media sosial/chat, atau teks mentah) ke dalam Bahasa Indonesia yang rapi dan alami.',
      'Rapikan ejaan yang buram tanpa mengarang bahan fiktif. Jika waktu persiapan/memasak atau porsi tidak tertulis eksplisit, berikan estimasi wajar khas masakan rumahan.',
      categoryHint,
      rawText ? `\nTeks tambahan dari pengguna:\n${rawText}` : ''
    ].join('\n');

    const inputBlocks: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    if (cleanBase64) {
      inputBlocks.push({
        type: 'image',
        mime_type: mimeType,
        data: cleanBase64
      });
    }
    inputBlocks.push({
      type: 'text',
      text: promptText
    });

    try {
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: 'gemini-helium',
          input: inputBlocks,
          system_instruction:
            'Kamu adalah asisten editor resep kuliner Nusantara. Tugasmu menyalin dan menata ulang resep dari foto tulisan tangan, screenshot, atau teks mentah menjadi data terstruktur dalam Bahasa Indonesia tanpa tanda em dash.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string', description: 'Nama masakan yang jelas dan menggugah selera.' },
                summary: { type: 'string', description: 'Ringkasan 1 sampai 2 kalimat cita rasa hidangan.' },
                category_slug: { type: 'string', description: 'Slug kategori paling relevan.' },
                prep_time_minutes: { type: 'integer', description: 'Durasi persiapan dalam menit.' },
                cook_time_minutes: { type: 'integer', description: 'Durasi memasak dalam menit.' },
                servings: { type: 'integer', description: 'Jumlah porsi (minimal 1).' },
                difficulty: {
                  type: 'string',
                  enum: ['MUDAH', 'SEDANG', 'SULIT'],
                  description: 'Tingkat kesulitan resep.'
                },
                ingredients: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Daftar bahan lengkap beserta takaran per baris.'
                },
                steps: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Langkah memasak urut, jelas, dan ringkas per langkah.'
                },
                detected_source: {
                  type: 'string',
                  description: 'Jenis sumber yang terbaca, misal Tulisan Tangan, Screenshot Resep, atau Teks Catatan.'
                }
              },
              required: [
                'title',
                'summary',
                'category_slug',
                'prep_time_minutes',
                'cook_time_minutes',
                'servings',
                'difficulty',
                'ingredients',
                'steps',
                'detected_source'
              ]
            }
          }
        })
      );

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'AI tidak mengembalikan hasil pembacaan. Coba foto yang lebih jelas.' });
        return;
      }

      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      const difficultyRaw = String(parsed.difficulty || 'MUDAH').toUpperCase();
      const difficulty =
        difficultyRaw === 'SEDANG' || difficultyRaw === 'SULIT' ? difficultyRaw : 'MUDAH';

      res.json({
        recipe: {
          title: String(parsed.title || 'Resep Hasil Pindai').trim().slice(0, 120),
          summary: String(parsed.summary || '').trim().replace(/—/g, ',').slice(0, 400),
          category_slug: String(parsed.category_slug || 'masakan-rumahan').trim(),
          prep_time_minutes: Math.max(0, Math.min(480, Math.round(Number(parsed.prep_time_minutes) || 10))),
          cook_time_minutes: Math.max(0, Math.min(720, Math.round(Number(parsed.cook_time_minutes) || 20))),
          servings: Math.max(1, Math.min(30, Math.round(Number(parsed.servings) || 4))),
          difficulty,
          ingredients: Array.isArray(parsed.ingredients)
            ? parsed.ingredients.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 50)
            : [],
          steps: Array.isArray(parsed.steps)
            ? parsed.steps.map((s) => String(s || '').trim().replace(/—/g, ',')).filter(Boolean).slice(0, 40)
            : [],
          detected_source: String(parsed.detected_source || 'Sumber Visual').trim().slice(0, 60)
        }
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 2. Culinary Visual Asset Studio (Gemini API Free Tier via gemini-helium art-directed blueprint)
  app.post('/api/ai/generate-culinary-visual', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY belum tersedia di server. Silakan atur di Settings > Secrets.'
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const dishTitle = typeof body.dishTitle === 'string' ? body.dishTitle.trim() : '';
    const ingredientsHint = typeof body.ingredientsHint === 'string' ? body.ingredientsHint.trim().slice(0, 400) : '';
    const platingStyle = ALLOWED_PLATING_STYLES.has(String(body.platingStyle || ''))
      ? String(body.platingStyle)
      : 'editorial_stoneware';
    const lightingMood = ALLOWED_LIGHTING_MOODS.has(String(body.lightingMood || ''))
      ? String(body.lightingMood)
      : 'morning_sunlight';

    if (dishTitle.length < 2 || dishTitle.length > 120) {
      res.status(400).json({ error: 'Nama hidangan wajib diisi (2 hingga 120 karakter).' });
      return;
    }

    const prompt = [
      `Rancang spesifikasi visual editorial kuliner untuk hidangan: "${dishTitle}".`,
      ingredientsHint ? `Unsur bahan utama: ${ingredientsHint}.` : '',
      `Gaya tata saji: ${platingStyle}. Suasana cahaya: ${lightingMood}.`,
      'Berikan palet warna hex autentik khas bahan masakan tersebut, jenis wadah paling cocok, komposisi isian, hiasan rempah, serta catatan food styling ringkas dalam Bahasa Indonesia.'
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: 'gemini-helium',
          input: prompt,
          system_instruction:
            'Kamu adalah food stylist dan art director majalah kuliner Nusantara. Selalu kembalikan warna hex 6 digit yang valid (#RRGGBB) dan komposisi visual realistis sesuai hidangan yang diminta.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                dish_label: { type: 'string', description: 'Judul singkat hidangan untuk keterangan visual.' },
                tagline: { type: 'string', description: 'Keterangan rasa dan tekstur singkat (maks 8 kata).' },
                vessel: {
                  type: 'string',
                  enum: ['plate', 'bowl', 'skillet', 'glass', 'platter'],
                  description: 'Jenis wadah paling autentik untuk hidangan ini.'
                },
                dish_archetype: {
                  type: 'string',
                  enum: ['broth_soup', 'rice_plate', 'grilled_glazed', 'braised_stew', 'crispy_fritter', 'iced_drink'],
                  description: 'Tipe visual hidangan utama.'
                },
                table_bg_hex: { type: 'string', description: 'Warna permukaan meja/linen (#RRGGBB).' },
                table_accent_hex: { type: 'string', description: 'Warna bayangan/tekstur meja (#RRGGBB).' },
                vessel_hex: { type: 'string', description: 'Warna wadah keramik/gelas (#RRGGBB).' },
                vessel_rim_hex: { type: 'string', description: 'Warna pinggiran wadah (#RRGGBB).' },
                food_primary_hex: { type: 'string', description: 'Warna dominan hidangan (#RRGGBB).' },
                food_secondary_hex: { type: 'string', description: 'Warna bumbu/kuah/karamelisasi (#RRGGBB).' },
                garnish_hex: { type: 'string', description: 'Warna daun rempah/jeruk nipis/cabai (#RRGGBB).' },
                accent_sambal_hex: { type: 'string', description: 'Warna sambal/saus pendamping (#RRGGBB).' },
                has_steam: { type: 'boolean', description: 'Apakah hidangan disajikan panas beruap.' },
                has_lime: { type: 'boolean', description: 'Apakah cocok diberi potongan jeruk nipis.' },
                has_egg: { type: 'boolean', description: 'Apakah memakai telur rebus atau mata sapi.' },
                has_herbs: { type: 'boolean', description: 'Apakah memakai taburan daun bawang/seledri/daun jeruk.' },
                styling_note: { type: 'string', description: 'Arahan penataan cahaya & piring 1 kalimat.' }
              },
              required: [
                'dish_label',
                'tagline',
                'vessel',
                'dish_archetype',
                'table_bg_hex',
                'table_accent_hex',
                'vessel_hex',
                'vessel_rim_hex',
                'food_primary_hex',
                'food_secondary_hex',
                'garnish_hex',
                'accent_sambal_hex',
                'has_steam',
                'has_lime',
                'has_egg',
                'has_herbs',
                'styling_note'
              ]
            }
          }
        })
      );

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Gagal menyusun komposisi visual kuliner. Silakan coba lagi.' });
        return;
      }

      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      res.json({
        spec: {
          dish_label: String(parsed.dish_label || dishTitle).trim().slice(0, 80),
          tagline: String(parsed.tagline || 'Sajian hangat khas dapur Nusantara').trim().replace(/—/g, ',').slice(0, 100),
          vessel: ['plate', 'bowl', 'skillet', 'glass', 'platter'].includes(String(parsed.vessel))
            ? String(parsed.vessel)
            : 'plate',
          dish_archetype: [
            'broth_soup',
            'rice_plate',
            'grilled_glazed',
            'braised_stew',
            'crispy_fritter',
            'iced_drink'
          ].includes(String(parsed.dish_archetype))
            ? String(parsed.dish_archetype)
            : 'grilled_glazed',
          table_bg_hex: sanitizeHex(parsed.table_bg_hex, '#E8DFD1'),
          table_accent_hex: sanitizeHex(parsed.table_accent_hex, '#CFC2AE'),
          vessel_hex: sanitizeHex(parsed.vessel_hex, '#F6F2EA'),
          vessel_rim_hex: sanitizeHex(parsed.vessel_rim_hex, '#D8CFC0'),
          food_primary_hex: sanitizeHex(parsed.food_primary_hex, '#8C4A27'),
          food_secondary_hex: sanitizeHex(parsed.food_secondary_hex, '#C97B2E'),
          garnish_hex: sanitizeHex(parsed.garnish_hex, '#2E6F40'),
          accent_sambal_hex: sanitizeHex(parsed.accent_sambal_hex, '#C83E2B'),
          has_steam: Boolean(parsed.has_steam),
          has_lime: Boolean(parsed.has_lime),
          has_egg: Boolean(parsed.has_egg),
          has_herbs: Boolean(parsed.has_herbs),
          plating_style: platingStyle,
          lighting_mood: lightingMood,
          styling_note: String(parsed.styling_note || '').trim().replace(/—/g, ',').slice(0, 220)
        }
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DapurResep server running on http://localhost:${PORT}`);
  });
}

void startServer();
