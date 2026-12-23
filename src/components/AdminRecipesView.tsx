import { useState } from 'react';
import {
  Archive,
  CheckCircle2,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Utensils
} from 'lucide-react';
import { callGasApi } from '../lib/gasClient';
import {
  isGasSuccess,
  type CategoryRecord,
  type RecipeRecord
} from '../types/contract';
import { RecipeFormDrawer } from './RecipeFormDrawer';
import { RecipeImage } from './RecipeImage';
import { StepUpPinModal } from './StepUpPinModal';

interface AdminRecipesViewProps {
  recipes: RecipeRecord[];
  categories: CategoryRecord[];
  loading: boolean;
  onRefresh: () => void;
  onNotify: (variant: 'success' | 'error' | 'info', message: string) => void;
}

export function AdminRecipesView({
  recipes,
  categories,
  loading,
  onRefresh,
  onNotify
}: AdminRecipesViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL');
  const [catFilter, setCatFilter] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<RecipeRecord | null>(null);
  const [archivingRecipe, setArchivingRecipe] = useState<RecipeRecord | null>(null);

  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  const totalCount = recipes.length;
  const publishedCount = recipes.filter((r) => r.status === 'PUBLISHED').length;
  const draftCount = recipes.filter((r) => r.status === 'DRAFT').length;
  const popularCount = recipes.filter((r) => r.is_popular === 'TRUE').length;

  const filtered = recipes.filter((r) => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (catFilter && r.category_id !== catFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (!`${r.title} ${r.id} ${r.ingredients_json}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const handleTogglePopular = async (rec: RecipeRecord) => {
    const nextPop = rec.is_popular === 'TRUE' ? 'FALSE' : 'TRUE';
    const res = await callGasApi<{ item: RecipeRecord }>(
      'recipes.update',
      { id: rec.id, is_popular: nextPop, expected_updated_at: rec.updated_at },
      { requireAuth: true, requireIdem: true }
    );
    if (!isGasSuccess(res)) {
      onNotify('error', res.message || 'Gagal memperbarui status populer.');
      return;
    }
    onNotify('success', nextPop === 'TRUE' ? `${rec.title} ditandai populer.` : `${rec.title} dihapus dari populer.`);
    onRefresh();
  };

  const handleConfirmArchive = async (stepUpToken: string) => {
    if (!archivingRecipe) return;
    const res = await callGasApi(
      'recipes.delete',
      { id: archivingRecipe.id, stepUpToken },
      { requireAuth: true, requireIdem: true }
    );
    if (!isGasSuccess(res)) {
      onNotify('error', res.message || 'Gagal mengarsipkan resep.');
      return;
    }
    onNotify('success', `Resep "${archivingRecipe.title}" berhasil diarsipkan.`);
    setArchivingRecipe(null);
    onRefresh();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Topbar Persis Stitch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DDD0] pb-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#132A24]">Kelola Resep</h1>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Muat ulang daftar resep"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/70 text-[#132A24] hover:bg-[#E4DDD0]/60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingRecipe(null);
              setDrawerOpen(true);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Resep
          </button>
        </div>
      </div>

      {/* 4 Bento KPI Cards (Computed Live, .tabular-nums) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#526A63]">
            <span>Total Resep</span>
            <Utensils className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#132A24] tabular-nums">{totalCount}</p>
        </div>
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#526A63]">
            <span>Terbit (Published)</span>
            <CheckCircle2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#132A24] tabular-nums">{publishedCount}</p>
        </div>
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#526A63]">
            <span>Draf</span>
            <FileText className="h-4 w-4 text-[#526A63]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#132A24] tabular-nums">{draftCount}</p>
        </div>
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#526A63]">
            <span>Resep Populer</span>
            <Sparkles className="h-4 w-4 text-[#92400E]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#132A24] tabular-nums">{popularCount}</p>
        </div>
      </div>

      {/* Unified Table Toolbar */}
      <div className="rounded-2xl border border-[#E4DDD0] bg-white p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526A63]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Cari judul atau kode resep"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau RCP-..."
              className="w-full min-h-[40px] rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/70 pl-10 pr-4 text-base sm:text-sm text-[#132A24] focus:border-[#0F766E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(['ALL', 'PUBLISHED', 'DRAFT'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold ${
                  statusFilter === st
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3EFE6] text-[#3D544E] hover:bg-[#E4DDD0]/70'
                }`}
              >
                {st === 'ALL' ? 'Semua' : st === 'PUBLISHED' ? 'Published' : 'Draft'}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter kategori resep"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="min-h-[38px] rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/70 px-3.5 text-xs font-semibold text-[#132A24]"
          >
            <option value="">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs font-semibold text-[#526A63] tabular-nums">
          Menampilkan {filtered.length} resep
        </span>
      </div>

      {/* Desktop Data Table (hidden md:block) */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F3EFE6]/80 text-xs font-bold text-[#526A63] border-b border-[#E4DDD0]">
            <tr>
              <th className="px-4 py-3">Resep</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Waktu &amp; Porsi</th>
              <th className="px-4 py-3">Kesulitan</th>
              <th className="px-4 py-3">Populer</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4DDD0]/70">
            {filtered.map((rec) => (
              <tr key={rec.id} className="hover:bg-[#FDFBF7]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F3EFE6]">
                      <RecipeImage
                        fileId={rec.file_id}
                        slug={rec.slug}
                        alt={rec.title}
                        width={160}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-[#132A24]">{rec.title}</p>
                      <p className="font-mono text-xs text-[#526A63]">{rec.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-[#3D544E]">{catMap.get(rec.category_id) || '-'}</td>
                <td className="px-4 py-3 text-[#3D544E] tabular-nums">
                  {rec.prep_time_minutes + rec.cook_time_minutes} mnt • {rec.servings} porsi
                </td>
                <td className="px-4 py-3">
                  <span className="inline-block rounded-full bg-[#F3EFE6] px-2.5 py-0.5 text-xs font-bold text-[#132A24]">
                    {rec.difficulty}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleTogglePopular(rec)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                      rec.is_popular === 'TRUE'
                        ? 'bg-[#FEF3C7] text-[#92400E]'
                        : 'bg-[#F3EFE6] text-[#526A63]'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {rec.is_popular === 'TRUE' ? 'Populer' : 'Biasa'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      rec.status === 'PUBLISHED'
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#F3EFE6] text-[#526A63]'
                    }`}
                  >
                    {rec.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRecipe(rec);
                        setDrawerOpen(true);
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/60 px-3 text-xs font-semibold text-[#132A24] hover:bg-[#E4DDD0]/70"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setArchivingRecipe(rec)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-red-200 bg-white px-3 text-xs font-semibold text-[#B91C1C] hover:bg-red-50"
                    >
                      <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      Arsipkan
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card View (md:hidden — Gate W-11) */}
      <div className="md:hidden space-y-3">
        {filtered.map((rec) => (
          <article key={rec.id} className="rounded-2xl border border-[#E4DDD0] bg-white p-4 shadow-sm space-y-3">
            <div className="flex items-start gap-3">
              <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3EFE6]">
                <RecipeImage
                  fileId={rec.file_id}
                  slug={rec.slug}
                  alt={rec.title}
                  width={180}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[#132A24] truncate">{rec.title}</p>
                <p className="font-mono text-xs text-[#526A63]">{rec.id}</p>
                <p className="mt-1 text-xs text-[#3D544E] tabular-nums">
                  {catMap.get(rec.category_id)} • {rec.prep_time_minutes + rec.cook_time_minutes} mnt •{' '}
                  {rec.servings} porsi
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DDD0]/70 pt-3">
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    rec.status === 'PUBLISHED' ? 'bg-[#0F766E] text-white' : 'bg-[#F3EFE6] text-[#526A63]'
                  }`}
                >
                  {rec.status}
                </span>
                <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
                  {rec.difficulty}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingRecipe(rec);
                    setDrawerOpen(true);
                  }}
                  className="min-h-[40px] rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/60 px-3.5 text-xs font-semibold text-[#132A24]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setArchivingRecipe(rec)}
                  className="min-h-[40px] rounded-full border border-red-200 px-3.5 text-xs font-semibold text-[#B91C1C]"
                >
                  Arsipkan
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <RecipeFormDrawer
        open={drawerOpen}
        editingRecipe={editingRecipe}
        categories={categories}
        onClose={() => setDrawerOpen(false)}
        onSaved={(msg) => {
          setDrawerOpen(false);
          onNotify('success', msg);
          onRefresh();
        }}
      />

      <StepUpPinModal
        open={Boolean(archivingRecipe)}
        title="Arsipkan Resep?"
        description={`Resep "${archivingRecipe?.title || ''}" akan diubah statusnya menjadi ARCHIVED dan disembunyikan dari katalog publik.`}
        confirmLabel="Arsipkan Resep"
        targetAction="recipes.delete"
        onCancel={() => setArchivingRecipe(null)}
        onVerified={handleConfirmArchive}
      />
    </div>
  );
}
