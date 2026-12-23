import {
  AlertCircle,
  ArrowRight,
  Clock,
  Filter,
  Heart,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Search,
  SearchX,
  Users,
  Wand2,
  X
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CATEGORY_PLACEHOLDER_SLUGS } from '../lib/mediaPlaceholders';
import {
  formatDifficultyLabel,
  type CategoryRecord,
  type DifficultyLevel,
  type RecipeRecord
} from '../types/contract';
import { BrandLogo } from './BrandLogo';
import {
  CategoryCulinaryIcon,
  CookingPaceIllustration,
  SpiceLeafMark
} from './CulinaryIcons';
import {
  CountUpNumber,
  LetterWaveText,
  MarkerHighlight,
  MaskedSlideUpText,
  RiseSquiggle,
  StaggerReveal,
  TypewriterText
} from './MotionEffects';
import type { StudioTab } from './PublicRecipeStudioModal';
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
  onSearchChange: (q: string) => void;
  onSelectCategory: (catId: string) => void;
  onSelectDifficulty: (diff: DifficultyLevel | '') => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onToggleFavorite: (recipeId: string) => void;
  onOpenRecipe: (recipe: RecipeRecord) => void;
  onOpenStudio: (tab: StudioTab) => void;
  onOpenAdmin: () => void;
}

type PaceFilter = '' | 'quick' | 'popular' | 'slow';

const POPULAR_INGREDIENT_CHIPS = ['Ayam', 'Daging Sapi', 'Tempe', 'Jagung', 'Santan', 'Sambal'];

function totalTimeMinutes(recipe: RecipeRecord): number {
  return recipe.prep_time_minutes + recipe.cook_time_minutes;
}

