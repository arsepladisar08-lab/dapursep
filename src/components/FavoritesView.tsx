import { useState } from 'react';
import { Clock, Heart, HeartOff, Printer, Search, Users } from 'lucide-react';
import {
  formatDifficultyLabel,
  type CategoryRecord,
  type RecipeRecord
} from '../types/contract';
import { BrandLogo } from './BrandLogo';
import {
  CountUpNumber,
  LetterWaveText,
  MarkerHighlight,
  MaskedSlideUpText,
  StaggerReveal
} from './MotionEffects';
import { RecipeImage } from './RecipeImage';

interface FavoritesViewProps {
  recipes: RecipeRecord[];
  categories: CategoryRecord[];
  favoriteIds: string[];
  onToggleFavorite: (recipeId: string) => void;
  onOpenRecipe: (recipe: RecipeRecord, autoPrint?: boolean) => void;
  onBackToCatalog: () => void;
}

export function FavoritesView({
  recipes,
  categories,
  favoriteIds,
  onToggleFavorite,
  onOpenRecipe,
  onBackToCatalog
}: FavoritesViewProps) {
  const [localQuery, setLocalQuery] = useState('');
  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  const savedRecipes = recipes.filter((r) => favoriteIds.includes(r.id));
  const filtered = savedRecipes.filter((r) => {
    if (!localQuery.trim()) return true;
    const q = localQuery.trim().toLowerCase();
    return `${r.title} ${r.summary} ${r.ingredients_json}`.toLowerCase().includes(q);
  });

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-12 space-y-8">
      {/* Header Banner (.frame-talenan persis Stitch) */}
      <section className="frame-talenan rounded-[28px] border border-[#E4DDD0] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] tabular-nums">
            <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <CountUpNumber value={savedRecipes.length} /> <LetterWaveText text="Resep Tersimpan" />
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#132A24]">
            <MaskedSlideUpText>
              Resep <MarkerHighlight tone="amber">Favorit Saya</MarkerHighlight>
            </MaskedSlideUpText>
          </h1>
          <p className="mt-1 text-sm text-[#3D544E]">
            Tersimpan otomatis di perangkat ini tanpa perlu login.
          </p>
        </div>

        <div className="w-full lg:max-w-sm">
          <label htmlFor="favorites-search" className="sr-only">
            Cari di resep favorit
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526A63]"
              aria-hidden="true"
            />
            <input
              id="favorites-search"
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Cari di resep favorit (mis. soto, ayam)..."
              className="w-full min-h-[44px] rounded-full border border-[#E4DDD0] bg-white pl-10 pr-4 py-2 text-base sm:text-sm text-[#132A24] placeholder:text-[#526A63] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
            />
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="rounded-2xl border border-[#E4DDD0] bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3EFE6] text-[#0F766E]">
            <Heart className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#132A24]">
            {savedRecipes.length === 0
              ? 'Belum ada resep favorit'
              : 'Tidak ada resep favorit yang cocok'}
          </h2>
          <p className="mt-1 text-sm text-[#526A63] max-w-md mx-auto">
            {savedRecipes.length === 0
              ? 'Tekan ikon hati pada resep yang kamu sukai di katalog untuk menyimpannya di sini.'
              : 'Coba kata kunci lain atau hapus pencarian di atas.'}
          </p>
          <button
            type="button"
            onClick={savedRecipes.length === 0 ? onBackToCatalog : () => setLocalQuery('')}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0F766E] px-6 text-sm font-semibold text-white hover:bg-[#115E59]"
          >
            {savedRecipes.length === 0 ? 'Jelajahi Resep' : 'Reset Pencarian'}
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((rec, idx) => (
            <StaggerReveal key={rec.id} index={idx % 6} staggerMs={60} className="flex">
              <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white shadow-sm">
              <div className="relative aspect-[4/3] bg-[#F3EFE6]">
                <RecipeImage
                  fileId={rec.file_id}
                  slug={rec.slug}
                  alt={rec.title}
                  width={640}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#132A24] shadow-sm">
                  {catMap.get(rec.category_id) || 'Umum'}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="text-[17px] font-bold text-[#132A24]">{rec.title}</h2>
                  <p className="mt-1.5 text-sm text-[#3D544E] line-clamp-2">{rec.summary}</p>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-medium text-[#526A63] tabular-nums">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                        {rec.prep_time_minutes + rec.cook_time_minutes} mnt
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                        {rec.servings} porsi
                      </span>
                    </div>
                    <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
                      {formatDifficultyLabel(rec.difficulty)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(rec, false)}
                      className="flex-1 min-h-[44px] rounded-full bg-[#0F766E] px-4 text-sm font-semibold text-white hover:bg-[#115E59]"
                    >
                      Lihat Resep
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(rec, true)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E4DDD0] bg-[#F3EFE6] px-3.5 text-xs font-semibold text-[#132A24] hover:bg-[#E4DDD0]/70"
                    >
                      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      Cetak
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(rec.id)}
                      aria-label={`Hapus ${rec.title} dari favorit`}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E4DDD0] bg-white text-[#B91C1C] hover:bg-red-50"
                    >
                      <HeartOff className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
              </article>
            </StaggerReveal>
          ))}
        </section>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4DDD0] pt-6 text-xs text-[#526A63]">
        <div className="flex flex-wrap items-center gap-3">
          <BrandLogo size="sm" />
          <span aria-hidden="true" className="text-[#CFC4B2]">·</span>
          <span>Katalog Resep Masakan Favorit Nusantara</span>
        </div>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="font-semibold text-[#3D544E] hover:text-[#0F766E]"
        >
          Kembali ke Beranda
        </button>
      </footer>
    </main>
  );
}
