import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AdminShell, type AdminTab } from './components/AdminShell';
import { CatalogView } from './components/CatalogView';
import { FavoritesView } from './components/FavoritesView';
import { PublicNavbar, type PublicView } from './components/PublicNavbar';
import { RecipeDetailView } from './components/RecipeDetailView';
import { ToastViewport, type ToastItem } from './components/ToastViewport';
import { loadFavoriteIds, saveFavoriteIds } from './lib/favoritesStorage';
import {
  callGasApi,
  clearSession,
  getSession,
  registerSessionExpiredCallback
} from './lib/gasClient';
import {
  isGasSuccess,
  type CategoryRecord,
  type DifficultyLevel,
  type RecipeRecord
} from './types/contract';

// Code-splitting tab admin sekunder (deploy_target: cloudflare_prod)
const AdminLoginView = lazy(() =>
  import('./components/AdminLoginView').then((m) => ({ default: m.AdminLoginView }))
);
const AdminRecipesView = lazy(() =>
  import('./components/AdminRecipesView').then((m) => ({ default: m.AdminRecipesView }))
);
const AdminCategoriesView = lazy(() =>
  import('./components/AdminCategoriesView').then((m) => ({ default: m.AdminCategoriesView }))
);
const AdminSystemView = lazy(() =>
  import('./components/AdminSystemView').then((m) => ({ default: m.AdminSystemView }))
);

