import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChefHat,
  Clock,
  Flame,
  Heart,
  ListChecks,
  Printer,
  Sparkles,
  Timer,
  Users,
  Utensils
} from 'lucide-react';
import {
  formatDifficultyLabel,
  parseJsonStringList,
  type RecipeRecord
} from '../types/contract';
import { RecipeImage } from './RecipeImage';

interface RecipeDetailViewProps {
  recipe: RecipeRecord;
  categoryName: string;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: (recipeId: string) => void;
}

export function RecipeDetailView({
  recipe,
  categoryName,
  isFavorite,
  onBack,
  onToggleFavorite
}: RecipeDetailViewProps) {
  const ingredients = parseJsonStringList(recipe.ingredients_json);
  const steps = parseJsonStringList(recipe.steps_json);
  const [checkedIndices, setCheckedIndices] = useState<number[]>([]);

  const toggleIngredient = (idx: number) => {
    setCheckedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
      {/* Top Action Bar (disembunyikan saat print) */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E4DDD0] bg-white px-4 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Katalog
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleFavorite(recipe.id)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
              isFavorite
                ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E]'
                : 'border-[#E4DDD0] bg-white text-[#132A24] hover:bg-[#F3EFE6]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
            {isFavorite ? 'Tersimpan di Favorit' : 'Simpan Favorit'}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Cetak Resep
          </button>
        </div>
      </div>

      {/* Tampilan Layar Interaktif (no-print untuk elemen interaktif, print-sheet untuk cetak A4 bersih) */}
      <div className="no-print space-y-8">
        {/* Split Header Persis Stitch */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DDD0] bg-[#F3EFE6] px-3 py-1 text-xs font-bold text-[#132A24]">
                <Utensils className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                {categoryName}
              </span>
              {recipe.is_popular === 'TRUE' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-bold text-[#92400E]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Populer
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#132A24] leading-[1.15]">
              {recipe.title}
            </h1>

            <p className="text-[15px] text-[#3D544E] leading-relaxed">{recipe.summary}</p>

            {/* 4-Card Metadata Strip (.tabular-nums) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-2xl border border-[#E4DDD0] bg-white p-3.5 shadow-sm">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#526A63]">
                  <Timer className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  Persiapan
                </p>
                <p className="mt-1 text-base font-extrabold text-[#132A24] tabular-nums">
                  {recipe.prep_time_minutes} mnt
                </p>
              </div>
              <div className="rounded-2xl border border-[#E4DDD0] bg-white p-3.5 shadow-sm">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#526A63]">
                  <Clock className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  Memasak
                </p>
                <p className="mt-1 text-base font-extrabold text-[#132A24] tabular-nums">
                  {recipe.cook_time_minutes} mnt
                </p>
              </div>
              <div className="rounded-2xl border border-[#E4DDD0] bg-white p-3.5 shadow-sm">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#526A63]">
                  <Users className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  Porsi
                </p>
                <p className="mt-1 text-base font-extrabold text-[#132A24] tabular-nums">
                  {recipe.servings} porsi
                </p>
              </div>
              <div className="rounded-2xl border border-[#E4DDD0] bg-white p-3.5 shadow-sm">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#526A63]">
                  <Flame className="h-3.5 w-3.5 text-[#92400E]" aria-hidden="true" />
                  Kesulitan
                </p>
                <p className="mt-1">
                  <span className="inline-block rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
                    {formatDifficultyLabel(recipe.difficulty)}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div
              className="mx-auto -mb-2.5 h-3.5 w-24 rounded-full bg-[#FEF3C7] border border-[#FDE68A] relative z-10"
              aria-hidden="true"
            />
            <div className="rounded-[24px] border border-[#E4DDD0] bg-white p-2.5 shadow-sm">
              <div className="overflow-hidden rounded-[18px] aspect-[16/10] bg-[#F3EFE6]">
                <RecipeImage
                  fileId={recipe.file_id}
                  slug={recipe.slug}
                  alt={recipe.title}
                  width={1200}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bahan-Bahan (Spiral-bound .frame-chef-note) + Langkah Memasak */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kartu Bahan-Bahan dengan Cincin Spiral Persis Stitch */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="flex justify-around px-6 -mb-2 relative z-10" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className="h-3.5 w-3.5 rounded-full border-2 border-[#3D544E] bg-[#FDFBF7]"
                />
              ))}
            </div>
            <div className="frame-chef-note rounded-2xl border border-[#E4DDD0] p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-3">
                <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#132A24]">
                  <ListChecks className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                  Bahan-Bahan
                </h2>
                <span className="text-xs font-bold text-[#526A63] tabular-nums">
                  {checkedIndices.length}/{ingredients.length} siap
                </span>
              </div>

              <ul className="mt-3 divide-y divide-[#E4DDD0]/60">
                {ingredients.map((item, idx) => {
                  const checked = checkedIndices.includes(idx);
                  return (
                    <li key={idx}>
                      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 py-2 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleIngredient(idx)}
                          className="sr-only"
                        />
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            checked
                              ? 'border-[#0F766E] bg-[#0F766E] text-white'
                              : 'border-[#CBD5E1] bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span
                          className={`leading-snug ${
                            checked ? 'line-through text-[#526A63]/70' : 'text-[#132A24] font-medium'
                          }`}
                        >
                          {item}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-3 pt-2 border-t border-dashed border-[#E4DDD0] text-xs text-[#526A63]">
                Centang bahan yang sudah disiapkan sebelum mulai memasak.
              </p>
            </div>
          </div>

          {/* Kartu Langkah Memasak */}
          <div className="lg:col-span-8 rounded-2xl border border-[#E4DDD0] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-4">
              <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#132A24]">
                <ChefHat className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                Langkah Memasak
              </h2>
              <span className="text-xs font-semibold text-[#526A63] tabular-nums">
                {steps.length} langkah praktis
              </span>
            </div>

            <ol className="mt-5 space-y-5">
              {steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3EFE6] border border-[#E4DDD0] text-sm font-extrabold text-[#132A24] tabular-nums">
                    {idx + 1}
                  </span>
                  <p className="pt-0.5 text-[15px] text-[#3D544E] leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      {/* Lembar Cetak A4 Bersih (@media print — Gate PRT-1) */}
      <section className="print-only print-sheet">
        <div className="flex items-center justify-between border-b-2 border-[#132A24] pb-3 mb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#526A63]">
              DapurResep — Lembar Resep Cetak
            </p>
            <h1 className="text-2xl font-extrabold text-[#132A24] mt-1">{recipe.title}</h1>
            <p className="text-xs text-[#3D544E] mt-1 tabular-nums">
              {categoryName} • Persiapan {recipe.prep_time_minutes} mnt • Memasak{' '}
              {recipe.cook_time_minutes} mnt • {recipe.servings} porsi • Kesulitan:{' '}
              {formatDifficultyLabel(recipe.difficulty)}
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-base font-bold text-[#132A24] mb-2">Bahan-Bahan</h2>
          <ul className="print-ingredients-grid list-disc pl-5 text-sm text-[#132A24] space-y-1">
            {ingredients.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-base font-bold text-[#132A24] mb-2">Langkah Memasak</h2>
          <ol className="list-decimal pl-5 text-sm text-[#132A24] space-y-2.5">
            {steps.map((step, idx) => (
              <li key={idx} className="print-step leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
