import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  Plus,
  ShoppingBasket,
  Trash2
} from 'lucide-react';
import {
  classifyIngredientAisle,
  formatShoppingListForWhatsApp
} from '../lib/kitchenUtils';
import type { ShoppingAisle, ShoppingItem } from '../types/contract';
import {
  CountUpNumber,
  LetterWaveText,
  MarkerHighlight,
  MaskedSlideUpText,
  RiseSquiggle,
  StaggerReveal
} from './MotionEffects';

interface ShoppingListViewProps {
  items: ShoppingItem[];
  onToggleItem: (id: string) => void;
  onAddManualItem: (text: string, aisle: ShoppingAisle) => void;
  onRemoveItem: (id: string) => void;
  onClearChecked: () => void;
  onClearAll: () => void;
  onCopySuccess: (msg: string) => void;
  onBackToCatalog: () => void;
}

const AISLE_ORDER: ShoppingAisle[] = [
  'Protein & Lauk',
  'Sayur & Bumbu Basah',
  'Bumbu Kering & Saus',
  'Lainnya'
];

export function ShoppingListView({
  items,
  onToggleItem,
  onAddManualItem,
  onRemoveItem,
  onClearChecked,
  onClearAll,
  onCopySuccess,
  onBackToCatalog
}: ShoppingListViewProps) {
  const [manualText, setManualText] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const pendingCount = items.filter((i) => !i.checked).length;
  const checkedCount = items.length - pendingCount;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = manualText.trim();
    if (!cleaned) return;
    onAddManualItem(cleaned, classifyIngredientAisle(cleaned));
    setManualText('');
  };

  const handleCopyWhatsApp = async () => {
    const text = formatShoppingListForWhatsApp(items);
    try {
      await navigator.clipboard.writeText(text);
      onCopySuccess('Daftar belanja siap tempel ke WhatsApp berhasil disalin!');
    } catch {
      onCopySuccess('Gagal menyalin otomatis. Gunakan tombol Kirim via WA.');
    }
  };

  const waUrl = `https://wa.me/?text=${encodeURIComponent(formatShoppingListForWhatsApp(items))}`;

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="tactile-btn mb-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E4DDD0] bg-white px-3.5 text-xs font-semibold text-[#132A24] hover:bg-[#F3EFE6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Katalog
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#132A24]">
            <MaskedSlideUpText>
              <RiseSquiggle strokeColor="#0F766E">Daftar Belanja Dapur</RiseSquiggle>
            </MaskedSlideUpText>
          </h1>
          <p className="mt-1.5 text-sm text-[#526A63]">
            <LetterWaveText text="Otomatis dikelompokkan per lorong pasar" /> &amp; siap disalin rapi ke WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={pendingCount === 0}
            onClick={() => void handleCopyWhatsApp()}
            className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F766E] px-4 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-40"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Salin untuk WhatsApp
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={pendingCount === 0}
            className={`tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#0F766E] bg-white px-4 text-sm font-semibold text-[#0F766E] hover:bg-[#0F766E]/10 ${
              pendingCount === 0 ? 'pointer-events-none opacity-40' : ''
            }`}
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Kirim via WA
          </a>
        </div>
      </div>

      {/* Add Manual Item Form */}
      <form
        onSubmit={handleAdd}
        className="flex flex-col sm:flex-row gap-2.5 rounded-2xl border border-[#E4DDD0] bg-white p-4 shadow-sm"
      >
        <label htmlFor="manual-shopping-input" className="sr-only">
          Tambah bahan belanja manual
        </label>
        <input
          id="manual-shopping-input"
          type="text"
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="Tambah kebutuhan lain (mis. Minyak goreng 1L, telur 1 kg, cabai rawit)..."
          className="flex-1 min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 text-sm text-[#132A24] placeholder:text-[#526A63] transition-colors focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
        />
        <button
          type="submit"
          className="tactile-btn inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#132A24] px-5 text-sm font-bold text-white hover:bg-[#1E3F37]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah
        </button>
      </form>

      {/* Empty State */}
      {items.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F3EFE6] text-[#0F766E]">
            <ShoppingBasket className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-[#132A24]">Daftar belanja masih kosong</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#526A63]">
            Buka resep favoritmu lalu klik <strong>Masuk Belanja</strong> (takaran otomatis mengikuti skala porsi yang kamu pilih), atau tambahkan barang manual di atas.
          </p>
        </section>
      ) : (
        <>
          {/* Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#526A63]">
            <span className="tabular-nums">
              <CountUpNumber value={pendingCount} /> belum dibeli •{' '}
              <CountUpNumber value={checkedCount} /> sudah dibeli
            </span>
            <div className="flex items-center gap-2">
              {checkedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearChecked}
                  className="tactile-btn rounded-full border border-[#E4DDD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#132A24] hover:bg-[#F3EFE6]"
                >
                  Hapus yang Sudah Dibeli
                </button>
              )}
              {!confirmClearAll ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="tactile-btn rounded-full border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                >
                  Kosongkan Semua
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClearAll(false);
                    }}
                    className="tactile-btn rounded-full bg-[#B91C1C] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Ya, Kosongkan
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="tactile-btn rounded-full border border-[#E4DDD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#132A24]"
                  >
                    Batal
                  </button>
                </span>
              )}
            </div>
          </div>

          {/* Grouped Aisles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AISLE_ORDER.map((aisle, idx) => {
              const group = items.filter((i) => i.aisle === aisle);
              if (group.length === 0) return null;
              return (
                <StaggerReveal key={aisle} index={idx}>
                  <section className="h-full rounded-2xl border border-[#E4DDD0] bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-2.5">
                      <h2 className="text-sm font-extrabold text-[#132A24]">
                        <MarkerHighlight tone="emerald">{aisle}</MarkerHighlight>
                      </h2>
                      <span className="rounded-full bg-[#F3EFE6] px-2.5 py-0.5 text-xs font-bold text-[#526A63] tabular-nums">
                        {group.filter((g) => !g.checked).length}/{group.length}
                      </span>
                    </div>
                  <ul className="mt-2 divide-y divide-[#E4DDD0]/60">
                    {group.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-2 py-2">
                        <label className="flex min-h-[40px] flex-1 cursor-pointer items-center gap-3 text-sm">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => onToggleItem(item.id)}
                            className="sr-only"
                          />
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              item.checked
                                ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                : 'border-[#CBD5E1] bg-white'
                            }`}
                            aria-hidden="true"
                          >
                            {item.checked && (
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
                          <span className="min-w-0">
                            <span
                              className={`strike-slide block leading-snug ${
                                item.checked
                                  ? 'strike-slide-active'
                                  : 'font-medium text-[#132A24]'
                              }`}
                            >
                              {item.text}
                            </span>
                            {item.recipe_title && (
                              <span className="block text-[11px] text-[#526A63]">
                                Dari: {item.recipe_title}
                              </span>
                            )}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Hapus ${item.text}`}
                          className="tactile-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#526A63] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  </section>
                </StaggerReveal>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
