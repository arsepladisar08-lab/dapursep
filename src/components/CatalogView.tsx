import {
  AlertCircle,
  ChefHat,
  Clock,
  Filter,
  Flame,
  Heart,
  RefreshCw,
  RotateCcw,
  SearchX,
  Sparkles,
  Users
} from 'lucide-react';
import { CATEGORY_PLACEHOLDER_SLUGS } from '../lib/mediaPlaceholders';
import {
  formatDifficultyLabel,
  type CategoryRecord,
  type DifficultyLevel,
  type RecipeRecord
} from '../types/contract';
import { RecipeImage } from './RecipeImage';

interface CatalogViewProps {
  recipes: RecipeRecord[];
  categories: CategoryRecord[];
  favoriteIds: string[];
  loading: boolean;
  error: string;
  searchQuery: string;
  selectedCategoryId: string;
  selectedDifficulty: DifficultyLevel | '';
  onSelectCategory: (catId: string) => void;
  onSelectDifficulty: (diff: DifficultyLevel | '') => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onToggleFavorite: (recipeId: string) => void;
  onOpenRecipe: (recipe: RecipeRecord) => void;
  onOpenAdmin: () => void;
}

function difficultyBadgeClass(diff: DifficultyLevel): string {
  if (diff === 'SEDANG') return 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]';
  if (diff === 'SULIT') return 'bg-red-50 text-[#B91C1C] border-red-200';
  return 'bg-[#F3EFE6] text-[#132A24] border-[#E4DDD0]';
}

