import {
  BookOpen,
  ChefHat,
  Database,
  FolderKanban,
  Home,
  LogOut
} from 'lucide-react';
import { isSimulationMode } from '../lib/gasClient';

export type AdminTab = 'recipes' | 'categories' | 'system';

interface AdminShellProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onBackToCatalog: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export function AdminShell({
  activeTab,
  onSelectTab,
  onBackToCatalog,
  onLogout,
  children
}: AdminShellProps) {
  const navItems: { id: AdminTab; label: string; icon: typeof BookOpen }[] = [
    { id: 'recipes', label: 'Kelola Resep', icon: BookOpen },
    { id: 'categories', label: 'Kelola Kategori', icon: FolderKanban },
    { id: 'system', label: 'Sistem & Seed', icon: Database }
  ];

  const simMode = isSimulationMode();

  return (
    <div className="min-h-screen flex bg-[#FDFBF7]">
      {/* Desktop Left Sidebar (240px) persis Stitch */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r border-[#E4DDD0] bg-white p-4 sticky top-0 h-screen">
        <div>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="flex items-center gap-2.5 px-2 py-1.5 text-left rounded-xl hover:bg-[#F3EFE6]/60 w-full"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F766E] text-white">
              <ChefHat className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-base font-extrabold text-[#132A24] leading-tight">DapurResep</p>
              <p className="text-xs font-semibold text-[#0F766E]">Panel Admin</p>
            </div>
          </button>

          <nav className="mt-6 space-y-1.5" aria-label="Menu Admin">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex w-full min-h-[44px] items-center gap-3 rounded-full px-4 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#0F766E] text-white shadow-sm'
                      : 'text-[#3D544E] hover:bg-[#F3EFE6] hover:text-[#132A24]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 border-t border-[#E4DDD0] pt-4">
          <div className="flex items-center gap-2 rounded-full bg-[#F3EFE6] px-3.5 py-2 text-xs font-semibold text-[#132A24]">
            <span className="h-2 w-2 rounded-full bg-[#0F766E]" aria-hidden="true" />
            <span>{simMode ? 'Terhubung • Simulasi' : 'Terhubung • Live API'}</span>
          </div>

          <button
            type="button"
            onClick={onBackToCatalog}
            className="flex w-full min-h-[40px] items-center justify-center gap-2 rounded-full border border-[#E4DDD0] bg-white px-4 text-xs font-semibold text-[#3D544E] hover:bg-[#F3EFE6]"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Katalog Publik
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#E4DDD0] bg-white px-4 text-sm font-semibold text-[#B91C1C] hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Keluar Sesi
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-8">
        {/* Mobile Sticky Admin Topbar */}
        <header className="lg:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E4DDD0] bg-white/95 backdrop-blur-md px-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F766E] text-white">
              <ChefHat className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-extrabold text-[#132A24]">DapurResep Admin</span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E4DDD0] px-3 text-xs font-semibold text-[#B91C1C]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Keluar
          </button>
        </header>

        <div className="flex-1">{children}</div>
      </div>

      {/* Mobile Bottom Navigation Bar (Admin) */}
      <nav
        aria-label="Navigasi Admin Mobile"
        className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#E4DDD0] bg-white/95 backdrop-blur-md py-1.5 lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex min-h-[44px] min-w-[72px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-xs font-semibold ${
                active ? 'text-[#0F766E]' : 'text-[#526A63]'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.label.replace('Kelola ', '')}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={onBackToCatalog}
          className="flex min-h-[44px] min-w-[72px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-xs font-semibold text-[#526A63]"
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Publik</span>
        </button>
      </nav>
    </div>
  );
}
