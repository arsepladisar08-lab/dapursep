import { useEffect, useState } from 'react';
import { AlertCircle, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { callGasApi, generateIdemKey } from '../lib/gasClient';
import {
  isGasSuccess,
  parseJsonStringList,
  type CategoryRecord,
  type DifficultyLevel,
  type RecipeRecord,
  type RecipeStatus
} from '../types/contract';
import { RecipeImage } from './RecipeImage';

interface RecipeFormDrawerProps {
  open: boolean;
  editingRecipe: RecipeRecord | null;
  categories: CategoryRecord[];
  onClose: () => void;
  onSaved: (message: string) => void;
}

async function compressImageToBase64(file: File): Promise<{ base64: string; mime: string }> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 1280;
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
  const dataUrl = canvas.toDataURL(mime, 0.82);
  return { base64: dataUrl, mime };
}

export function RecipeFormDrawer({
  open,
  editingRecipe,
  categories,
  onClose,
  onSaved
}: RecipeFormDrawerProps) {
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [summary, setSummary] = useState('');
  const [prepTime, setPrepTime] = useState('10');
  const [cookTime, setCookTime] = useState('20');
  const [servings, setServings] = useState('4');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('MUDAH');
  const [status, setStatus] = useState<RecipeStatus>('PUBLISHED');
  const [isPopular, setIsPopular] = useState(false);
  const [ingredients, setIngredients] = useState<string[]>(['']);
  const [steps, setSteps] = useState<string[]>(['']);

  const [pendingPhoto, setPendingPhoto] = useState<{
    base64: string;
    mime: string;
    fileName: string;
  } | null>(null);
  const [uploadState, setUploadState] = useState<'idle' | 'compressing' | 'uploading' | 'error' | 'done'>('idle');
  const [recoveryRecipeId, setRecoveryRecipeId] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingRecipe) {
      setTitle(editingRecipe.title);
      setCategoryId(editingRecipe.category_id);
      setSummary(editingRecipe.summary);
      setPrepTime(String(editingRecipe.prep_time_minutes));
      setCookTime(String(editingRecipe.cook_time_minutes));
      setServings(String(editingRecipe.servings));
      setDifficulty(editingRecipe.difficulty);
      setStatus(editingRecipe.status === 'ARCHIVED' ? 'DRAFT' : editingRecipe.status);
      setIsPopular(editingRecipe.is_popular === 'TRUE');
      const ing = parseJsonStringList(editingRecipe.ingredients_json);
      const stp = parseJsonStringList(editingRecipe.steps_json);
      setIngredients(ing.length > 0 ? ing : ['']);
      setSteps(stp.length > 0 ? stp : ['']);
    } else {
      setTitle('');
      setCategoryId(categories[0]?.id || '');
      setSummary('');
      setPrepTime('10');
      setCookTime('20');
      setServings('4');
      setDifficulty('MUDAH');
      setStatus('PUBLISHED');
      setIsPopular(false);
      setIngredients(['']);
      setSteps(['']);
    }
    setPendingPhoto(null);
    setUploadState('idle');
    setRecoveryRecipeId(null);
    setError('');
    setSaving(false);
  }, [open, editingRecipe, categories]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, saving, onClose]);

  if (!open) return null;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Format foto harus JPG, PNG, atau WebP.');
      return;
    }
    setUploadState('compressing');
    setError('');
    try {
      const compressed = await compressImageToBase64(file);
      setPendingPhoto({
        base64: compressed.base64,
        mime: compressed.mime,
        fileName: file.name
      });
      setUploadState('done');
    } catch {
      setUploadState('error');
      setError('Gagal memproses gambar. Coba pilih file lain.');
    }
  };

  const runPhotoUpload = async (targetRecipeId: string, isReplace: boolean): Promise<boolean> => {
    if (!pendingPhoto) return true;
    setUploadState('uploading');
    const uploadRes = await callGasApi(
      isReplace ? 'file.replace' : 'file.upload',
      {
        entity: 'recipes',
        entity_id: targetRecipeId,
        file_name: pendingPhoto.fileName,
        mime_type: pendingPhoto.mime,
        base64: pendingPhoto.base64
      },
      { requireAuth: true, requireIdem: true, idemKey: generateIdemKey() }
    );
    if (!isGasSuccess(uploadRes)) {
      setUploadState('error');
      setRecoveryRecipeId(targetRecipeId);
      setError(
        `Data resep tersimpan, namun unggah foto gagal: ${uploadRes.message}. Tekan "Unggah Ulang Foto" tanpa membuat duplikasi resep.`
      );
      return false;
    }
    setUploadState('done');
    setRecoveryRecipeId(null);
    return true;
  };

  const handleRetryPhotoOnly = async () => {
    if (!recoveryRecipeId || !pendingPhoto) return;
    setSaving(true);
    setError('');
    const ok = await runPhotoUpload(recoveryRecipeId, Boolean(editingRecipe?.file_id));
    setSaving(false);
    if (ok) {
      onSaved('Foto resep berhasil diunggah.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanIng = ingredients.map((s) => s.trim()).filter(Boolean);
    const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);

    if (!title.trim()) {
      setError('Judul resep wajib diisi.');
      return;
    }
    if (!categoryId) {
      setError('Pilih kategori masakan terlebih dahulu.');
      return;
    }
    if (cleanIng.length === 0 || cleanSteps.length === 0) {
      setError('Minimal harus ada 1 bahan dan 1 langkah memasak.');
      return;
    }

    setSaving(true);
    setError('');

    const payload: Record<string, unknown> = {
      title: title.trim(),
      category_id: categoryId,
      summary: summary.trim(),
      prep_time_minutes: Number(prepTime) || 0,
      cook_time_minutes: Number(cookTime) || 0,
      servings: Math.max(1, Number(servings) || 1),
      difficulty,
      status,
      is_popular: isPopular ? 'TRUE' : 'FALSE',
      ingredients_json: cleanIng,
      steps_json: cleanSteps
    };

    if (editingRecipe) {
      payload.id = editingRecipe.id;
      payload.expected_updated_at = editingRecipe.updated_at;
    }

    const res = await callGasApi<{ item: RecipeRecord }>(
      editingRecipe ? 'recipes.update' : 'recipes.create',
      payload,
      { requireAuth: true, requireIdem: true }
    );

    if (!isGasSuccess(res)) {
      setError(res.message || 'Gagal menyimpan resep.');
      setSaving(false);
      return;
    }

    const savedId = res.data.item.id;
    if (pendingPhoto) {
      const photoOk = await runPhotoUpload(savedId, Boolean(editingRecipe?.file_id));
      if (!photoOk) {
        setSaving(false);
        return; // Tetap di drawer dalam state RECOVERY (Gate U-08 & W-09)
      }
    }

    setSaving(false);
    onSaved(editingRecipe ? 'Perubahan resep berhasil disimpan.' : 'Resep baru berhasil ditambahkan.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-[#132A24]/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-drawer-title"
    >
      <div className="flex w-full sm:max-w-xl flex-col rounded-t-2xl sm:rounded-none sm:rounded-l-2xl border-l border-[#E4DDD0] bg-white max-h-[92dvh] sm:max-h-screen shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E4DDD0] px-6 py-4">
          <h2 id="recipe-drawer-title" className="text-lg font-extrabold text-[#132A24]">
            {editingRecipe ? 'Edit Resep Masakan' : 'Tambah Resep Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup form resep"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#526A63] hover:bg-[#F3EFE6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-[#B91C1C] space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
              {recoveryRecipeId && pendingPhoto && (
                <button
                  type="button"
                  onClick={handleRetryPhotoOnly}
                  disabled={saving}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#B91C1C] px-4 text-xs font-semibold text-white hover:bg-red-800"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Unggah Ulang Foto
                </button>
              )}
            </div>
          )}

          <div>
            <label htmlFor="rcp-title" className="block text-sm font-semibold text-[#132A24] mb-1">
              Judul Resep *
            </label>
            <input
              id="rcp-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Soto Ayam Lamongan Koya Gurih"
              className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2 text-base sm:text-sm text-[#132A24] focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rcp-category" className="block text-sm font-semibold text-[#132A24] mb-1">
                Kategori Masakan *
              </label>
              <select
                id="rcp-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2 text-base sm:text-sm text-[#132A24] focus:border-[#0F766E] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rcp-difficulty" className="block text-sm font-semibold text-[#132A24] mb-1">
                Tingkat Kesulitan *
              </label>
              <select
                id="rcp-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2 text-base sm:text-sm text-[#132A24] focus:border-[#0F766E] focus:outline-none"
              >
                <option value="MUDAH">Mudah</option>
                <option value="SEDANG">Sedang</option>
                <option value="SULIT">Sulit</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="rcp-summary" className="block text-sm font-semibold text-[#132A24] mb-1">
              Ringkasan Singkat
            </label>
            <textarea
              id="rcp-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Deskripsi singkat cita rasa atau keunggulan resep..."
              className="w-full rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2.5 text-base sm:text-sm text-[#132A24] focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="rcp-prep" className="block text-xs font-semibold text-[#132A24] mb-1">
                Persiapan (mnt)
              </label>
              <input
                id="rcp-prep"
                type="number"
                min={0}
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3 py-2 text-base sm:text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="rcp-cook" className="block text-xs font-semibold text-[#132A24] mb-1">
                Memasak (mnt)
              </label>
              <input
                id="rcp-cook"
                type="number"
                min={0}
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3 py-2 text-base sm:text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="rcp-servings" className="block text-xs font-semibold text-[#132A24] mb-1">
                Porsi
              </label>
              <input
                id="rcp-servings"
                type="number"
                min={1}
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3 py-2 text-base sm:text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rcp-status" className="block text-sm font-semibold text-[#132A24] mb-1">
                Status Publikasi
              </label>
              <select
                id="rcp-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as RecipeStatus)}
                className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2 text-base sm:text-sm"
              >
                <option value="PUBLISHED">PUBLISHED (Tampil di Publik)</option>
                <option value="DRAFT">DRAFT (Disembunyikan)</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5">
                <input
                  type="checkbox"
                  checked={isPopular}
                  onChange={(e) => setIsPopular(e.target.checked)}
                  className="h-4 w-4 accent-[#0F766E]"
                />
                <span className="text-sm font-semibold text-[#132A24]">Tandai Resep Populer</span>
              </label>
            </div>
          </div>

          {/* Upload Foto Masakan — TANPA atribut capture (Gate W-09) */}
          <div className="rounded-2xl border border-[#E4DDD0] bg-[#FDFBF7] p-4 space-y-3">
            <label htmlFor="rcp-photo" className="block text-sm font-semibold text-[#132A24]">
              Foto Masakan (JPG / PNG / WebP, maks. 5 MB)
            </label>
            <div className="flex items-center gap-4">
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E4DDD0] bg-[#F3EFE6]">
                {pendingPhoto ? (
                  <img
                    src={pendingPhoto.base64}
                    alt="Pratinjau foto baru"
                    className="h-full w-full object-cover"
                  />
                ) : editingRecipe ? (
                  <RecipeImage
                    fileId={editingRecipe.file_id}
                    slug={editingRecipe.slug}
                    alt={editingRecipe.title}
                    width={240}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#526A63]">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  id="rcp-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="block w-full text-xs text-[#3D544E] file:mr-3 file:min-h-[36px] file:rounded-full file:border-0 file:bg-[#0F766E] file:px-4 file:text-xs file:font-semibold file:text-white hover:file:bg-[#115E59]"
                />
                <p className="mt-1 text-xs text-[#526A63]">
                  {uploadState === 'compressing'
                    ? 'Mengompres gambar...'
                    : uploadState === 'uploading'
                      ? 'Mengunggah ke Google Drive...'
                      : pendingPhoto
                        ? `Siap diunggah: ${pendingPhoto.fileName}`
                        : 'Opsional. Dikompres otomatis sebelum diunggah.'}
                </p>
              </div>
            </div>
          </div>

          {/* Dynamic Ingredients Builder */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#132A24]">Daftar Bahan *</span>
              <button
                type="button"
                onClick={() => setIngredients((prev) => [...prev, ''])}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#F3EFE6] px-3 text-xs font-bold text-[#0F766E] hover:bg-[#E4DDD0]/70"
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
                  placeholder={`Bahan ${idx + 1}, mis. 500 g daging ayam`}
                  className="flex-1 min-h-[42px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2 text-base sm:text-sm"
                />
                {ingredients.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setIngredients((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Hapus bahan ke-${idx + 1}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4DDD0] text-[#B91C1C] hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Dynamic Steps Builder */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#132A24]">Langkah Memasak *</span>
              <button
                type="button"
                onClick={() => setSteps((prev) => [...prev, ''])}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#F3EFE6] px-3 text-xs font-bold text-[#0F766E] hover:bg-[#E4DDD0]/70"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Langkah
              </button>
            </div>
            {steps.map((stp, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="mt-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F3EFE6] text-xs font-bold text-[#132A24] tabular-nums">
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
                  className="flex-1 rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2 text-base sm:text-sm"
                />
                {steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSteps((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Hapus langkah ke-${idx + 1}`}
                    className="mt-1 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4DDD0] text-[#B91C1C] hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="sticky bottom-0 -mx-6 border-t border-[#E4DDD0] bg-white px-6 py-4 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="min-h-[44px] rounded-full border border-[#E4DDD0] bg-white px-5 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-full bg-[#0F766E] px-6 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : editingRecipe ? 'Simpan Perubahan' : 'Simpan Resep'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
