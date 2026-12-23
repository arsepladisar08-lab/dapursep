import { Heart, Home, PlusCircle, Search, ShieldCheck, ShoppingBasket, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { StudioTab } from './PublicRecipeStudioModal';

export type PublicView = 'catalog' | 'detail' | 'favorites' | 'shopping';

interface PublicNavbarProps {
  activeView: PublicView;
  favoriteCount: number;
  shoppingCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (view: PublicView) => void;
  onJumpExplore: () => void;
  onOpenStudio: (tab: StudioTab) => void;
  onOpenAdmin: () => void;
}

export function PublicNavbar({
  activeView,
  favoriteCount,
  shoppingCount,
  searchQuery,
  onSearchChange,
  onNavigate,
  onJumpExplore,
  onOpenStudio,
  onOpenAdmin
}: PublicNavbarProps) {
  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-[#E4DDD0] bg-[#FDFBF7]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand lockup */}
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            aria-label="Beranda DapurResep"
            className="tactile-btn inline-flex items-center rounded-xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] shrink-0"
          >
            <BrandLogo size="md" />
          </button>

          {/* Zone 2: Primary navigation links (clean typography + subtle active underline) */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Navigasi Utama">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              aria-current={activeView === 'catalog' ? 'page' : undefined}
              className={`tactile-btn relative min-h-[40px] rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                activeView === 'catalog'
                  ? 'text-[#0F766E] bg-[#0F766E]/8'
                  : 'text-[#3D544E] hover:bg-[#F3EFE6] hover:text-[#132A24]'
              }`}
            >
              Inspirasi
            </button>
            <button
              type="button"
              onClick={onJumpExplore}
              className="tactile-btn min-h-[40px] rounded-lg px-3.5 text-sm font-semibold text-[#3D544E] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F3EFE6] hover:text-[#132A24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              Jelajahi
            </button>
            <button
              type="button"
              onClick={() => onNavigate('favorites')}
              aria-current={activeView === 'favorites' ? 'page' : undefined}
              className={`tactile-btn inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                activeView === 'favorites'
                  ? 'text-[#0F766E] bg-[#0F766E]/8'
                  : 'text-[#3D544E] hover:bg-[#F3EFE6] hover:text-[#132A24]'
              }`}
            >
              <span>Favorit</span>
              <span
                key={`fav-${favoriteCount}`}
                className={`animate-badge-bounce inline-flex h-5 min-w-[20px] items-center justify-center rounded-md px-1.5 text-xs font-bold tabular-nums ${
                  activeView === 'favorites'
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3EFE6] text-[#132A24]'
                }`}
              >
                {favoriteCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shopping')}
              aria-current={activeView === 'shopping' ? 'page' : undefined}
              className={`tactile-btn inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                activeView === 'shopping'
                  ? 'text-[#0F766E] bg-[#0F766E]/8'
                  : 'text-[#3D544E] hover:bg-[#F3EFE6] hover:text-[#132A24]'
              }`}
            >
              <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
              <span>Belanja</span>
              {shoppingCount > 0 && (
                <span
                  key={`shop-${shoppingCount}`}
                  className={`animate-badge-bounce inline-flex h-5 min-w-[20px] items-center justify-center rounded-md px-1.5 text-xs font-bold tabular-nums ${
                    activeView === 'shopping'
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-[#FEF3C7] text-[#92400E]'
                  }`}
                >
                  {shoppingCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenStudio('compose')}
              className="tactile-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold text-[#0F766E] whitespace-nowrap shrink-0 transition-colors hover:bg-[#0F766E]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Kirim Resep</span>
            </button>
          </nav>

          {/* Compact Search on non-catalog views */}
          {activeView !== 'catalog' && (
            <div className="hidden md:flex flex-1 max-w-sm">
              <label htmlFor="desktop-search-input" className="sr-only">
                Cari nama masakan atau bahan
              </label>
              <div className="relative w-full">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526A63]"
                  aria-hidden="true"
                />
                <input
                  id="desktop-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    onNavigate('catalog');
                  }}
                  placeholder="Cari nama masakan atau bahan..."
                  className="w-full min-h-[40px] rounded-xl border border-[#E4DDD0] bg-white pl-10 pr-9 py-2 text-sm text-[#132A24] placeholder:text-[#526A63] transition-colors focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Hapus kata kunci pencarian"
                    className="tactile-btn absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg text-[#526A63] hover:bg-[#F3EFE6]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Zone 3: Primary action */}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="tactile-btn inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#D8CFC0] bg-white px-3.5 sm:px-4 text-sm font-semibold text-[#132A24] whitespace-nowrap shrink-0 hover:border-[#0F766E]/50 hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <ShieldCheck className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            <span className="hidden sm:inline">Panel Admin</span>
            <span className="sm:hidden">Admin</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="no-print fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#E4DDD0] bg-[#FDFBF7]/95 backdrop-blur-md py-1.5 lg:hidden"
      >
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className={`tactile-btn flex min-h-[44px] min-w-[68px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-xs font-semibold ${
            activeView === 'catalog' || activeView === 'detail'
              ? 'bg-[#0F766E]/10 text-[#0F766E]'
              : 'text-[#526A63]'
          }`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Inspirasi</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('favorites')}
          className={`tactile-btn relative flex min-h-[44px] min-w-[68px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-xs font-semibold ${
            activeView === 'favorites' ? 'bg-[#0F766E]/10 text-[#0F766E]' : 'text-[#526A63]'
          }`}
        >
          <span className="relative">
            <Heart className="h-5 w-5" aria-hidden="true" />
            {favoriteCount > 0 && (
              <span
                key={`m-fav-${favoriteCount}`}
                className="animate-badge-bounce absolute -right-3 -top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0F766E] px-1 text-[10px] font-bold text-white tabular-nums"
              >
                {favoriteCount}
              </span>
            )}
          </span>
          <span>Favorit</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('shopping')}
          className={`tactile-btn relative flex min-h-[44px] min-w-[68px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-xs font-semibold ${
            activeView === 'shopping' ? 'bg-[#0F766E]/10 text-[#0F766E]' : 'text-[#526A63]'
          }`}
        >
          <span className="relative">
            <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
            {shoppingCount > 0 && (
              <span
                key={`m-shop-${shoppingCount}`}
                className="animate-badge-bounce absolute -right-3 -top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B45309] px-1 text-[10px] font-bold text-white tabular-nums"
              >
                {shoppingCount}
              </span>
            )}
          </span>
          <span>Belanja</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenStudio('compose')}
          className="tactile-btn flex min-h-[44px] min-w-[58px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-xs font-semibold text-[#0F766E]"
        >
          <PlusCircle className="h-5 w-5" aria-hidden="true" />
          <span>Kirim</span>
        </button>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="tactile-btn flex min-h-[44px] min-w-[58px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-xs font-semibold text-[#526A63]"
        >
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <span>Admin</span>
        </button>
      </nav>
    </>
  );
}
