import { useState } from 'react';
import { AlertTriangle, Archive, Pencil, Plus, X } from 'lucide-react';
import { callGasApi } from '../lib/gasClient';
import {
  isGasSuccess,
  type CategoryRecord,
  type RecipeRecord
} from '../types/contract';
import { StepUpPinModal } from './StepUpPinModal';

interface AdminCategoriesViewProps {
  categories: CategoryRecord[];
  recipes: RecipeRecord[];
  onRefresh: () => void;
  onNotify: (variant: 'success' | 'error' | 'info', message: string) => void;
}

export function AdminCategoriesView({
  categories,
  recipes,
  onRefresh,
  onNotify
}: AdminCategoriesViewProps) {
  const [conflictAlert, setConflictAlert] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryRecord | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [archivingCat, setArchivingCat] = useState<CategoryRecord | null>(null);

  const countActiveRecipes = (catId: string) =>
    recipes.filter((r) => r.category_id === catId && r.status !== 'ARCHIVED').length;

  const openCreate = () => {
    setEditingCat(null);
    setName('');
    setDescription('');
    setSortOrder(String(categories.length + 1));
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryRecord) => {
    setEditingCat(cat);
    setName(cat.name);
    setDescription(cat.description);
    setSortOrder(String(cat.sort_order));
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Nama kategori wajib diisi.');
      return;
    }
    setSaving(true);
    setFormError('');

    const payload: Record<string, unknown> = {
      name: name.trim(),
      description: description.trim(),
      sort_order: Math.max(1, Number(sortOrder) || 1)
    };
    if (editingCat) {
      payload.id = editingCat.id;
      payload.expected_updated_at = editingCat.updated_at;
    }

    const res = await callGasApi<{ item: CategoryRecord }>(
      editingCat ? 'categories.update' : 'categories.create',
      payload,
      { requireAuth: true, requireIdem: true }
    );

    setSaving(false);
    if (!isGasSuccess(res)) {
      setFormError(res.message || 'Gagal menyimpan kategori.');
      return;
    }
    setModalOpen(false);
    onNotify('success', editingCat ? 'Kategori berhasil diperbarui.' : 'Kategori baru berhasil ditambahkan.');
    onRefresh();
  };

  const handleConfirmArchive = async (stepUpToken: string) => {
    if (!archivingCat) return;
    const res = await callGasApi(
      'categories.delete',
      { id: archivingCat.id, stepUpToken },
      { requireAuth: true, requireIdem: true }
    );
    setArchivingCat(null);
    if (!isGasSuccess(res)) {
      if (res.code === 'CONFLICT') {
        setConflictAlert(res.message);
      } else {
        onNotify('error', res.message || 'Gagal mengarsipkan kategori.');
      }
      return;
    }
    setConflictAlert('');
    onNotify('success', `Kategori "${archivingCat.name}" berhasil diarsipkan.`);
    onRefresh();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DDD0] pb-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#132A24]">
          Kelola Kategori Masakan
        </h1>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Kategori
        </button>
      </div>

      {/* Banner Penjaga Konflik Relasi (Persis Stitch) */}
      {conflictAlert && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl border border-[#FDE68A] bg-[#FEF3C7] p-4 text-sm text-[#92400E]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold">Kategori Tidak Dapat Diarsipkan</p>
              <p className="mt-0.5">{conflictAlert}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConflictAlert('')}
            aria-label="Tutup peringatan konflik"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#92400E]/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F3EFE6]/80 text-xs font-bold text-[#526A63] border-b border-[#E4DDD0]">
            <tr>
              <th className="px-4 py-3 w-20">Urutan</th>
              <th className="px-4 py-3">Nama Kategori &amp; Slug</th>
              <th className="px-4 py-3">Deskripsi Singkat</th>
              <th className="px-4 py-3">Resep Aktif</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4DDD0]/70">
            {categories.map((cat) => {
              const count = countActiveRecipes(cat.id);
              return (
                <tr key={cat.id} className="hover:bg-[#FDFBF7]">
                  <td className="px-4 py-3.5 font-bold text-[#132A24] tabular-nums">#{cat.sort_order}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#132A24]">{cat.name}</p>
                    <p className="font-mono text-xs text-[#526A63]">{cat.slug}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[#3D544E]">{cat.description || '-'}</td>
                  <td className="px-4 py-3.5 font-semibold text-[#132A24] tabular-nums">{count} resep</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block rounded-full bg-[#0F766E]/10 px-3 py-0.5 text-xs font-bold text-[#0F766E]">
                      Aktif
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/60 px-3 text-xs font-semibold text-[#132A24]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setArchivingCat(cat)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-red-200 bg-white px-3 text-xs font-semibold text-[#B91C1C]"
                      >
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                        Arsipkan
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card View */}
      <div className="md:hidden space-y-3">
        {categories.map((cat) => (
          <article key={cat.id} className="rounded-2xl border border-[#E4DDD0] bg-white p-4 shadow-sm space-y-2.5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-[#0F766E] tabular-nums">Urutan #{cat.sort_order}</span>
                <h2 className="text-base font-bold text-[#132A24]">{cat.name}</h2>
                <p className="font-mono text-xs text-[#526A63]">{cat.slug}</p>
              </div>
              <span className="rounded-full bg-[#F3EFE6] px-2.5 py-0.5 text-xs font-bold text-[#132A24] tabular-nums">
                {countActiveRecipes(cat.id)} resep
              </span>
            </div>
            <p className="text-sm text-[#3D544E]">{cat.description}</p>
            <div className="flex justify-end gap-2 border-t border-[#E4DDD0]/70 pt-3">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="min-h-[40px] rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/60 px-4 text-xs font-semibold text-[#132A24]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setArchivingCat(cat)}
                className="min-h-[40px] rounded-full border border-red-200 px-4 text-xs font-semibold text-[#B91C1C]"
              >
                Arsipkan
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Modal / Bottom Sheet Tambah & Edit Kategori */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#132A24]/45 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-modal-title"
        >
          <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-[#E4DDD0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 id="cat-modal-title" className="text-lg font-extrabold text-[#132A24]">
                {editingCat ? 'Edit Kategori Masakan' : 'Tambah Kategori Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal kategori"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#526A63] hover:bg-[#F3EFE6]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="cat-name" className="block text-sm font-semibold text-[#132A24] mb-1">
                  Nama Kategori *
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Sambal & Pelengkap"
                  className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2 text-base sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="cat-desc" className="block text-sm font-semibold text-[#132A24] mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  id="cat-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2 text-base sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="cat-order" className="block text-sm font-semibold text-[#132A24] mb-1">
                  Urutan Tampil
                </label>
                <input
                  id="cat-order"
                  type="number"
                  min={1}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-3.5 py-2 text-base sm:text-sm tabular-nums"
                />
              </div>

              {formError && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#B91C1C]">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] rounded-full border border-[#E4DDD0] px-5 text-sm font-semibold text-[#132A24]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] rounded-full bg-[#0F766E] px-6 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <StepUpPinModal
        open={Boolean(archivingCat)}
        title="Arsipkan Kategori?"
        description={`Kategori "${archivingCat?.name || ''}" akan diarsipkan. Sistem akan menolak apabila masih terdapat resep aktif pada kategori ini.`}
        confirmLabel="Arsipkan Kategori"
        targetAction="categories.delete"
        onCancel={() => setArchivingCat(null)}
        onVerified={handleConfirmArchive}
      />
    </div>
  );
}
