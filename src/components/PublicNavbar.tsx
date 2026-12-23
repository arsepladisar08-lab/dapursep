import { ChefHat, Heart, Home, Search, ShieldCheck, X } from 'lucide-react';

export type PublicView = 'catalog' | 'detail' | 'favorites';

interface PublicNavbarProps {
  activeView: PublicView;
  favoriteCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (view: PublicView) => void;
  onJumpCategories: () => void;
  onOpenAdmin: () => void;
}

export function PublicNavbar({
  activeView,
  favoriteCount,
  searchQuery,
  onSearchChange,
  onNavigate,
  onJumpCategories,
  onOpenAdmin
}: PublicNavbarProps) {
  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-[#E4DDD0] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F766E] text-white shadow-sm">
                <ChefHat className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-[#132A24]">DapurResep</span>
            </button>

            <nav className="hidden lg:flex items-center gap-1.5" aria-label="Navigasi Utama">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className={`min-h-[40px] rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  activeView === 'catalog'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#3D544E] hover:bg-[#F3EFE6] hover:text-[#132A24]'
                }`}
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={onJumpCategories}
                className="min-h-[40px] rounded-full px-4 text-sm font-semibold text-[#3D544E] hover:bg-[#F3EFE6] hover:text-[#132A24] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              >
                Kategori
              </button>
              <button
                type="button"
                onClick={() => onNavigate('favorites')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  activeView === 'favorites'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#3D544E] hover:bg-[#F3EFE6] hover:text-[#132A24]'
                }`}
              >
                <span>Favorit</span>
                <span
                  className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-bold tabular-nums ${
                    activeView === 'favorites'
                      ? 'bg-white text-[#0F766E]'
                      : 'bg-[#0F766E] text-white'
                  }`}
                >
                  {favoriteCount}
                </span>
              </button>
            </nav>
          </div>

          {activeView === 'catalog' && (
            <div className="hidden md:flex flex-1 max-w-md mx-2">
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
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Cari nama masakan atau bahan (mis. ayam, tempe, telur)..."
                  className="w-full min-h-[40px] rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/70 pl-10 pr-9 py-2 text-sm text-[#132A24] placeholder:text-[#526A63] focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Hapus kata kunci pencarian"
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-[#526A63] hover:bg-[#E4DDD0]/60"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E4DDD0] bg-white px-3.5 sm:px-4 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <ShieldCheck className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            <span className="hidden sm:inline">Panel Admin</span>
            <span className="sm:hidden">Admin</span>
          </button>
        </div>

        {activeView === 'catalog' && (
          <div className="md:hidden border-t border-[#E4DDD0]/60 bg-white px-4 py-2.5">
            <label htmlFor="mobile-search-input" className="sr-only">
              Cari nama masakan atau bahan
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526A63]"
                aria-hidden="true"
              />
              <input
                id="mobile-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari nama masakan atau bahan..."
                className="w-full min-h-[44px] rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/70 pl-10 pr-4 py-2 text-base text-[#132A24] placeholder:text-[#526A63] focus:border-[#0F766E] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar (Gate W-11) */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="no-print fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#E4DDD0] bg-white/95 backdrop-blur-md py-1.5 lg:hidden"
      >
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className={`flex min-h-[44px] min-w-[72px] flex-col items-center justify-center gap-0.5 rounded-xl px-3 text-xs font-semibold ${
            activeView === 'catalog' || activeView === 'detail' ? 'text-[#0F766E]' : 'text-[#526A63]'
          }`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Beranda</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('favorites')}
          className={`relative flex min-h-[44px] min-w-[72px] flex-col items-center justify-center gap-0.5 rounded-xl px-3 text-xs font-semibold ${
            activeView === 'favorites' ? 'text-[#0F766E]' : 'text-[#526A63]'
          }`}
        >
          <span className="relative">
            <Heart className="h-5 w-5" aria-hidden="true" />
            {favoriteCount > 0 && (
              <span className="absolute -right-3 -top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0F766E] px-1 text-[10px] font-bold text-white tabular-nums">
                {favoriteCount}
              </span>
            )}
          </span>
          <span>Favorit</span>
        </button>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="flex min-h-[44px] min-w-[72px] flex-col items-center justify-center gap-0.5 rounded-xl px-3 text-xs font-semibold text-[#526A63]"
        >
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <span>Admin</span>
        </button>
      </nav>
    </>
  );
}
