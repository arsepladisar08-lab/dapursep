import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  Plus,
  ScanLine,
  Send,
  Trash2,
  Upload,
  Wand2,
  X
} from 'lucide-react';
import {
  compressImageFile,
  generateCulinaryVisualSpec,
  renderCulinaryVisualToDataUrl,
  scanRecipeWithAi,
  type CulinaryVisualSpec,
  type LightingMood,
  type PlatingStyle
} from '../lib/aiClient';
import { callGasApi } from '../lib/gasClient';
import {
  isGasSuccess,
  type CategoryRecord,
  type DifficultyLevel,
  type RecipeRecord
} from '../types/contract';

export type StudioTab = 'compose' | 'scan' | 'visual';

interface PublicRecipeStudioModalProps {
  open: boolean;
  initialTab: StudioTab;
  categories: CategoryRecord[];
  onClose: () => void;
  onPublished: (recipe: RecipeRecord, message: string) => void;
}

const PLATING_OPTIONS: Array<{ id: PlatingStyle; label: string }> = [
  { id: 'editorial_stoneware', label: 'Keramik Stoneware' },
  { id: 'rustic_teak', label: 'Meja Jati Rustik' },
  { id: 'modern_minimal', label: 'Minimalis Terang' },
  { id: 'banana_leaf', label: 'Alas Daun Pisang' }
];

const LIGHTING_OPTIONS: Array<{ id: LightingMood; label: string }> = [
  { id: 'morning_sunlight', label: 'Cahaya Pagi' },
  { id: 'warm_golden', label: 'Keemasan Sore' },
  { id: 'cozy_evening', label: 'Makan Malam Hangat' }
];