type AppRoute = PublicView | 'admin_login' | 'admin';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('catalog');
  const [adminTab, setAdminTab] = useState<AdminTab>('recipes');
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(() => Boolean(getSession()));

  const [recipes, setRecipes] = useState<RecipeRecord[]>([]);
  const [adminRecipes, setAdminRecipes] = useState<RecipeRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedRecipe, setSelectedRecipe] = useState<RecipeRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | ''>('');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavoriteIds());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((variant: ToastItem['variant'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, variant, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadPublicData = useCallback(async () => {
    setLoading(true);
    setError('');
    const [recRes, catRes] = await Promise.all([
      callGasApi<{ items: RecipeRecord[]; total: number }>('recipes.list'),
      callGasApi<{ items: CategoryRecord[]; total: number }>('categories.list')
    ]);
    setLoading(false);

    if (!isGasSuccess(recRes)) {
      setError(recRes.message || 'Gagal memuat daftar resep.');
      return;
    }
    if (!isGasSuccess(catRes)) {
      setError(catRes.message || 'Gagal memuat kategori masakan.');
      return;
    }
    setRecipes(recRes.data.items);
    setCategories(catRes.data.items);
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    const [recRes, catRes] = await Promise.all([
      callGasApi<{ items: RecipeRecord[]; total: number }>(
        'recipes.list',
        { include_drafts: true },
        { requireAuth: true }
      ),
      callGasApi<{ items: CategoryRecord[]; total: number }>('categories.list')
    ]);
    setLoading(false);
    if (isGasSuccess(recRes)) {
      setAdminRecipes(recRes.data.items);
      setRecipes(recRes.data.items.filter((r) => r.status === 'PUBLISHED'));
    }
    if (isGasSuccess(catRes)) {
      setCategories(catRes.data.items);
    }
  }, []);

  useEffect(() => {
    registerSessionExpiredCallback(() => {
      setIsAdminAuthed(false);
      setRoute('admin_login');
      pushToast('error', 'Sesi admin berakhir. Silakan masuk kembali.');
    });
    void loadPublicData();
  }, [loadPublicData, pushToast]);

  const handleToggleFavorite = (recipeId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(recipeId);
      const next = exists ? prev.filter((id) => id !== recipeId) : [...prev, recipeId];
      saveFavoriteIds(next);
      pushToast('info', exists ? 'Resep dihapus dari favorit.' : 'Resep disimpan ke favorit.');
      return next;
    });
  };

  const handleOpenRecipe = (rec: RecipeRecord, autoPrint = false) => {
    setSelectedRecipe(rec);
    setRoute('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (autoPrint) {
      window.setTimeout(() => window.print(), 250);
    }
  };

  const handleOpenAdmin = () => {
    if (isAdminAuthed && getSession()) {
      setRoute('admin');
      void loadAdminData();
    } else {
      setRoute('admin_login');
    }
  };

  const handleAdminLogout = async () => {
    await callGasApi('auth.logout', {}, { requireAuth: true });
    clearSession();
    setIsAdminAuthed(false);
    setRoute('catalog');
    pushToast('info', 'Anda telah keluar dari Panel Admin.');
  };

  const handleJumpCategories = () => {
    setRoute('catalog');
    window.setTimeout(() => {
      document.getElementById('kategori-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const catNameMap = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <>
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />

      {(route === 'catalog' || route === 'detail' || route === 'favorites') && (
        <PublicNavbar
          activeView={route}
          favoriteCount={favoriteIds.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigate={(view) => {
            setRoute(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onJumpCategories={handleJumpCategories}
          onOpenAdmin={handleOpenAdmin}
        />
      )}

      {route === 'catalog' && (
        <CatalogView
          recipes={recipes}
          categories={categories}
          favoriteIds={favoriteIds}
          loading={loading}
          error={error}
          searchQuery={searchQuery}
          selectedCategoryId={selectedCategoryId}
          selectedDifficulty={selectedDifficulty}
          onSelectCategory={setSelectedCategoryId}
          onSelectDifficulty={setSelectedDifficulty}
          onResetFilters={() => {
            setSearchQuery('');
            setSelectedCategoryId('');
            setSelectedDifficulty('');
          }}
          onRetry={() => void loadPublicData()}
          onToggleFavorite={handleToggleFavorite}
          onOpenRecipe={(r) => handleOpenRecipe(r, false)}
          onOpenAdmin={handleOpenAdmin}
        />
      )}

      {route === 'detail' && selectedRecipe && (
        <RecipeDetailView
          recipe={selectedRecipe}
          categoryName={catNameMap.get(selectedRecipe.category_id) || 'Masakan Nusantara'}
          isFavorite={favoriteIds.includes(selectedRecipe.id)}
          onBack={() => setRoute('catalog')}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      {route === 'favorites' && (
        <FavoritesView
          recipes={recipes}
          categories={categories}
          favoriteIds={favoriteIds}
          onToggleFavorite={handleToggleFavorite}
          onOpenRecipe={handleOpenRecipe}
          onBackToCatalog={() => setRoute('catalog')}
        />
      )}

      {route === 'admin_login' && (
        <Suspense fallback={<div className="p-10 text-center text-sm text-[#526A63]">Memuat halaman login...</div>}>
          <AdminLoginView
            onSuccess={() => {
              setIsAdminAuthed(true);
              setRoute('admin');
              pushToast('success', 'Selamat datang di Panel Admin DapurResep.');
              void loadAdminData();
            }}
            onBackToCatalog={() => setRoute('catalog')}
          />
        </Suspense>
      )}

      {route === 'admin' && (
        <AdminShell
          activeTab={adminTab}
          onSelectTab={setAdminTab}
          onBackToCatalog={() => {
            setRoute('catalog');
            void loadPublicData();
          }}
          onLogout={() => void handleAdminLogout()}
        >
          <Suspense fallback={<div className="p-10 text-center text-sm text-[#526A63]">Memuat Panel Admin...</div>}>
            {adminTab === 'recipes' && (
              <AdminRecipesView
                recipes={adminRecipes}
                categories={categories}
                loading={loading}
                onRefresh={() => void loadAdminData()}
                onNotify={pushToast}
              />
            )}
            {adminTab === 'categories' && (
              <AdminCategoriesView
                categories={categories}
                recipes={adminRecipes}
                onRefresh={() => void loadAdminData()}
                onNotify={pushToast}
              />
            )}
            {adminTab === 'system' && (
              <AdminSystemView
                onDataChanged={() => void loadAdminData()}
                onNotify={pushToast}
              />
            )}
          </Suspense>
        </AdminShell>
      )}
    </>
  );
}
