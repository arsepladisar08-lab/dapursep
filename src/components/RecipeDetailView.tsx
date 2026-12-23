import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChefHat,
  Clock,
  Flame,
  Heart,
  ListChecks,
  Minus,
  Play,
  Plus,
  Printer,
  RotateCcw,
  ShoppingBasket,
  Star,
  Timer,
  Users,
  Utensils
} from 'lucide-react';
import { SpiceLeafMark } from './CulinaryIcons';
import {
  extractStepMinutes,
  scaleIngredientLine
} from '../lib/kitchenUtils';
import {
  formatDifficultyLabel,
  parseJsonStringList,
  parseStepTimers,
  type CookedStatus,
  type KitchenNote,
  type RecipeRecord
} from '../types/contract';
import { CookingModeModal } from './CookingModeModal';
import {
  CountUpNumber,
  LetterWaveText,
  MarkerHighlight,
  MaskedSlideUpText,
  RiseSquiggle,
  StaggerReveal,
  TypewriterText
} from './MotionEffects';
import { RecipeImage } from './RecipeImage';

interface RecipeDetailViewProps {
  recipe: RecipeRecord;
  categoryName: string;
  isFavorite: boolean;
  kitchenNote?: KitchenNote;
  onBack: () => void;
  onToggleFavorite: (recipeId: string) => void;
  onAddToShoppingList: (recipe: RecipeRecord, scaledIngredients: string[], targetServings: number) => void;
  onSaveKitchenNote: (note: KitchenNote) => void;
}

const COOKED_STATUS_OPTIONS: Array<{ value: CookedStatus; label: string }> = [
  { value: 'BELUM', label: 'Belum Dicoba' },
  { value: 'BERHASIL', label: 'Berhasil!' },
  { value: 'REVISI', label: 'Perlu Revisi' }
];