export function PublicRecipeStudioModal({
  open,
  initialTab,
  categories,
  onClose,
  onPublished
}: PublicRecipeStudioModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);

  // Compose recipe state
  const [authorName, setAuthorName] = useState('');
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'SEED-CAT-001');
  const [summary, setSummary] = useState('');
  const [prepTime, setPrepTime] = useState('10');
  const [cookTime, setCookTime] = useState('25');
  const [servings, setServings] = useState('4');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('MUDAH');
  const [ingredients, setIngredients] = useState<string[]>(['']);
  const [steps, setSteps] = useState<string[]>(['']);
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoSourceLabel, setPhotoSourceLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [composeError, setComposeError] = useState('');
  const [scanSuccessNote, setScanSuccessNote] = useState('');

  // Smart AI Scan state
  const [scanImagePreview, setScanImagePreview] = useState('');
  const [scanImageMime, setScanImageMime] = useState('image/jpeg');
  const [scanRawText, setScanRawText] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');

  // Culinary Visual Studio state (Gemini Free Tier)
  const [visualDishTitle, setVisualDishTitle] = useState('');
  const [visualIngredientsHint, setVisualIngredientsHint] = useState('');
  const [platingStyle, setPlatingStyle] = useState<PlatingStyle>('editorial_stoneware');
  const [lightingMood, setLightingMood] = useState<LightingMood>('morning_sunlight');
  const [generatingVisual, setGeneratingVisual] = useState(false);
  const [visualError, setVisualError] = useState('');
  const [generatedSpec, setGeneratedSpec] = useState<CulinaryVisualSpec | null>(null);
  const [generatedDataUrl, setGeneratedDataUrl] = useState('');

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    if (!categoryId && categories[0]?.id) {
      setCategoryId(categories[0].id);
    }
  }, [open, initialTab, categories, categoryId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !scanning && !generatingVisual) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, scanning, generatingVisual, onClose]);

  if (!open) return null;

  const handleComposePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setComposeError('Format foto harus JPG, PNG, atau WebP.');
      return;
    }
    setComposeError('');
    try {
      const compressed = await compressImageFile(file, 1080);
      setPhotoDataUrl(compressed.base64);
      setPhotoSourceLabel(file.name);
    } catch {
      setComposeError('Gagal membaca file gambar. Coba pilih foto lain.');
    }
  };

  const handleScanImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setScanError('Format foto pindai harus JPG, PNG, atau WebP.');
      return;
    }
    setScanError('');
    try {
      const compressed = await compressImageFile(file, 1440);
      setScanImagePreview(compressed.base64);
      setScanImageMime(compressed.mime);
    } catch {
      setScanError('Gagal memproses foto. Coba unggah gambar yang lebih jelas.');
    }
  };

  const handleRunSmartScan = async () => {
    if (!scanImagePreview && !scanRawText.trim()) {
      setScanError('Unggah foto catatan tulisan tangan/screenshot atau tempel teks resep terlebih dahulu.');
      return;
    }
    setScanning(true);
    setScanError('');
    try {
      const result = await scanRecipeWithAi({
        imageBase64: scanImagePreview || undefined,
        mimeType: scanImagePreview ? scanImageMime : undefined,
        rawText: scanRawText.trim() || undefined,
        categories: categories.map((c) => c.slug)
      });

      setTitle(result.title);
      setSummary(result.summary);
      setPrepTime(String(result.prep_time_minutes));
      setCookTime(String(result.cook_time_minutes));
      setServings(String(result.servings));
      setDifficulty(result.difficulty);
      setIngredients(result.ingredients.length > 0 ? result.ingredients : ['']);
      setSteps(result.steps.length > 0 ? result.steps : ['']);

      const matchedCat = categories.find((c) => c.slug === result.category_slug);
      if (matchedCat) setCategoryId(matchedCat.id);

      setVisualDishTitle(result.title);
      setVisualIngredientsHint(result.ingredients.slice(0, 4).join(', '));
      setScanSuccessNote(
        `Berhasil disalin dari ${result.detected_source} (${result.ingredients.length} bahan, ${result.steps.length} langkah). Periksa kembali sebelum publikasi.`
      );
      setActiveTab('compose');
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Gagal memindai resep.');
    } finally {
      setScanning(false);
    }
  };

  const handleGenerateVisual = async (e: FormEvent) => {
    e.preventDefault();
    const targetTitle = visualDishTitle.trim() || title.trim();
    if (targetTitle.length < 2) {
      setVisualError('Tuliskan nama hidangan yang ingin dibuatkan visual kulinernya.');
      return;
    }
    setGeneratingVisual(true);
    setVisualError('');
    try {
      const spec = await generateCulinaryVisualSpec({
        dishTitle: targetTitle,
        ingredientsHint:
          visualIngredientsHint.trim() ||
          ingredients.filter(Boolean).slice(0, 4).join(', '),
        platingStyle,
        lightingMood
      });
      const pngUrl = renderCulinaryVisualToDataUrl(spec);
      setGeneratedSpec(spec);
      setGeneratedDataUrl(pngUrl);
      if (!visualDishTitle.trim()) setVisualDishTitle(targetTitle);
    } catch (err) {
      setVisualError(err instanceof Error ? err.message : 'Gagal membuat aset visual kuliner.');
    } finally {
      setGeneratingVisual(false);
    }
  };

  const handleAttachGeneratedVisual = () => {
    if (!generatedDataUrl) return;
    setPhotoDataUrl(generatedDataUrl);
    setPhotoSourceLabel(`Visual Studio (${generatedSpec?.dish_label || visualDishTitle})`);
    if (!title.trim() && visualDishTitle.trim()) {
      setTitle(visualDishTitle.trim());
    }
    setActiveTab('compose');
  };

  const handleDownloadGeneratedVisual = () => {
    if (!generatedDataUrl) return;
    const link = document.createElement('a');
    link.href = generatedDataUrl;
    const slug = (generatedSpec?.dish_label || visualDishTitle || 'culinary-asset')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    link.download = `dapurresep-${slug}.png`;
    link.click();
  };

  const handleSubmitPublicRecipe = async (e: FormEvent) => {
    e.preventDefault();
    const cleanIng = ingredients.map((s) => s.trim()).filter(Boolean);
    const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);

    if (!title.trim()) {
      setComposeError('Judul resep wajib diisi.');
      return;
    }
    if (cleanIng.length === 0 || cleanSteps.length === 0) {
      setComposeError('Minimal harus ada 1 bahan dan 1 langkah memasak.');
      return;
    }

    setSubmitting(true);
    setComposeError('');

    const res = await callGasApi<{ item: RecipeRecord }>('recipes.submitPublic', {
      title: title.trim(),
      author_name: authorName.trim(),
      category_id: categoryId || categories[0]?.id || 'SEED-CAT-001',
      summary: summary.trim(),
      prep_time_minutes: Number(prepTime) || 10,
      cook_time_minutes: Number(cookTime) || 20,
      servings: Math.max(1, Number(servings) || 4),
      difficulty,
      ingredients_json: cleanIng,
      steps_json: cleanSteps,
      photo_base64: photoDataUrl
    });

    setSubmitting(false);

    if (!isGasSuccess(res)) {
      setComposeError(res.message || 'Gagal mempublikasikan resep.');
      return;
    }

    // Reset form cleanly for next contribution
    setTitle('');
    setSummary('');
    setIngredients(['']);
    setSteps(['']);
    setPhotoDataUrl('');
    setPhotoSourceLabel('');
    setScanSuccessNote('');
    onPublished(res.data.item, res.message);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#132A24]/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="public-studio-title"
    >
      <div className="flex w-full max-w-3xl flex-col rounded-t-3xl sm:rounded-3xl border border-[#E4DDD0] bg-[#FDFBF7] max-h-[94dvh] shadow-2xl overflow-hidden animate-modal-enter">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4DDD0] bg-white px-5 sm:px-6 py-4">
          <div>
            <h2
              id="public-studio-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#132A24]"
            >
              Studio Kontribusi & AI DapurResep
            </h2>
            <p className="text-xs text-[#526A63]">
              Bagikan resep andalan, pindai catatan tulisan tangan, atau buat aset visual kuliner.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup studio kontribusi resep"
            className="tactile-btn flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4DDD0] text-[#3D544E] hover:bg-[#F3EFE6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Mode Studio Resep"
          className="flex items-center gap-1.5 border-b border-[#E4DDD0] bg-[#F6F2EA] px-5 sm:px-6 py-2.5 overflow-x-auto"
        >
          {(
            [
              { id: 'compose' as const, label: 'Tulis & Kirim Resep', icon: Send },
              { id: 'scan' as const, label: 'Smart AI Scan', icon: ScanLine },
              { id: 'visual' as const, label: 'Studio Visual Kuliner', icon: Wand2 }
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`tactile-btn inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-sm'
                    : 'bg-white text-[#3D544E] border border-[#E4DDD0] hover:text-[#132A24]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {/* TAB 1: SMART AI SCAN */}
          {activeTab === 'scan' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#E4DDD0] bg-white p-5 space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#132A24]">
                    Salin Resep Otomatis dari Foto, Tulisan Tangan, atau Screenshot
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#526A63]">
                    Unggah foto catatan dapur, halaman buku resep, tangkapan layar media sosial, atau tempel teks mentah. Smart AI Scan akan mengekstrak bahan dan langkah ke form siap kirim.
                  </p>
                </div>

                {scanError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#B91C1C]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{scanError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Photo / Screenshot input */}
                  <div className="rounded-2xl border border-dashed border-[#CFC4B2] bg-[#FDFBF7] p-4 flex flex-col justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#132A24]">
                      <Camera className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                      <span>Foto / Screenshot / Tulisan Tangan</span>
                    </div>

                    {scanImagePreview ? (
                      <div className="relative overflow-hidden rounded-xl border border-[#E4DDD0] aspect-[4/3] bg-[#F3EFE6]">
                        <img
                          src={scanImagePreview}
                          alt="Pratinjau gambar resep yang akan dipindai"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setScanImagePreview('')}
                          aria-label="Hapus foto pindai"
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#132A24]/80 text-white hover:bg-[#132A24]"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <label
                        htmlFor="ai-scan-file"
                        className="flex flex-col items-center justify-center rounded-xl border border-[#E4DDD0] bg-white py-8 px-4 text-center hover:border-[#0F766E]/50 transition-colors"
                      >
                        <Upload className="h-6 w-6 text-[#0F766E]" aria-hidden="true" />
                        <span className="mt-2 text-xs font-bold text-[#132A24]">
                          Pilih foto catatan atau screenshot
                        </span>
                        <span className="mt-0.5 text-[11px] text-[#526A63]">
                          JPG, PNG, atau WebP (maks. 5 MB)
                        </span>
                      </label>
                    )}

                    <input
                      id="ai-scan-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleScanImageUpload}
                      className="sr-only"
                    />
                    {scanImagePreview && (
                      <label
                        htmlFor="ai-scan-file"
                        className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-[#E4DDD0] bg-white px-3 text-xs font-semibold text-[#132A24] hover:bg-[#F3EFE6]"
                      >
                        Ganti Foto Lain
                      </label>
                    )}
                  </div>

                  {/* Optional raw text paste */}
                  <div className="rounded-2xl border border-[#E4DDD0] bg-[#FDFBF7] p-4 flex flex-col gap-2.5">
                    <label
                      htmlFor="ai-scan-raw-text"
                      className="flex items-center gap-2 text-sm font-bold text-[#132A24]"
                    >
                      <FileText className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                      <span>Atau Tempel Teks Resep Mentah</span>
                    </label>
                    <textarea
                      id="ai-scan-raw-text"
                      rows={7}
                      value={scanRawText}
                      onChange={(e) => setScanRawText(e.target.value)}
                      placeholder="Tempel salinan resep dari chat WhatsApp, caption media sosial, atau catatan pribadi..."
                      className="w-full flex-1 rounded-xl border border-[#E4DDD0] bg-white p-3 text-sm text-[#132A24] placeholder:text-[#526A63] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-[#526A63]">
                    Hasil pindai langsung mengisi tab Tulis & Kirim Resep agar bisa Anda sunting dulu.
                  </p>
                  <button
                    type="button"
                    disabled={scanning}
                    onClick={() => void handleRunSmartScan()}
                    className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
                  >
                    {scanning ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Memindai Resep...
                      </>
                    ) : (
                      <>
                        <ScanLine className="h-4 w-4" aria-hidden="true" />
                        Pindai & Salin ke Form
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CULINARY VISUAL STUDIO (GEMINI FREE TIER) */}
          {activeTab === 'visual' && (
            <form onSubmit={handleGenerateVisual} className="space-y-5">
              <div className="rounded-2xl border border-[#E4DDD0] bg-white p-5 space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#132A24]">
                    Generator Aset Visual Kuliner (Gemini API Free Tier)
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#526A63]">
                    Menyusun arahan food styling, palet warna rempah, dan komposisi piring lewat Gemini API free tier, lalu merendernya menjadi aset visual PNG 1280×960 siap pakai untuk kartu resep.
                  </p>
                </div>

                {visualError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#B91C1C]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{visualError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="visual-dish-title"
                      className="block text-xs font-bold text-[#132A24] mb-1.5"
                    >
                      Nama Hidangan *
                    </label>
                    <input
                      id="visual-dish-title"
                      type="text"
                      value={visualDishTitle}
                      onChange={(e) => setVisualDishTitle(e.target.value)}
                      placeholder={title || 'Contoh: Rawon Daging Sapi Surabaya'}
                      className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 text-sm text-[#132A24] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="visual-ingredients"
                      className="block text-xs font-bold text-[#132A24] mb-1.5"
                    >
                      Bahan Utama / Garnish (Opsional)
                    </label>
                    <input
                      id="visual-ingredients"
                      type="text"
                      value={visualIngredientsHint}
                      onChange={(e) => setVisualIngredientsHint(e.target.value)}
                      placeholder="Contoh: kluwek, tauge pendek, telur asin, jeruk nipis"
                      className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 text-sm text-[#132A24] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-bold text-[#132A24] mb-1.5">Gaya Tata Saji</span>
                    <div className="grid grid-cols-2 gap-2">
                      {PLATING_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPlatingStyle(opt.id)}
                          className={`tactile-btn min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                            platingStyle === opt.id
                              ? 'border-[#0F766E] bg-[#0F766E] text-white'
                              : 'border-[#E4DDD0] bg-[#FDFBF7] text-[#3D544E] hover:bg-[#F3EFE6]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold text-[#132A24] mb-1.5">Suasana Cahaya</span>
                    <div className="grid grid-cols-1 gap-2">
                      {LIGHTING_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setLightingMood(opt.id)}
                          className={`tactile-btn min-h-[38px] rounded-xl border px-3 text-xs font-semibold text-left transition-colors ${
                            lightingMood === opt.id
                              ? 'border-[#132A24] bg-[#132A24] text-white'
                              : 'border-[#E4DDD0] bg-[#FDFBF7] text-[#3D544E] hover:bg-[#F3EFE6]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={generatingVisual}
                    className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
                  >
                    {generatingVisual ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Merancang Visual...
                      </>
                    ) : (
                      <>
                        <Wand2 className="h-4 w-4" aria-hidden="true" />
                        Buat Aset Visual Kuliner
                      </>
                    )}
                  </button>
                </div>
              </div>

              {generatedDataUrl && generatedSpec && (
                <div className="rounded-2xl border border-[#E4DDD0] bg-white p-5 space-y-4">
                  <div className="overflow-hidden rounded-xl border border-[#E4DDD0] aspect-[4/3] bg-[#F3EFE6]">
                    <img
                      src={generatedDataUrl}
                      alt={`Aset visual kuliner untuk ${generatedSpec.dish_label}`}
                      width={1280}
                      height={960}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-base font-semibold text-[#132A24]">
                        {generatedSpec.dish_label}
                      </p>
                      <p className="text-xs text-[#526A63]">{generatedSpec.styling_note || generatedSpec.tagline}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleDownloadGeneratedVisual}
                        className="tactile-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E4DDD0] bg-white px-4 text-xs font-bold text-[#132A24] hover:bg-[#F3EFE6]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Unduh PNG
                      </button>
                      <button
                        type="button"
                        onClick={handleAttachGeneratedVisual}
                        className="tactile-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#132A24] px-4 text-xs font-bold text-white hover:bg-[#1E3F37]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Pasang ke Foto Resep
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </form>
          )}

          {/* TAB 3: PUBLIC RECIPE COMPOSER */}
          {activeTab === 'compose' && (
            <form onSubmit={handleSubmitPublicRecipe} className="space-y-5">
              {scanSuccessNote && (
                <div className="flex items-start gap-2 rounded-xl border border-[#0F766E]/30 bg-[#F0FDFA] px-4 py-3 text-xs sm:text-sm text-[#132A24]">
                  <Check className="h-4 w-4 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{scanSuccessNote}</span>
                </div>
              )}

              {composeError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#B91C1C]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{composeError}</span>
                </div>
              )}

              {/* Quick shortcuts to AI Scan & Visual Studio */}
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E4DDD0] bg-[#F6F2EA] p-3">
                <span className="text-xs font-semibold text-[#526A63] mr-1">Bantuan cepat:</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('scan')}
                  className="tactile-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E4DDD0] bg-white px-3 text-xs font-bold text-[#0F766E] hover:border-[#0F766E]"
                >
                  <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                  Pindai Foto / Tulisan Tangan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (title.trim() && !visualDishTitle.trim()) setVisualDishTitle(title.trim());
                    setActiveTab('visual');
                  }}
                  className="tactile-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E4DDD0] bg-white px-3 text-xs font-bold text-[#92400E] hover:border-[#92400E]"
                >
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Buat Visual Hidangan
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pub-title" className="block text-xs font-bold text-[#132A24] mb-1">
                    Judul Resep *
                  </label>
                  <input
                    id="pub-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Mangut Lele Kemangi Pedas"
                    className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-white px-3.5 text-sm text-[#132A24] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pub-author" className="block text-xs font-bold text-[#132A24] mb-1">
                    Nama Pengirim (Opsional)
                  </label>
                  <input
                    id="pub-author"
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Contoh: Dapur Ibu Sari"
                    className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-white px-3.5 text-sm text-[#132A24] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pub-category" className="block text-xs font-bold text-[#132A24] mb-1">
                    Kategori Masakan *
                  </label>
                  <select
                    id="pub-category"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-white px-3.5 text-sm text-[#132A24] focus:border-[#0F766E] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pub-difficulty" className="block text-xs font-bold text-[#132A24] mb-1">
                    Tingkat Kesulitan
                  </label>
                  <select
                    id="pub-difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-white px-3.5 text-sm text-[#132A24] focus:border-[#0F766E] focus:outline-none"
                  >
                    <option value="MUDAH">Mudah</option>
                    <option value="SEDANG">Sedang</option>
                    <option value="SULIT">Sulit</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="pub-summary" className="block text-xs font-bold text-[#132A24] mb-1">
                  Ringkasan Cita Rasa
                </label>
                <textarea
                  id="pub-summary"
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Ceritakan singkat rasa, aroma, atau momen cocok menyantap hidangan ini..."
                  className="w-full rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2.5 text-sm text-[#132A24] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="pub-prep" className="block text-xs font-bold text-[#132A24] mb-1">
                    Persiapan (mnt)
                  </label>
                  <input
                    id="pub-prep"
                    type="number"
                    min={0}
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-white px-3 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="pub-cook" className="block text-xs font-bold text-[#132A24] mb-1">
                    Memasak (mnt)
                  </label>
                  <input
                    id="pub-cook"
                    type="number"
                    min={0}
                    value={cookTime}
                    onChange={(e) => setCookTime(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-white px-3 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="pub-servings" className="block text-xs font-bold text-[#132A24] mb-1">
                    Porsi
                  </label>
                  <input
                    id="pub-servings"
                    type="number"
                    min={1}
                    value={servings}
                    onChange={(e) => setServings(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-white px-3 text-sm tabular-nums"
                  />
                </div>
              </div>

              {/* Photo Attachment */}
              <div className="rounded-2xl border border-[#E4DDD0] bg-white p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-[#E4DDD0] bg-[#F3EFE6] flex items-center justify-center">
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt="Pratinjau foto resep"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-[#526A63]" aria-hidden="true" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label htmlFor="pub-photo-upload" className="block text-xs font-bold text-[#132A24]">
                    Foto Hidangan (Opsional)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor="pub-photo-upload"
                      className="tactile-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#F3EFE6] px-3 text-xs font-bold text-[#132A24] hover:bg-[#E4DDD0]"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Unggah Foto
                    </label>
                    <input
                      id="pub-photo-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleComposePhotoUpload}
                      className="sr-only"
                    />
                    {photoDataUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoDataUrl('');
                          setPhotoSourceLabel('');
                        }}
                        className="text-xs font-semibold text-[#B91C1C] hover:underline"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#526A63]">
                    {photoSourceLabel
                      ? `Terpasang: ${photoSourceLabel}`
                      : 'Unggah dari perangkat atau buat langsung di tab Studio Visual Kuliner.'}
                  </p>
                </div>
              </div>

              {/* Ingredients */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#132A24]">Daftar Bahan *</span>
                  <button
                    type="button"
                    onClick={() => setIngredients((prev) => [...prev, ''])}
                    className="tactile-btn inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#F3EFE6] px-3 text-xs font-bold text-[#0F766E] hover:bg-[#E4DDD0]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Tambah Bahan
                  </button>
                </div>
                {ingredients.map((ing, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Bahan ke-${idx + 1}`}
                      value={ing}
                      onChange={(e) =>
                        setIngredients((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                      }
                      placeholder={`Bahan ${idx + 1}, mis. 500 g ayam kampung`}
                      className="flex-1 min-h-[42px] rounded-xl border border-[#E4DDD0] bg-white px-3.5 text-sm"
                    />
                    {ingredients.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setIngredients((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Hapus bahan ke-${idx + 1}`}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4DDD0] bg-white text-[#B91C1C] hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Steps */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#132A24]">Langkah Memasak *</span>
                  <button
                    type="button"
                    onClick={() => setSteps((prev) => [...prev, ''])}
                    className="tactile-btn inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#F3EFE6] px-3 text-xs font-bold text-[#0F766E] hover:bg-[#E4DDD0]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Tambah Langkah
                  </button>
                </div>
                {steps.map((stp, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="mt-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3EFE6] text-xs font-bold text-[#132A24] tabular-nums">
                      {idx + 1}
                    </span>
                    <textarea
                      rows={2}
                      aria-label={`Langkah ke-${idx + 1}`}
                      value={stp}
                      onChange={(e) =>
                        setSteps((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                      }
                      placeholder={`Tuliskan langkah ke-${idx + 1}...`}
                      className="flex-1 rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2 text-sm"
                    />
                    {steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setSteps((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Hapus langkah ke-${idx + 1}`}
                        className="mt-1 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4DDD0] bg-white text-[#B91C1C] hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2.5 border-t border-[#E4DDD0] pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="tactile-btn min-h-[44px] rounded-xl border border-[#E4DDD0] bg-white px-5 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-6 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting ? 'Mempublikasikan...' : 'Publikasikan Resep'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