function matchesPaceFilter(recipe: RecipeRecord, pace: PaceFilter): boolean {
  if (!pace) return true;
  if (pace === 'quick') return totalTimeMinutes(recipe) <= 30;
  if (pace === 'popular') return recipe.is_popular === 'TRUE';
  return totalTimeMinutes(recipe) > 30;
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

interface RecipeCardProps {
  recipe: RecipeRecord;
  categoryName: string;
  isFavorite: boolean;
  onToggleFavorite: (recipeId: string) => void;
  onOpenRecipe: (recipe: RecipeRecord) => void;
}

function RecipeCard({
  recipe,
  categoryName,
  isFavorite,
  onToggleFavorite,
  onOpenRecipe
}: RecipeCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFC4B2] hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F3EFE6]">
        <button
          type="button"
          onClick={() => onOpenRecipe(recipe)}
          aria-label={`Buka resep ${recipe.title}`}
          className="block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F766E]"
        >
          <RecipeImage
            fileId={recipe.file_id}
            slug={recipe.slug}
            alt={recipe.title}
            width={640}
            height={480}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(recipe.id)}
          aria-label={isFavorite ? `Hapus ${recipe.title} dari favorit` : `Simpan ${recipe.title} ke favorit`}
          className={`tactile-btn absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
            isFavorite ? 'text-[#0F766E]' : 'text-[#526A63] hover:text-[#0F766E]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
            <span>{categoryName}</span>
            {recipe.is_popular === 'TRUE' && (
              <>
                <span aria-hidden="true" className="text-[#CFC4B2]">·</span>
                <span className="text-[#92400E]">Pilihan Favorit</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpenRecipe(recipe)}
            className="mt-1.5 font-display text-[19px] font-semibold leading-snug text-left text-[#132A24] transition-colors hover:text-[#0F766E] focus-visible:outline-none focus-visible:underline"
          >
            {recipe.title}
          </button>
          <p className="mt-2 text-sm leading-relaxed text-[#3D544E] line-clamp-2">
            {recipe.summary}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#E4DDD0]/70 pt-3 text-xs font-medium text-[#526A63] tabular-nums">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              {totalTimeMinutes(recipe)} mnt
            </span>
            <span aria-hidden="true" className="text-[#CFC4B2]">·</span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              {recipe.servings} porsi
            </span>
          </div>
          <span className="font-semibold text-[#132A24]">
            {formatDifficultyLabel(recipe.difficulty)}
          </span>
        </div>
      </div>
    </article>
  );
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
  onSearchChange,
  onSelectCategory,
  onSelectDifficulty,
  onResetFilters,
  onRetry,
  onToggleFavorite,
  onOpenRecipe,
  onOpenStudio,
  onOpenAdmin
}: CatalogViewProps) {
  const [paceFilter, setPaceFilter] = useState<PaceFilter>('');
  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const recipeCountByCategory = new Map<string, number>();
  const firstRecipeByCategory = new Map<string, RecipeRecord>();
  for (const r of recipes) {
    recipeCountByCategory.set(r.category_id, (recipeCountByCategory.get(r.category_id) || 0) + 1);
    if (!firstRecipeByCategory.has(r.category_id)) {
      firstRecipeByCategory.set(r.category_id, r);
    }
  }

  const popularRecipes = recipes.filter((r) => r.is_popular === 'TRUE');
  const heroPrimary = popularRecipes[0] || recipes[0] || null;
  const heroSecondary = popularRecipes.slice(1, 3);
  const featuredLead = popularRecipes[2] || popularRecipes[0] || recipes[0] || null;
  const featuredSide = popularRecipes.filter((r) => r.id !== featuredLead?.id).slice(0, 2);

  const latestRecipes = [...recipes]
    .sort((a, b) => {
      const timeA = Date.parse(b.updated_at || b.created_at || '') || 0;
      const timeB = Date.parse(a.updated_at || a.created_at || '') || 0;
      return timeA - timeB;
    })
    .slice(0, 3);

  const quickCount = recipes.filter((r) => matchesPaceFilter(r, 'quick')).length;
  const popularCount = popularRecipes.length;
  const slowCount = recipes.filter((r) => matchesPaceFilter(r, 'slow')).length;

  const filteredRecipes = recipes.filter((r) => {
    if (selectedCategoryId && r.category_id !== selectedCategoryId) return false;
    if (selectedDifficulty && r.difficulty !== selectedDifficulty) return false;
    if (!matchesPaceFilter(r, paceFilter)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hay = `${r.title} ${r.summary} ${r.ingredients_json}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasActiveFilter = Boolean(
    searchQuery.trim() || selectedCategoryId || selectedDifficulty || paceFilter
  );

  const handleResetAll = () => {
    setPaceFilter('');
    onResetFilters();
  };

  const handleHeroSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    scrollToSection('jelajahi-section');
  };

  const handleChipClick = (chip: string) => {
    const next = searchQuery.trim().toLowerCase() === chip.toLowerCase() ? '' : chip;
    onSearchChange(next);
    if (next) {
      window.setTimeout(() => scrollToSection('jelajahi-section'), 60);
    }
  };

  const handleCategoryCardClick = (catId: string) => {
    const next = selectedCategoryId === catId ? '' : catId;
    onSelectCategory(next);
    if (next) {
      window.setTimeout(() => scrollToSection('jelajahi-section'), 60);
    }
  };

  const handlePaceClick = (pace: PaceFilter) => {
    const next = paceFilter === pace ? '' : pace;
    setPaceFilter(next);
    if (next) {
      window.setTimeout(() => scrollToSection('jelajahi-section'), 60);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-9 pb-24 lg:pb-14 space-y-12 sm:space-y-16">
      {/* 1. Asymmetric Editorial Hero (Search-First + Curated Culinary Showcase) */}
      <section className="frame-talenan overflow-hidden rounded-3xl border border-[#E4DDD0] p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Typography, Search, Ingredient Quick Filters */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0F766E]">
              <SpiceLeafMark className="h-4 w-4 shrink-0" />
              <LetterWaveText text="Katalog Masakan Nusantara" />
              {!loading && recipes.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-[#CFC4B2]">·</span>
                  <span className="text-[#526A63] tabular-nums">
                    <CountUpNumber value={recipes.length} /> resep ·{' '}
                    <CountUpNumber value={categories.length} /> kategori
                  </span>
                </>
              )}
            </p>

            <h1 className="mt-3 font-display text-[2.15rem] sm:text-5xl font-semibold tracking-tight text-[#132A24] leading-[1.12]">
              <MaskedSlideUpText>Mau masak apa</MaskedSlideUpText>{' '}
              <MaskedSlideUpText delayMs={110}>
                <MarkerHighlight tone="amber">hari ini?</MarkerHighlight>
              </MaskedSlideUpText>
            </h1>

            <p className="mt-3.5 max-w-xl text-[15px] sm:text-base text-[#3D544E] leading-relaxed">
              Temukan resep rumahan autentik dari bahan yang tersedia di dapur, sesuaikan porsi otomatis, dan ikuti panduan langkah demi langkah tanpa ribet.
            </p>

            <p className="mt-2.5 text-xs sm:text-sm font-semibold text-[#0F766E] min-h-[22px]">
              <TypewriterText
                phrases={[
                  'Pindai catatan tulisan tangan jadi resep rapi',
                  'Atur takaran porsi otomatis untuk keluarga',
                  'Buat aset visual kuliner dalam sekali klik'
                ]}
              />
            </p>

            <form onSubmit={handleHeroSearchSubmit} className="mt-6 max-w-xl">
              <label htmlFor="hero-search-input" className="sr-only">
                Cari nama resep atau bahan masakan
              </label>
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-4 h-5 w-5 text-[#526A63]"
                  aria-hidden="true"
                />
                <input
                  id="hero-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Cari ayam bakar, rendang, soto, atau bahan di kulkas..."
                  className="w-full min-h-[52px] rounded-xl border border-[#D8CFC0] bg-white pl-12 pr-32 py-3 text-base text-[#132A24] placeholder:text-[#526A63] transition-colors focus:border-[#0F766E] focus:outline-none focus:ring-4 focus:ring-[#0F766E]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Hapus kata kunci pencarian"
                    className="tactile-btn absolute right-[6.75rem] flex h-8 w-8 items-center justify-center rounded-lg text-[#526A63] hover:bg-[#F3EFE6]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="submit"
                  className="tactile-btn absolute right-1.5 min-h-[40px] rounded-lg bg-[#0F766E] px-4 text-sm font-semibold text-white whitespace-nowrap hover:bg-[#115E59] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  Cari Resep
                </button>
              </div>
            </form>

            {/* Quick Ingredient Filters */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#526A63] mr-0.5">Bahan cepat:</span>
              {POPULAR_INGREDIENT_CHIPS.map((chip) => {
                const active = searchQuery.trim().toLowerCase() === chip.toLowerCase();
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleChipClick(chip)}
                    className={`tactile-btn min-h-[34px] rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                      active
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-[#E4DDD0] bg-white text-[#3D544E] hover:border-[#0F766E]/50 hover:text-[#132A24]'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Curated Culinary Photo Frame (LCP Priority Image) */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {heroPrimary ? (
              <div className="group relative flex-1 overflow-hidden rounded-2xl border border-[#DFD6C5] bg-[#132A24] min-h-[240px]">
                <RecipeImage
                  fileId={heroPrimary.file_id}
                  slug={heroPrimary.slug}
                  alt={heroPrimary.title}
                  width={960}
                  height={640}
                  priority={true}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0D1F1A]/90 via-[#0D1F1A]/25 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#FDE68A]">
                      Menu Pilihan Hari Ini · {totalTimeMinutes(heroPrimary)} mnt
                    </p>
                    <p className="mt-0.5 font-display text-xl font-semibold text-white leading-snug truncate">
                      {heroPrimary.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(heroPrimary)}
                    className="tactile-btn shrink-0 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold text-[#132A24] whitespace-nowrap hover:bg-[#FEF3C7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Buka Resep
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="min-h-[240px] flex-1 rounded-2xl warm-shimmer" aria-hidden="true" />
            )}

            {/* Two compact dish previews underneath */}
            {heroSecondary.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {heroSecondary.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenRecipe(item)}
                    className="tactile-btn group flex items-center gap-3 rounded-xl border border-[#E4DDD0] bg-white p-2 text-left transition-colors hover:border-[#0F766E]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                  >
                    <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F3EFE6]">
                      <RecipeImage
                        fileId={item.file_id}
                        slug={item.slug}
                        alt={item.title}
                        width={240}
                        height={180}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#132A24] line-clamp-2 leading-snug group-hover:text-[#0F766E]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#526A63] tabular-nums">
                        {totalTimeMinutes(item)} mnt · {item.servings} porsi
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 1B. Studio Kontribusi Publik & AI DapurResep */}
      <section aria-labelledby="studio-strip-heading">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StaggerReveal index={0}>
            <button
              type="button"
              onClick={() => onOpenStudio('compose')}
              className="tactile-btn group flex h-full w-full items-start gap-4 rounded-2xl border border-[#E4DDD0] bg-white p-5 text-left transition-all hover:border-[#0F766E]/55 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F766E]/10 text-[#0F766E] group-hover:bg-[#0F766E] group-hover:text-white transition-colors">
                <PlusCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  id="studio-strip-heading"
                  className="block font-display text-[17px] font-semibold text-[#132A24] group-hover:text-[#0F766E]"
                >
                  Kirim Resep Publik
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-[#526A63]">
                  Bagikan resep rumahan andalan langsung ke katalog tanpa perlu login admin.
                </span>
              </span>
            </button>
          </StaggerReveal>

          <StaggerReveal index={1}>
            <button
              type="button"
              onClick={() => onOpenStudio('scan')}
              className="tactile-btn group flex h-full w-full items-start gap-4 rounded-2xl border border-[#E4DDD0] bg-white p-5 text-left transition-all hover:border-[#0F766E]/55 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E] group-hover:bg-[#92400E] group-hover:text-white transition-colors">
                <ScanLine className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[17px] font-semibold text-[#132A24] group-hover:text-[#0F766E]">
                  Smart AI Scan Resep
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-[#526A63]">
                  Salin resep otomatis dari foto tulisan tangan, buku masakan, atau screenshot.
                </span>
              </span>
            </button>
          </StaggerReveal>

          <StaggerReveal index={2}>
            <button
              type="button"
              onClick={() => onOpenStudio('visual')}
              className="tactile-btn group flex h-full w-full items-start gap-4 rounded-2xl border border-[#E4DDD0] bg-white p-5 text-left transition-all hover:border-[#0F766E]/55 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E] group-hover:bg-[#132A24] group-hover:text-white transition-colors">
                <Wand2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[17px] font-semibold text-[#132A24] group-hover:text-[#0F766E]">
                  Studio Visual Kuliner
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-[#526A63]">
                  Buat aset visual sajian kuliner (Gemini API free tier) untuk foto kartu resep.
                </span>
              </span>
            </button>
          </StaggerReveal>
        </div>
      </section>

      {/* 2. Kategori Masakan (6-Column Visual Gallery with Custom Culinary Icons) */}
      <section id="kategori-section" aria-labelledby="categories-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="categories-heading"
              className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#132A24]"
            >
              <RiseSquiggle strokeColor="#0F766E">Kategori Masakan</RiseSquiggle>
            </h2>
            <p className="mt-1 text-sm text-[#526A63]">
              Jelajahi koleksi Nusantara berdasarkan jenis sajian dan waktu makan.
            </p>
          </div>
          {selectedCategoryId && (
            <button
              type="button"
              onClick={() => onSelectCategory('')}
              className="text-xs font-bold text-[#0F766E] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded"
            >
              Tampilkan semua kategori
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {categories.map((cat, idx) => {
            const isActive = selectedCategoryId === cat.id;
            const count = recipeCountByCategory.get(cat.id) || 0;
            const sample = firstRecipeByCategory.get(cat.id);
            const thumbSlug =
              sample?.slug || CATEGORY_PLACEHOLDER_SLUGS[cat.slug] || 'rendang-daging-sapi-minang';
            return (
              <StaggerReveal key={cat.id} index={idx} staggerMs={55}>
                <button
                  type="button"
                  onClick={() => handleCategoryCardClick(cat.id)}
                  aria-pressed={isActive}
                  className={`tactile-btn group relative w-full overflow-hidden rounded-2xl border-2 text-left aspect-[4/5] sm:aspect-[4/4] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    isActive
                      ? 'border-[#0F766E] ring-4 ring-[#0F766E]/20 shadow-md'
                      : 'border-transparent hover:border-[#0F766E]/45 shadow-sm'
                  }`}
                >
                  <RecipeImage
                    fileId={sample?.file_id || ''}
                    slug={thumbSlug}
                    alt={cat.name}
                    width={480}
                    height={480}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div
                    className={`absolute inset-0 transition-opacity ${
                      isActive
                        ? 'bg-gradient-to-t from-[#0B4F49]/95 via-[#0F766E]/45 to-[#0B1B17]/15'
                        : 'bg-gradient-to-t from-[#0D1F1A]/90 via-[#0D1F1A]/25 to-transparent'
                    }`}
                  />
                  <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/92 text-[#0F766E] shadow-sm">
                    <CategoryCulinaryIcon slug={cat.slug} className="h-5 w-5" />
                  </span>
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="font-display text-[15px] font-semibold text-white leading-snug">
                      {cat.name}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-white/85 tabular-nums">
                      <CountUpNumber value={count} /> resep
                    </p>
                  </div>
                </button>
              </StaggerReveal>
            );
          })}
        </div>
      </section>

      {/* 3. Visual Interactive Strip: Masak Sesuai Ritme Hari Ini */}
      {!loading && !error && recipes.length > 0 && (
        <section aria-labelledby="pace-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="pace-heading"
                className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#132A24]"
              >
                Masak Sesuai <MarkerHighlight tone="emerald">Ritme Hari Ini</MarkerHighlight>
              </h2>
              <p className="mt-0.5 text-sm text-[#526A63]">
                Pilih durasi atau gaya masak untuk langsung menyaring katalog.
              </p>
            </div>
            {paceFilter && (
              <button
                type="button"
                onClick={() => setPaceFilter('')}
                className="text-xs font-bold text-[#0F766E] hover:underline"
              >
                Hapus filter ritme
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                {
                  id: 'quick' as const,
                  title: 'Cepat di Bawah 30 Menit',
                  desc: 'Praktis untuk sarapan pagi atau makan malam di hari kerja.',
                  count: quickCount
                },
                {
                  id: 'popular' as const,
                  title: 'Andalan Meja Keluarga',
                  desc: 'Hidangan favorit yang paling sering dicari dan disimpan.',
                  count: popularCount
                },
                {
                  id: 'slow' as const,
                  title: 'Masak Santai Kaya Rempah',
                  desc: 'Olahan berkuah dan ungkep perlahan untuk akhir pekan.',
                  count: slowCount
                }
              ] as const
            ).map((card, idx) => {
              const active = paceFilter === card.id;
              return (
                <StaggerReveal key={card.id} index={idx}>
                  <button
                    type="button"
                    onClick={() => handlePaceClick(card.id)}
                    aria-pressed={active}
                    className={`tactile-btn group flex h-full w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                      active
                        ? 'border-[#0F766E] bg-[#0F766E]/6 shadow-sm'
                        : 'border-[#E4DDD0] bg-white hover:border-[#0F766E]/45 hover:shadow-sm'
                    }`}
                  >
                    <CookingPaceIllustration variant={card.id} className="h-11 w-11 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-[17px] font-semibold text-[#132A24] group-hover:text-[#0F766E]">
                          {card.title}
                        </h3>
                        <span className="shrink-0 text-xs font-bold text-[#0F766E] tabular-nums">
                          <CountUpNumber value={card.count} /> resep
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#526A63]">{card.desc}</p>
                    </div>
                  </button>
                </StaggerReveal>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Asymmetric Editorial Showcase: Paling Banyak Dimasak (1 Featured + 2 Horizontal) */}
      {!loading && !error && featuredLead && !hasActiveFilter && (
        <section aria-labelledby="popular-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="popular-heading"
                className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#132A24]"
              >
                <RiseSquiggle strokeColor="#D97706">Paling Banyak Dimasak</RiseSquiggle>
              </h2>
              <p className="mt-1 text-sm text-[#526A63]">
                Hidangan andalan dengan takaran bumbu teruji untuk dapur rumahan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('jelajahi-section')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F766E] hover:text-[#115E59]"
            >
              Lihat katalog lengkap
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Large Dark-Forest Editorial Lead Card */}
            <StaggerReveal index={0} className="lg:col-span-7 flex">
              <article className="group relative flex w-full flex-col justify-end overflow-hidden rounded-3xl border border-[#1E3F37] bg-[#132A24] min-h-[340px] sm:min-h-[390px]">
              <RecipeImage
                fileId={featuredLead.file_id}
                slug={featuredLead.slug}
                alt={featuredLead.title}
                width={1100}
                height={740}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0B1B17]/95 via-[#0B1B17]/50 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 p-6 sm:p-8 flex flex-col justify-end">
                <p className="text-xs font-semibold text-[#FDE68A]">
                  {categoryNameById.get(featuredLead.category_id) || 'Masakan Nusantara'} ·{' '}
                  {totalTimeMinutes(featuredLead)} mnt · {featuredLead.servings} porsi ·{' '}
                  {formatDifficultyLabel(featuredLead.difficulty)}
                </p>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
                  {featuredLead.title}
                </h3>
                <p className="mt-2 max-w-xl text-sm sm:text-[15px] text-white/88 leading-relaxed line-clamp-2">
                  {featuredLead.summary}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(featuredLead)}
                    className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Buka Panduan Masak
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(featuredLead.id)}
                    aria-label={
                      favoriteIds.includes(featuredLead.id)
                        ? `Hapus ${featuredLead.title} dari favorit`
                        : `Simpan ${featuredLead.title} ke favorit`
                    }
                    className={`tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      favoriteIds.includes(featuredLead.id)
                        ? 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]'
                        : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${favoriteIds.includes(featuredLead.id) ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{favoriteIds.includes(featuredLead.id) ? 'Tersimpan' : 'Simpan'}</span>
                  </button>
                </div>
              </div>
              </article>
            </StaggerReveal>

            {/* Stacked 2 Horizontal Companion Cards */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {featuredSide.map((rec, sideIdx) => {
                const isFav = favoriteIds.includes(rec.id);
                return (
                  <StaggerReveal key={`side-${rec.id}`} index={sideIdx + 1} className="flex flex-1">
                    <article className="group flex flex-1 flex-col sm:flex-row overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white transition-all duration-200 hover:border-[#CFC4B2] hover:shadow-md">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(rec)}
                      aria-label={`Buka resep ${rec.title}`}
                      className="relative sm:w-44 shrink-0 aspect-[16/10] sm:aspect-auto overflow-hidden bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F766E]"
                    >
                      <RecipeImage
                        fileId={rec.file_id}
                        slug={rec.slug}
                        alt={rec.title}
                        width={480}
                        height={360}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-[#0F766E]">
                            {categoryNameById.get(rec.category_id) || 'Masakan Nusantara'}
                          </p>
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(rec.id)}
                            aria-label={isFav ? `Hapus ${rec.title} dari favorit` : `Simpan ${rec.title} ke favorit`}
                            className={`tactile-btn -mt-1 -mr-1 flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                              isFav ? 'text-[#0F766E]' : 'text-[#526A63] hover:bg-[#F3EFE6]'
                            }`}
                          >
                            <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenRecipe(rec)}
                          className="mt-1 font-display text-lg font-semibold text-left text-[#132A24] leading-snug hover:text-[#0F766E]"
                        >
                          {rec.title}
                        </button>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#3D544E] line-clamp-2">
                          {rec.summary}
                        </p>
                      </div>
                      <p className="mt-3 text-xs font-medium text-[#526A63] tabular-nums">
                        {totalTimeMinutes(rec)} mnt · {rec.servings} porsi ·{' '}
                        <span className="font-semibold text-[#132A24]">
                          {formatDifficultyLabel(rec.difficulty)}
                        </span>
                      </p>
                    </div>
                    </article>
                  </StaggerReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. Editorial Index Strip: Resep Terbaru (Distinct Visual Rhythm) */}
      {!loading && !error && latestRecipes.length > 0 && !hasActiveFilter && (
        <section
          aria-labelledby="latest-heading"
          className="rounded-3xl border border-[#E4DDD0] bg-white p-6 sm:p-8"
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-[#E4DDD0] pb-4">
            <div>
              <h2
                id="latest-heading"
                className="font-display text-2xl font-semibold tracking-tight text-[#132A24]"
              >
                <LetterWaveText text="Catatan Terbaru di Katalog" />
              </h2>
              <p className="mt-0.5 text-sm text-[#526A63]">
                Tiga resep terbaru yang siap dicoba di dapur minggu ini.
              </p>
            </div>
          </div>

          <ol className="divide-y divide-[#E4DDD0]/75">
            {latestRecipes.map((rec, idx) => (
              <li key={`latest-${rec.id}`} className="py-4 first:pt-0 last:pb-0">
                <StaggerReveal
                  index={idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    className="font-display text-2xl font-semibold text-[#0F766E]/45 tabular-nums w-8 shrink-0"
                    aria-hidden="true"
                  >
                    0{idx + 1}
                  </span>
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F3EFE6]">
                    <RecipeImage
                      fileId={rec.file_id}
                      slug={rec.slug}
                      alt={rec.title}
                      width={240}
                      height={160}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(rec)}
                      className="font-display text-lg font-semibold text-left text-[#132A24] hover:text-[#0F766E] truncate block max-w-full"
                    >
                      {rec.title}
                    </button>
                    <p className="mt-0.5 text-xs text-[#526A63] tabular-nums">
                      {categoryNameById.get(rec.category_id) || 'Umum'} · {totalTimeMinutes(rec)} mnt ·{' '}
                      {formatDifficultyLabel(rec.difficulty)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenRecipe(rec)}
                  className="tactile-btn self-start sm:self-center shrink-0 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-4 text-xs font-bold text-[#132A24] hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  Baca Resep
                </button>
                </StaggerReveal>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* 6. Jelajahi Semua Resep + Filter Toolbar */}
      <section id="jelajahi-section" aria-labelledby="catalog-heading" className="space-y-5 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="catalog-heading"
              className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#132A24]"
            >
              <MaskedSlideUpText>Jelajahi Semua Resep</MaskedSlideUpText>
            </h2>
            <p className="mt-0.5 text-sm text-[#526A63] tabular-nums">
              Menampilkan <CountUpNumber value={filteredRecipes.length} /> resep
              {searchQuery.trim() ? ` untuk "${searchQuery.trim()}"` : ''}
            </p>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetAll}
              className="tactile-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E4DDD0] bg-white px-4 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Filter
            </button>
          )}
        </div>

        {/* Filter Bar Kategori & Kesulitan */}
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-4 space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#526A63] mr-1.5">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Kategori:
            </span>
            <button
              type="button"
              onClick={() => onSelectCategory('')}
              className={`tactile-btn shrink-0 min-h-[36px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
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
                className={`tactile-btn shrink-0 min-h-[36px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategoryId === c.id
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3EFE6] text-[#3D544E] hover:bg-[#E4DDD0]/70'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E4DDD0]/70 pt-3">
            <span className="text-xs font-bold text-[#526A63] mr-1.5">Kesulitan:</span>
            {(['', 'MUDAH', 'SEDANG', 'SULIT'] as const).map((level) => (
              <button
                key={level || 'ALL'}
                type="button"
                onClick={() => onSelectDifficulty(level)}
                className={`tactile-btn min-h-[36px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedDifficulty === level
                    ? 'bg-[#132A24] text-white'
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white"
              >
                <div className="aspect-[4/3] warm-shimmer" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 rounded warm-shimmer" />
                  <div className="h-5 w-3/4 rounded warm-shimmer" />
                  <div className="h-4 w-full rounded warm-shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-[#B91C1C]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-base font-bold text-[#132A24]">Gagal memuat katalog resep</h3>
            <p className="mt-1 text-sm text-[#526A63]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="tactile-btn mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Coba Lagi
            </button>
          </div>
        ) : filteredRecipes.length === 0 ? (
          <div className="rounded-2xl border border-[#E4DDD0] bg-white p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3EFE6] text-[#0F766E]">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-base font-bold text-[#132A24]">Resep tidak ditemukan</h3>
            <p className="mt-1 text-sm text-[#526A63]">
              Coba kata kunci bahan lain (mis. ayam, tempe, jagung) atau ubah filter kategori.
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="tactile-btn mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Pencarian
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map((rec, idx) => (
              <StaggerReveal key={rec.id} index={idx % 6} staggerMs={60} className="flex">
                <RecipeCard
                  recipe={rec}
                  categoryName={categoryNameById.get(rec.category_id) || 'Umum'}
                  isFavorite={favoriteIds.includes(rec.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpenRecipe={onOpenRecipe}
                />
              </StaggerReveal>
            ))}
          </div>
        )}
      </section>

      {/* Editorial Footer */}
      <footer className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-[#E4DDD0] pt-7 text-xs text-[#526A63]">
        <div className="flex flex-wrap items-center gap-3">
          <BrandLogo size="sm" />
          <span aria-hidden="true" className="text-[#CFC4B2]">·</span>
          <span>Katalog Resep Masakan Favorit Nusantara</span>
        </div>
        <button
          type="button"
          onClick={onOpenAdmin}
          className="font-semibold text-[#3D544E] hover:text-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded px-1 py-0.5"
        >
          Masuk Panel Admin
        </button>
      </footer>
    </main>
  );
}