export function RecipeDetailView({
  recipe,
  categoryName,
  isFavorite,
  kitchenNote,
  onBack,
  onToggleFavorite,
  onAddToShoppingList,
  onSaveKitchenNote
}: RecipeDetailViewProps) {
  const baseServings = Math.max(1, Number(recipe.servings) || 1);
  const rawIngredients = useMemo(
    () => parseJsonStringList(recipe.ingredients_json),
    [recipe.ingredients_json]
  );
  const steps = useMemo(() => parseJsonStringList(recipe.steps_json), [recipe.steps_json]);
  const stepTimers = useMemo(() => parseStepTimers(recipe.step_timers_json), [recipe.step_timers_json]);

  const [targetServings, setTargetServings] = useState<number>(
    () => kitchenNote?.preferred_servings || baseServings
  );
  const [scalePulseKey, setScalePulseKey] = useState(0);
  const [heartPulseKey, setHeartPulseKey] = useState(0);
  const [checkedIndices, setCheckedIndices] = useState<number[]>([]);
  const [cookingModeOpen, setCookingModeOpen] = useState(false);
  const [cookingInitialStep, setCookingInitialStep] = useState(0);

  // State lokal Catatan Dapur Pribadi
  const [noteText, setNoteText] = useState(kitchenNote?.note || '');
  const [cookedStatus, setCookedStatus] = useState<CookedStatus>(
    kitchenNote?.cooked_status || 'BELUM'
  );
  const [familyRating, setFamilyRating] = useState<number>(kitchenNote?.family_rating || 0);
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);

  useEffect(() => {
    setTargetServings(kitchenNote?.preferred_servings || Math.max(1, Number(recipe.servings) || 1));
    setNoteText(kitchenNote?.note || '');
    setCookedStatus(kitchenNote?.cooked_status || 'BELUM');
    setFamilyRating(kitchenNote?.family_rating || 0);
    setCheckedIndices([]);
    setScalePulseKey(0);
  }, [recipe.id, recipe.servings, kitchenNote]);

  const scaledIngredients = useMemo(
    () => rawIngredients.map((line) => scaleIngredientLine(line, baseServings, targetServings)),
    [rawIngredients, baseServings, targetServings]
  );

  const updateServings = (next: number) => {
    const clamped = Math.min(20, Math.max(1, next));
    if (clamped !== targetServings) {
      setTargetServings(clamped);
      setScalePulseKey((k) => k + 1);
    }
  };

  const toggleIngredient = (idx: number) => {
    setCheckedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handlePersistNote = (
    nextNote: string,
    nextStatus: CookedStatus,
    nextRating: number,
    nextServings = targetServings
  ) => {
    onSaveKitchenNote({
      recipe_id: recipe.id,
      note: nextNote,
      cooked_status: nextStatus,
      family_rating: nextRating,
      preferred_servings: nextServings,
      updated_at: new Date().toISOString()
    });
    setNoteSavedFlash(true);
    window.setTimeout(() => setNoteSavedFlash(false), 1800);
  };

  const handlePrint = () => {
    window.print();
  };

  const isScaled = targetServings !== baseServings;
  const allIngredientsReady =
    scaledIngredients.length > 0 && checkedIndices.length === scaledIngredients.length;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
      {/* Mode Masak Hands-Free + Timer Modal */}
      {cookingModeOpen && (
        <CookingModeModal
          recipeTitle={recipe.title}
          servingsLabel={`${targetServings} porsi`}
          ingredients={scaledIngredients}
          steps={steps}
          stepTimers={stepTimers}
          initialStepIndex={cookingInitialStep}
          checkedIngredientIndices={checkedIndices}
          onToggleIngredient={toggleIngredient}
          onClose={() => setCookingModeOpen(false)}
        />
      )}

      {/* Top Action Bar (disembunyikan saat print) */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E4DDD0] bg-white px-4 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Katalog
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCookingInitialStep(0);
              setCookingModeOpen(true);
            }}
            className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#132A24] px-4 text-sm font-semibold text-white hover:bg-[#1E3F37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Mode Masak
          </button>

          <button
            type="button"
            onClick={() => onAddToShoppingList(recipe, scaledIngredients, targetServings)}
            className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E4DDD0] bg-white px-4 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <ShoppingBasket className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            Masuk Belanja
          </button>

          <button
            type="button"
            onClick={() => {
              setHeartPulseKey((k) => k + 1);
              onToggleFavorite(recipe.id);
            }}
            className={`tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
              isFavorite
                ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E]'
                : 'border-[#E4DDD0] bg-white text-[#132A24] hover:bg-[#F3EFE6]'
            }`}
          >
            <Heart
              key={heartPulseKey}
              className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''} ${
                heartPulseKey > 0 ? 'animate-heart-pop' : ''
              }`}
              aria-hidden="true"
            />
            {isFavorite ? 'Favorit' : 'Simpan'}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F766E] px-4 text-sm font-semibold text-white hover:bg-[#115E59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Cetak
          </button>
        </div>
      </div>

      {/* Tampilan Layar Interaktif */}
      <div className="no-print space-y-8">
        {/* Split Header */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                <LetterWaveText text={categoryName} />
              </span>
              {recipe.is_popular === 'TRUE' && (
                <>
                  <span aria-hidden="true" className="text-[#CFC4B2]">·</span>
                  <span className="inline-flex items-center gap-1 text-[#92400E]">
                    <SpiceLeafMark className="h-3.5 w-3.5" />
                    Pilihan Favorit
                  </span>
                </>
              )}
              {cookedStatus === 'BERHASIL' && (
                <>
                  <span aria-hidden="true" className="text-[#CFC4B2]">·</span>
                  <span className="inline-flex items-center gap-1 text-[#166534]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Sudah Pernah Masak
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#132A24] leading-[1.15]">
              <MaskedSlideUpText>{recipe.title}</MaskedSlideUpText>
            </h1>

            <p className="text-[15px] text-[#3D544E] leading-relaxed">{recipe.summary}</p>

            {/* 4-Card Metadata Strip + Interactive Portion Scaler */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <StaggerReveal index={0} className="rounded-2xl border border-[#E4DDD0] bg-white p-3.5 shadow-sm">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#526A63]">
                  <Timer className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  Persiapan
                </p>
                <p className="mt-1 text-base font-extrabold text-[#132A24] tabular-nums">
                  <CountUpNumber value={recipe.prep_time_minutes} suffix=" mnt" />
                </p>
              </StaggerReveal>
              <StaggerReveal index={1} className="rounded-2xl border border-[#E4DDD0] bg-white p-3.5 shadow-sm">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#526A63]">
                  <Clock className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  Memasak
                </p>
                <p className="mt-1 text-base font-extrabold text-[#132A24] tabular-nums">
                  <CountUpNumber value={recipe.cook_time_minutes} suffix=" mnt" />
                </p>
              </StaggerReveal>
              <StaggerReveal index={2} className="rounded-2xl border border-[#0F766E]/40 bg-[#F0FDFA]/60 p-3 shadow-sm">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E]">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Skala Porsi
                </p>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <button
                    type="button"
                    aria-label="Kurangi porsi"
                    onClick={() => updateServings(targetServings - 1)}
                    className="tactile-btn flex h-7 w-7 items-center justify-center rounded-full border border-[#0F766E]/30 bg-white text-[#132A24] hover:bg-[#0F766E] hover:text-white"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span
                    key={`srv-${scalePulseKey}`}
                    className={`${
                      scalePulseKey > 0 ? 'animate-badge-bounce' : ''
                    } text-sm font-extrabold text-[#132A24] tabular-nums`}
                  >
                    {targetServings}
                  </span>
                  <button
                    type="button"
                    aria-label="Tambah porsi"
                    onClick={() => updateServings(targetServings + 1)}
                    className="tactile-btn flex h-7 w-7 items-center justify-center rounded-full border border-[#0F766E]/30 bg-white text-[#132A24] hover:bg-[#0F766E] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </StaggerReveal>
              <StaggerReveal index={3} className="rounded-2xl border border-[#E4DDD0] bg-white p-3.5 shadow-sm">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#526A63]">
                  <Flame className="h-3.5 w-3.5 text-[#92400E]" aria-hidden="true" />
                  Kesulitan
                </p>
                <p className="mt-1">
                  <span className="inline-block rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
                    {formatDifficultyLabel(recipe.difficulty)}
                  </span>
                </p>
              </StaggerReveal>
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
                  height={750}
                  priority={true}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bahan-Bahan (Spiral-bound .frame-chef-note) + Langkah Memasak & Catatan Pribadi */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kartu Bahan-Bahan */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="flex justify-around px-6 -mb-2 relative z-10" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className="h-3.5 w-3.5 rounded-full border-2 border-[#3D544E] bg-[#FDFBF7]"
                />
              ))}
            </div>
            <div className="frame-chef-note rounded-2xl border border-[#E4DDD0] p-5">
              <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-3">
                <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#132A24]">
                  <ListChecks className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                  <MarkerHighlight tone="amber">Bahan-Bahan</MarkerHighlight>
                </h2>
                <span
                  key={`ready-${allIngredientsReady ? 'all' : checkedIndices.length}`}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums transition-colors ${
                    allIngredientsReady
                      ? 'animate-badge-bounce bg-[#DCFCE7] text-[#166534]'
                      : 'text-[#526A63]'
                  }`}
                >
                  {allIngredientsReady
                    ? 'Semua siap!'
                    : `${checkedIndices.length}/${scaledIngredients.length} siap`}
                </span>
              </div>

              {isScaled && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#FEF3C7]/70 px-3 py-2 text-xs font-semibold text-[#92400E]">
                  <span className="tabular-nums">
                    Takaran {targetServings} porsi (asli: {baseServings})
                  </span>
                  <button
                    type="button"
                    onClick={() => updateServings(baseServings)}
                    className="tactile-btn inline-flex items-center gap-1 underline hover:no-underline"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              )}

              <ul className="mt-3 divide-y divide-[#E4DDD0]/60">
                {scaledIngredients.map((item, idx) => {
                  const checked = checkedIndices.includes(idx);
                  return (
                    <li
                      key={`${idx}-${scalePulseKey}`}
                      className={`rounded-lg px-1 ${scalePulseKey > 0 ? 'animate-amber-sweep' : ''}`}
                    >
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
                          {checked && (
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                              <path
                                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="check-svg-path"
                              />
                            </svg>
                          )}
                        </span>
                        <span
                          className={`strike-slide leading-snug ${
                            checked ? 'strike-slide-active' : 'text-[#132A24] font-medium'
                          }`}
                        >
                          {item}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={() => onAddToShoppingList(recipe, scaledIngredients, targetServings)}
                className="tactile-btn mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#0F766E] bg-[#0F766E]/10 px-3 text-xs font-bold text-[#0F766E] hover:bg-[#0F766E] hover:text-white"
              >
                <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
                Masukkan {scaledIngredients.length} Bahan ke Daftar Belanja
              </button>
            </div>
          </div>

          {/* Kolom Kanan: Langkah Memasak + Catatan Dapur Pribadi */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-2xl border border-[#E4DDD0] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DDD0] pb-4">
                <div>
                  <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#132A24]">
                    <ChefHat className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                    <RiseSquiggle strokeColor="#0F766E">Langkah Memasak</RiseSquiggle>
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#526A63] min-h-[18px]">
                    <TypewriterText
                      phrases={[
                        'Aktifkan Mode Fokus agar layar tetap menyala saat memasak',
                        'Klik tombol timer di tiap langkah untuk pengingat otomatis'
                      ]}
                    />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCookingInitialStep(0);
                    setCookingModeOpen(true);
                  }}
                  className="tactile-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3.5 text-xs font-bold text-[#92400E] hover:bg-[#FDE68A]"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Buka Mode Fokus (Layar Tetap Menyala)
                </button>
              </div>

              <ol className="mt-5 space-y-4">
                {steps.map((step, idx) => {
                  const mins = extractStepMinutes(step, stepTimers[idx]);
                  return (
                    <li key={idx}>
                      <StaggerReveal
                        index={idx % 6}
                        staggerMs={55}
                        className="flex gap-4 rounded-xl border border-[#E4DDD0]/70 bg-[#FDFBF7] p-4 transition-colors hover:border-[#D6CCBC]"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-sm font-extrabold text-white tabular-nums">
                          {idx + 1}
                        </span>
                        <div className="flex-1 space-y-2">
                          <p className="text-[15px] leading-relaxed text-[#132A24]">{step}</p>
                          {mins > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setCookingInitialStep(idx);
                                setCookingModeOpen(true);
                              }}
                              className="tactile-btn inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#0F766E]/30 bg-white px-3 text-xs font-bold text-[#0F766E] hover:bg-[#0F766E] hover:text-white"
                            >
                              <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                              Mulai Timer {mins} Menit
                            </button>
                          )}
                        </div>
                      </StaggerReveal>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Kartu Catatan Dapur Pribadiku */}
            <StaggerReveal index={1}>
              <section className="rounded-2xl border border-[#E4DDD0] bg-white p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DDD0] pb-3">
                  <div>
                    <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#132A24]">
                      <BookOpen className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                      <MarkerHighlight tone="emerald">Catatan Dapur Pribadiku</MarkerHighlight>
                    </h2>
                    <p className="mt-0.5 text-xs text-[#526A63]">
                      Tersimpan otomatis di perangkatmu. Catat selera pedas, manis, atau modifikasi keluargamu.
                    </p>
                  </div>
                {noteSavedFlash && (
                  <span className="animate-badge-bounce inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Tersimpan
                  </span>
                )}
              </div>

              {/* Status Sudah Pernah Masak & Interactive Hover-Preview Rating Keluarga */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {COOKED_STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setCookedStatus(opt.value);
                        handlePersistNote(noteText, opt.value, familyRating);
                      }}
                      className={`tactile-btn min-h-[38px] rounded-full border px-3.5 text-xs font-bold ${
                        cookedStatus === opt.value
                          ? 'border-[#0F766E] bg-[#0F766E] text-white shadow-sm'
                          : 'border-[#E4DDD0] bg-[#FDFBF7] text-[#3D544E] hover:bg-[#F3EFE6]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div
                  className="flex items-center gap-1"
                  aria-label="Rating selera keluarga"
                  onMouseLeave={() => setHoveredStar(0)}
                >
                  <span className="mr-1.5 text-xs font-semibold text-[#526A63]">Selera Keluarga:</span>
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const active = starVal <= (hoveredStar || familyRating);
                    return (
                      <button
                        key={starVal}
                        type="button"
                        aria-label={`Beri ${starVal} bintang`}
                        onMouseEnter={() => setHoveredStar(starVal)}
                        onClick={() => {
                          setFamilyRating(starVal);
                          handlePersistNote(noteText, cookedStatus, starVal);
                        }}
                        className="tactile-btn p-1 text-[#D97706] hover:scale-115"
                      >
                        <Star
                          className={`h-5 w-5 transition-colors duration-150 ${
                            active ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#CBD5E1]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="private-kitchen-note" className="sr-only">
                  Catatan pribadi untuk resep ini
                </label>
                <textarea
                  id="private-kitchen-note"
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  onBlur={() => handlePersistNote(noteText, cookedStatus, familyRating)}
                  placeholder="Contoh: Untuk suami cabai rawit cukup 3 buah saja, kecap manis dikurangi 1 sdm biar pas..."
                  className="w-full rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] p-3.5 text-sm text-[#132A24] placeholder:text-[#526A63] transition-colors focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handlePersistNote(noteText, cookedStatus, familyRating)}
                    className="tactile-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#132A24] px-4 text-xs font-bold text-white hover:bg-[#1E3F37]"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Simpan Catatan
                  </button>
                </div>
              </div>
              </section>
            </StaggerReveal>
          </div>
        </section>
      </div>

      {/* Lembar Cetak A4 Bersih */}
      <article className="hidden print:block print-sheet text-[#132A24]">
        <header className="border-b-2 border-[#132A24] pb-4 mb-6">
          <p className="text-xs font-bold text-[#0F766E]">
            DapurResep · {categoryName}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold">{recipe.title}</h1>
          <p className="mt-2 text-sm text-[#3D544E]">{recipe.summary}</p>
          <div className="mt-3 flex flex-wrap gap-6 text-xs font-bold">
            <span>Persiapan: {recipe.prep_time_minutes} mnt</span>
            <span>Memasak: {recipe.cook_time_minutes} mnt</span>
            <span>Porsi: {targetServings} porsi</span>
            <span>Kesulitan: {formatDifficultyLabel(recipe.difficulty)}</span>
          </div>
        </header>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-5">
            <h2 className="text-base font-extrabold border-b border-[#E4DDD0] pb-1 mb-3">
              Bahan-Bahan ({targetServings} porsi)
            </h2>
            <ul className="space-y-1.5 text-sm list-disc pl-5">
              {scaledIngredients.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="col-span-7">
            <h2 className="text-base font-extrabold border-b border-[#E4DDD0] pb-1 mb-3">
              Langkah Memasak
            </h2>
            <ol className="space-y-2.5 text-sm list-decimal pl-5">
              {steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        {noteText.trim() && (
          <section className="mt-6 border-t border-dashed border-[#CBD5E1] pt-3">
            <h2 className="text-sm font-extrabold">Catatan Dapur Pribadi</h2>
            <p className="mt-1 text-sm">{noteText}</p>
          </section>
        )}
      </article>
    </main>
  );
}
