import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Database,
  GitBranch,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2
} from 'lucide-react';
import { callGasApi } from '../lib/gasClient';
import { isGasSuccess, type DiagnosticsData } from '../types/contract';
import { StepUpPinModal } from './StepUpPinModal';

interface AdminSystemViewProps {
  onDataChanged: () => void;
  onNotify: (variant: 'success' | 'error' | 'info', message: string) => void;
}

export function AdminSystemView({ onDataChanged, onNotify }: AdminSystemViewProps) {
  const [diag, setDiag] = useState<DiagnosticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [purgeOpen, setPurgeOpen] = useState(false);

  const loadDiagnostics = async () => {
    setLoading(true);
    const res = await callGasApi<DiagnosticsData>('admin.diagnostics', {}, { requireAuth: true });
    setLoading(false);
    if (!isGasSuccess(res)) {
      onNotify('error', res.message || 'Gagal memuat diagnostik sistem.');
      return;
    }
    setDiag(res.data);
  };

  useEffect(() => {
    void loadDiagnostics();
  }, []);

  const handleConfirmPurge = async (stepUpToken: string) => {
    const res = await callGasApi<{ removed_recipes: number; removed_categories: number }>(
      'admin.purgeSeed',
      { stepUpToken },
      { requireAuth: true, requireIdem: true }
    );
    setPurgeOpen(false);
    if (!isGasSuccess(res)) {
      onNotify('error', res.message || 'Gagal membersihkan data contoh.');
      return;
    }
    onNotify('success', res.message);
    onDataChanged();
    void loadDiagnostics();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DDD0] pb-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#132A24]">Sistem &amp; Seed</h1>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EFE6] px-3.5 py-1.5 text-xs font-semibold text-[#3D544E]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          Pembaruan: Baru saja
        </span>
      </div>

      {/* Card 1: Status Koneksi & Skema Database (Persis Stitch) */}
      <section className="rounded-2xl border border-[#E4DDD0] bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E]/10 text-[#0F766E]">
              <Database className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#132A24]">Status Koneksi &amp; Skema Database</h2>
              <p className="text-sm text-[#526A63]">
                Ringkasan versi skema spreadsheet, jumlah baris aktif per sheet, dan kesiapan folder media.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E]/10 px-3 py-1 text-xs font-bold text-[#0F766E]">
            <span className="h-2 w-2 rounded-full bg-[#0F766E]" aria-hidden="true" />
            Terhubung • Normal
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center justify-between rounded-2xl border border-[#E4DDD0] bg-[#F3EFE6]/60 p-4">
            <div>
              <p className="text-xs font-semibold text-[#526A63]">Versi Skema</p>
              <p className="mt-1 font-mono text-lg font-extrabold text-[#132A24]">
                v{diag?.schema_version || '1.0.0'}-prod
              </p>
            </div>
            <GitBranch className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#E4DDD0] bg-[#F3EFE6]/60 p-4">
            <div>
              <p className="text-xs font-semibold text-[#526A63]">Folder Upload Drive</p>
              <p className="mt-1 font-mono text-sm font-bold text-[#132A24]">
                {diag?.drive_folder_name || '/DapurResep_Uploads/recipes'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#0F766E]/30 bg-white px-3 py-1 text-xs font-bold text-[#0F766E]">
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              {diag?.drive_ready !== false ? 'Siap' : 'Perlu Setup'}
            </span>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-[#526A63] mb-3">Total Baris per Sheet</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[#E4DDD0] bg-[#FDFBF7] p-4">
              <p className="text-xs font-bold tracking-wider text-[#526A63]">RECIPES</p>
              <p className="mt-1 text-2xl font-extrabold text-[#132A24] tabular-nums">
                {diag?.counts.recipes_total ?? '-'}
              </p>
              <p className="mt-1 text-xs text-[#526A63] tabular-nums">
                {diag ? `${diag.counts.recipes_seed} baris seed • ${diag.counts.recipes_admin} buatan admin` : 'Memuat...'}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4DDD0] bg-[#FDFBF7] p-4">
              <p className="text-xs font-bold tracking-wider text-[#526A63]">CATEGORIES</p>
              <p className="mt-1 text-2xl font-extrabold text-[#132A24] tabular-nums">
                {diag?.counts.categories_total ?? '-'}
              </p>
              <p className="mt-1 text-xs text-[#526A63]">Kategori aktif</p>
            </div>

            <div className="rounded-2xl border border-[#E4DDD0] bg-[#FDFBF7] p-4">
              <p className="text-xs font-bold tracking-wider text-[#526A63]">AUDIT_LOGS</p>
              <p className="mt-1 text-2xl font-extrabold text-[#132A24] tabular-nums">
                {diag?.counts.audit_logs_total ?? '-'}
              </p>
              <p className="mt-1 text-xs text-[#526A63]">Tercatat otomatis</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E4DDD0]/70 pt-4">
          <button
            type="button"
            onClick={() => void loadDiagnostics()}
            disabled={loading}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/70 px-5 text-sm font-semibold text-[#132A24] hover:bg-[#E4DDD0]/70"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Muat Ulang Diagnostik
          </button>
        </div>
      </section>

      {/* Card 2: Bersihkan Data Contoh (Seed) */}
      <section className="rounded-2xl border border-[#E4DDD0] bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#132A24]">Bersihkan Data Contoh (Seed)</h2>
            <p className="mt-1 text-sm text-[#3D544E] leading-relaxed">
              Tindakan ini hanya menghapus baris resep contoh yang ditandai{' '}
              <code className="rounded bg-[#F3EFE6] px-1.5 py-0.5 font-mono text-xs font-bold">
                is_seed = TRUE
              </code>
              . Seluruh resep buatan admin dan kategori yang masih digunakan tetap aman.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4DDD0] bg-[#F3EFE6]/60 p-4">
          <div className="flex items-center gap-2 text-sm text-[#132A24]">
            {diag && diag.counts.recipes_seed === 0 ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span>Tidak ada data contoh tersisa.</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span>
                  Terdeteksi{' '}
                  <strong className="tabular-nums">{diag?.counts.recipes_seed ?? 0} resep contoh</strong> (
                  <code className="font-mono text-xs">is_seed = TRUE</code>) siap dibersihkan.
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={!diag || diag.counts.recipes_seed === 0}
            onClick={() => setPurgeOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-red-300 bg-white px-5 text-sm font-semibold text-[#B91C1C] hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Hapus Data Seed
          </button>
        </div>
      </section>

      <StepUpPinModal
        open={purgeOpen}
        title="Hapus Seluruh Data Contoh?"
        description="Hanya baris dengan penanda is_seed = TRUE yang akan dihapus dari Google Sheets. Resep buatan admin tetap utuh."
        confirmLabel="Hapus Data Seed"
        targetAction="admin.purgeSeed"
        onCancel={() => setPurgeOpen(false)}
        onVerified={handleConfirmPurge}
      />
    </div>
  );
}