export function CatalogView({
  recipes,
  categories,
  favoriteIds,
  loading,
  error,
  searchQuery,
  selectedCategoryId,
  selectedDifficulty,
  onSelectCategory,
  onSelectDifficulty,
  onResetFilters,
  onRetry,
  onToggleFavorite,
  onOpenRecipe,
  onOpenAdmin
}: CatalogViewProps) {
  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));
  const popularRecipes = recipes.filter((r) => r.is_popular === 'TRUE');
  const heroFeatured = popularRecipes[0] || recipes[0] || null;
  const heroBowl = recipes.find((r) => r.slug === 'soto-ayam-lamongan-koya-gurih') || heroFeatured;

  const filteredRecipes = recipes.filter((r) => {
    if (selectedCategoryId && r.category_id !== selectedCategoryId) return false;
    if (selectedDifficulty && r.difficulty !== selectedDifficulty) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hay = `${r.title} ${r.summary} ${r.ingredients_json}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasActiveFilter = Boolean(searchQuery.trim() || selectedCategoryId || selectedDifficulty);

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-12 space-y-10">
      {/* 1. Editorial Hero Banner (.frame-talenan persis Stitch) */}
      <section className="frame-talenan relative overflow-hidden rounded-[28px] border border-[#E4DDD0] p-5 sm:p-8 lg:p-10">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DDD0] bg-white px-3.5 py-1 text-xs font-semibold text-[#3D544E] shadow-sm">
            <ChefHat className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
            Catatan Dapur Nusantara
          </span>
          <span className="hidden sm:inline-block h-2 w-10 rounded-full bg-white/80" aria-hidden="true" />
        </div>

        <div className="mx-auto mt-5 max-w-2xl text-center">
          <h1 className="text-[1.9rem] sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-[#132A24] leading-[1.15]">
            Masak segar, lebih praktis setiap hari
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#3D544E] leading-relaxed">
            Temukan inspirasi menu harian, cari resep dari bahan di dapur, simpan favorit, dan cetak panduan memasak dengan rapi.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Kartu Menu Pilihan Hari Ini (.frame-chef-note dengan pita dekoratif atas) */}
          {heroFeatured && (
            <div className="order-2 lg:order-1 lg:col-span-4 relative">
              <div
                className="mx-auto -mb-2.5 h-3 w-20 rounded-full bg-[#FEF3C7] border border-[#FDE68A]/80 relative z-10"
                aria-hidden="true"
              />
              <div className="frame-chef-note rounded-2xl border border-[#E4DDD0] p-5 shadow-sm">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Menu Pilihan Hari Ini
                </span>
                <h2 className="mt-3 text-lg font-bold text-[#132A24]">{heroFeatured.title}</h2>
                <p className="mt-1 text-xs font-semibold text-[#526A63] tabular-nums">
                  {heroFeatured.prep_time_minutes + heroFeatured.cook_time_minutes} mnt •{' '}
                  {heroFeatured.servings} porsi • {formatDifficultyLabel(heroFeatured.difficulty)}
                </p>
                <p className="mt-2.5 text-sm text-[#3D544E] line-clamp-3 leading-relaxed">
                  {heroFeatured.summary}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenRecipe(heroFeatured)}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  Lihat Resep
                </button>
              </div>
            </div>
          )}

          {/* Foto Fokus Mangkuk Hidangan Utama */}
          <div className="order-1 lg:order-2 lg:col-span-8">
            <div className="overflow-hidden rounded-[22px] border-[5px] border-white bg-[#F3EFE6] shadow-md aspect-[16/10]">
              {heroBowl && (
                <RecipeImage
                  fileId={heroBowl.file_id}
                  slug={heroBowl.slug}
                  alt={heroBowl.title}
                  width={1200}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Section Resep Populer (Bento Asimetris 1 Kartu Split + 2 Kartu Vertikal) */}
      {!loading && !error && popularRecipes.length > 0 && !hasActiveFilter && (
        <section aria-labelledby="popular-heading">
          <div className="mb-4">
            <h2 id="popular-heading" className="text-2xl font-bold tracking-tight text-[#132A24]">
              Resep Populer
            </h2>
            <p className="text-sm text-[#526A63]">
              Pilihan hidangan favorit yang paling sering dimasak dan disimpan minggu ini.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Kartu Split Lebar (col-span-6) */}
            {(() => {
              const lead = popularRecipes[1] || popularRecipes[0];
              const isFav = favoriteIds.includes(lead.id);
              return (
                <article className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white shadow-sm">
                  <div className="sm:col-span-6 flex flex-col justify-between p-5">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
                        <Flame className="h-3 w-3" aria-hidden="true" />
                        Populer
                      </span>
                      <h3 className="mt-3 text-xl font-extrabold tracking-tight text-[#132A24] leading-snug">
                        {lead.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#3D544E] line-clamp-3 leading-relaxed">
                        {lead.summary}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#526A63] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {lead.prep_time_minutes + lead.cook_time_minutes} mnt
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {lead.servings} porsi
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${difficultyBadgeClass(
                            lead.difficulty
                          )}`}
                        >
                          {formatDifficultyLabel(lead.difficulty)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenRecipe(lead)}
                          className="min-h-[40px] rounded-full border border-[#E4DDD0] bg-white px-4 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                        >
                          Buka Resep
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(lead.id)}
                          aria-label={isFav ? `Hapus ${lead.title} dari favorit` : `Simpan ${lead.title} ke favorit`}
                          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                            isFav
                              ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E]'
                              : 'border-[#E4DDD0] bg-white text-[#526A63] hover:bg-[#F3EFE6]'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-6 aspect-[4/3] sm:aspect-auto bg-[#F3EFE6]">
                    <RecipeImage
                      fileId={lead.file_id}
                      slug={lead.slug}
                      alt={lead.title}
                      width={800}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </article>
              );
            })()}

            {/* 2 Kartu Vertikal Populer (col-span-3 x 2) */}
            {popularRecipes
              .filter((_, idx) => idx !== 1)
              .slice(0, 2)
              .map((rec) => {
                const isFav = favoriteIds.includes(rec.id);
                return (
                  <article
                    key={rec.id}
                    className="lg:col-span-3 flex flex-col overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white shadow-sm group"
                  >
                    <div className="relative aspect-[4/3] bg-[#F3EFE6] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => onOpenRecipe(rec)}
                        className="block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F766E]"
                      >
                        <RecipeImage
                          fileId={rec.file_id}
                          slug={rec.slug}
                          alt={rec.title}
                          width={640}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(rec.id)}
                        aria-label={isFav ? `Hapus ${rec.title} dari favorit` : `Simpan ${rec.title} ke favorit`}
                        className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors ${
                          isFav ? 'text-[#0F766E]' : 'text-[#526A63] hover:text-[#0F766E]'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <button
                        type="button"
                        onClick={() => onOpenRecipe(rec)}
                        className="text-left text-base font-bold text-[#132A24] hover:text-[#0F766E] line-clamp-2"
                      >
                        {rec.title}
                      </button>
                      <div className="mt-3 flex items-center justify-between text-xs text-[#526A63] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {rec.prep_time_minutes + rec.cook_time_minutes} mnt
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${difficultyBadgeClass(
                            rec.difficulty
                          )}`}
                        >
                          {formatDifficultyLabel(rec.difficulty)}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
          </div>
        </section>
      )}

      {/* 3. Section Kategori Masakan (6 Ubin Foto dengan Label Pil Putih) */}
      <section id="kategori-section" aria-labelledby="categories-heading">
        <div className="mb-4">
          <h2 id="categories-heading" className="text-2xl font-bold tracking-tight text-[#132A24]">
            Kategori Masakan
          </h2>
          <p className="text-sm text-[#526A63]">Pilih kategori untuk langsung menyaring daftar resep di bawah.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {categories.map((cat) => {
            const isActive = selectedCategoryId === cat.id;
            const thumbSlug = CATEGORY_PLACEHOLDER_SLUGS[cat.slug] || 'rendang-daging-sapi-minang';
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(isActive ? '' : cat.id)}
                className={`group relative overflow-hidden rounded-2xl border-2 text-left aspect-[4/3] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  isActive ? 'border-[#0F766E] ring-2 ring-[#0F766E]/25' : 'border-transparent'
                }`}
              >
                <RecipeImage
                  fileId=""
                  slug={thumbSlug}
                  alt={cat.name}
                  width={480}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#132A24]/55 via-transparent to-transparent" />
                <span
                  className={`absolute bottom-2.5 left-2.5 right-2.5 truncate rounded-full px-3 py-1 text-center text-xs font-bold shadow-sm ${
                    isActive ? 'bg-[#0F766E] text-white' : 'bg-white/95 text-[#132A24]'
                  }`}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Jelajahi Semua Resep + Unified Filter Toolbar */}
      <section aria-labelledby="catalog-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="catalog-heading" className="text-2xl font-bold tracking-tight text-[#132A24]">
              Jelajahi Semua Resep
            </h2>
            <p className="text-sm text-[#526A63] tabular-nums">
              Menampilkan {filteredRecipes.length} resep
              {searchQuery.trim() ? ` untuk "${searchQuery.trim()}"` : ''}
            </p>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E4DDD0] bg-white px-4 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Filter
            </button>
          )}
        </div>

        {/* Filter Bar Kategori & Kesulitan */}
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#526A63] mr-1">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Kategori:
            </span>
            <button
              type="button"
              onClick={() => onSelectCategory('')}
              className={`shrink-0 min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors ${
                selectedCategoryId === ''
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-[#F3EFE6] text-[#3D544E] hover:bg-[#E4DDD0]/70'
              }`}
            >
              Semua
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCategory(c.id)}
                className={`shrink-0 min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  selectedCategoryId === c.id
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3EFE6] text-[#3D544E] hover:bg-[#E4DDD0]/70'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#E4DDD0]/70 pt-3">
            <span className="text-xs font-bold text-[#526A63] mr-1">Kesulitan:</span>
            {(['', 'MUDAH', 'SEDANG', 'SULIT'] as const).map((level) => (
              <button
                key={level || 'ALL'}
                type="button"
                onClick={() => onSelectDifficulty(level)}
                className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  selectedDifficulty === level
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3EFE6] text-[#3D544E] hover:bg-[#E4DDD0]/70'
                }`}
              >
                {level === '' ? 'Semua' : formatDifficultyLabel(level)}
              </button>
            ))}
          </div>
        </div>

        {/* UI State Machine: LOADING / ERROR / EMPTY / GRID */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F3EFE6]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 rounded bg-[#F3EFE6]" />
                  <div className="h-5 w-3/4 rounded bg-[#F3EFE6]" />
                  <div className="h-4 w-full rounded bg-[#F3EFE6]" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#B91C1C]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-base font-bold text-[#132A24]">Gagal memuat katalog resep</h3>
            <p className="mt-1 text-sm text-[#526A63]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Coba Lagi
            </button>
          </div>
        ) : filteredRecipes.length === 0 ? (
          <div className="rounded-2xl border border-[#E4DDD0] bg-white p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F3EFE6] text-[#0F766E]">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-base font-bold text-[#132A24]">Resep tidak ditemukan</h3>
            <p className="mt-1 text-sm text-[#526A63]">
              Coba kata kunci bahan lain (mis. ayam, tempe, jagung) atau ubah filter kategori.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Pencarian
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRecipes.map((rec) => {
              const isFav = favoriteIds.includes(rec.id);
              const catName = categoryNameById.get(rec.category_id) || 'Umum';
              return (
                <article
                  key={rec.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-[4/3] bg-[#F3EFE6] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(rec)}
                      className="block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F766E]"
                    >
                      <RecipeImage
                        fileId={rec.file_id}
                        slug={rec.slug}
                        alt={rec.title}
                        width={640}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </button>
                    {rec.is_popular === 'TRUE' && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E] shadow-sm">
                        <Flame className="h-3 w-3" aria-hidden="true" />
                        Populer
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(rec.id)}
                      aria-label={isFav ? `Hapus ${rec.title} dari favorit` : `Simpan ${rec.title} ke favorit`}
                      className={`absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                        isFav ? 'text-[#0F766E]' : 'text-[#526A63] hover:text-[#0F766E]'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs font-bold text-[#0F766E]">{catName}</p>
                      <button
                        type="button"
                        onClick={() => onOpenRecipe(rec)}
                        className="mt-1 text-left text-[17px] font-bold text-[#132A24] hover:text-[#0F766E] leading-snug"
                      >
                        {rec.title}
                      </button>
                      <p className="mt-1.5 text-sm text-[#3D544E] line-clamp-2 leading-relaxed">
                        {rec.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E4DDD0]/70 pt-3 text-xs font-medium text-[#526A63] tabular-nums">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {rec.prep_time_minutes + rec.cook_time_minutes} mnt
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {rec.servings} porsi
                        </span>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${difficultyBadgeClass(
                          rec.difficulty
                        )}`}
                      >
                        {formatDifficultyLabel(rec.difficulty)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Footer minimalis sesuai Stitch */}
      <footer className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-[#E4DDD0] pt-6 text-xs text-[#526A63]">
        <div className="flex items-center gap-2">
          <ChefHat className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          <span>DapurResep — Katalog Resep Masakan Favorit Nusantara</span>
        </div>
        <button
          type="button"
          onClick={onOpenAdmin}
          className="font-semibold text-[#3D544E] hover:text-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded"
        >
          Masuk Panel Admin
        </button>
      </footer>
    </main>
  );
}
