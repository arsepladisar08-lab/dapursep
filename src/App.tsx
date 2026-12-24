import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AdminShell, type AdminTab } from './components/AdminShell';
import { CatalogView } from './components/CatalogView';
import { FavoritesView } from './components/FavoritesView';
import { PublicNavbar, type PublicView } from './components/PublicNavbar';
import { PublicRecipeStudioModal, type StudioTab } from './components/PublicRecipeStudioModal';
import { RecipeDetailView } from './components/RecipeDetailView';
import { ShoppingListView } from './components/ShoppingListView';
import { ToastViewport, type ToastItem } from './components/ToastViewport';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { loadFavoriteIds, saveFavoriteIds } from './lib/favoritesStorage';
import {
  callGasApi,
  clearSession,
  getSession,
  registerSessionExpiredCallback
} from './lib/gasClient';
import {
  classifyIngredientAisle,
  loadKitchenNotes,
  loadShoppingList,
  saveKitchenNote,
  saveShoppingList
} from './lib/kitchenUtils';
import {
  isGasSuccess,
  type CategoryRecord,
  type DifficultyLevel,
  type KitchenNote,
  type RecipeRecord,
  type ShoppingAisle,
  type ShoppingItem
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
  const [route, setRoute] = useState<AppRoute>(() => {
    const view = new URLSearchParams(window.location.search).get('view');
    if (view === 'favorites' || view === 'shopping') return view;
    return 'catalog';
  });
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
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>(() => loadShoppingList());
  const [kitchenNotes, setKitchenNotes] = useState<Record<string, KitchenNote>>(() =>
    loadKitchenNotes()
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>('compose');

  const handleOpenStudio = useCallback((tab: StudioTab) => {
    setStudioTab(tab);
    setStudioOpen(true);
  }, []);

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

  const handleAddToShoppingList = (
    recipe: RecipeRecord,
    scaledIngredients: string[],
    targetServings: number
  ) => {
    setShoppingItems((prev) => {
      const existingKeys = new Set(
        prev.map((i) => `${i.recipe_id || ''}:${i.text.toLowerCase()}`)
      );
      const additions: ShoppingItem[] = [];
      for (const line of scaledIngredients) {
        const key = `${recipe.id}:${line.toLowerCase()}`;
        if (existingKeys.has(key)) continue;
        additions.push({
          id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          text: line,
          aisle: classifyIngredientAisle(line),
          recipe_id: recipe.id,
          recipe_title: `${recipe.title} (${targetServings} porsi)`,
          checked: false
        });
      }
      const next = [...additions, ...prev];
      saveShoppingList(next);
      pushToast(
        'success',
        additions.length > 0
          ? `${additions.length} bahan (${targetServings} porsi) masuk Daftar Belanja.`
          : 'Semua bahan resep ini sudah ada di Daftar Belanja.'
      );
      return next;
    });
  };

  const handleToggleShoppingItem = (id: string) => {
    setShoppingItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      );
      saveShoppingList(next);
      return next;
    });
  };

  const handleAddManualShoppingItem = (text: string, aisle: ShoppingAisle) => {
    setShoppingItems((prev) => {
      const next: ShoppingItem[] = [
        {
          id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          text,
          aisle,
          checked: false
        },
        ...prev
      ];
      saveShoppingList(next);
      return next;
    });
    pushToast('info', `"${text}" ditambahkan ke Daftar Belanja.`);
  };

  const handleRemoveShoppingItem = (id: string) => {
    setShoppingItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveShoppingList(next);
      return next;
    });
  };

  const handleClearCheckedShopping = () => {
    setShoppingItems((prev) => {
      const next = prev.filter((item) => !item.checked);
      saveShoppingList(next);
      return next;
    });
    pushToast('info', 'Bahan yang sudah dibeli telah dibersihkan.');
  };

  const handleClearAllShopping = () => {
    saveShoppingList([]);
    setShoppingItems([]);
    pushToast('info', 'Daftar belanja dikosongkan.');
  };

  const handleSaveKitchenNote = (note: KitchenNote) => {
    const updated = saveKitchenNote(note);
    setKitchenNotes(updated);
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

  const handleJumpExplore = () => {
    setRoute('catalog');
    window.setTimeout(() => {
      document.getElementById('jelajahi-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const catNameMap = new Map(categories.map((c) => [c.id, c.name]));
  const pendingShoppingCount = shoppingItems.filter((i) => !i.checked).length;

  return (
    <>
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />

      {(route === 'catalog' ||
        route === 'detail' ||
        route === 'favorites' ||
        route === 'shopping') && (
        <PublicNavbar
          activeView={route}
          favoriteCount={favoriteIds.length}
          shoppingCount={pendingShoppingCount}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigate={(view) => {
            setRoute(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onJumpExplore={handleJumpExplore}
          onOpenStudio={handleOpenStudio}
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
          onSearchChange={setSearchQuery}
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
          onOpenStudio={handleOpenStudio}
          onOpenAdmin={handleOpenAdmin}
        />
      )}

      {route === 'detail' && selectedRecipe && (
        <RecipeDetailView
          recipe={selectedRecipe}
          categoryName={catNameMap.get(selectedRecipe.category_id) || 'Masakan Nusantara'}
          isFavorite={favoriteIds.includes(selectedRecipe.id)}
          kitchenNote={kitchenNotes[selectedRecipe.id]}
          onBack={() => setRoute('catalog')}
          onToggleFavorite={handleToggleFavorite}
          onAddToShoppingList={handleAddToShoppingList}
          onSaveKitchenNote={handleSaveKitchenNote}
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

      {route === 'shopping' && (
        <ShoppingListView
          items={shoppingItems}
          onToggleItem={handleToggleShoppingItem}
          onAddManualItem={handleAddManualShoppingItem}
          onRemoveItem={handleRemoveShoppingItem}
          onClearChecked={handleClearCheckedShopping}
          onClearAll={handleClearAllShopping}
          onCopySuccess={(msg) => pushToast('success', msg)}
          onBackToCatalog={() => setRoute('catalog')}
        />
      )}

      {route === 'admin_login' && (
        <Suspense
          fallback={
            <div className="p-10 text-center text-sm text-[#526A63]">Memuat halaman login...</div>
          }
        >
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
          <Suspense
            fallback={
              <div className="p-8 text-center text-sm text-[#526A63]">Memuat modul admin...</div>
            }
          >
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

      <PwaInstallBanner />

      <PublicRecipeStudioModal
        open={studioOpen}
        initialTab={studioTab}
        categories={categories}
        onClose={() => setStudioOpen(false)}
        onPublished={(newRecipe, msg) => {
          setRecipes((prev) => [newRecipe, ...prev.filter((r) => r.id !== newRecipe.id)]);
          setAdminRecipes((prev) =>
            prev.length > 0 ? [newRecipe, ...prev.filter((r) => r.id !== newRecipe.id)] : prev
          );
          setStudioOpen(false);
          pushToast('success', msg);
        }}
      />
    </>
  );
}
