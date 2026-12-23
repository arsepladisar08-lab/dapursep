import { useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { callGasApi, isSimulationMode, setSession } from '../lib/gasClient';
import { isGasSuccess, type AdminSession } from '../types/contract';

interface AdminLoginViewProps {
  onSuccess: () => void;
  onBackToCatalog: () => void;
}

export function AdminLoginView({ onSuccess, onBackToCatalog }: AdminLoginViewProps) {
  const [passphrase, setPassphrase] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passphrase.trim().length < 12) {
      setError('Passphrase admin wajib minimal 12 karakter.');
      return;
    }

    setSubmitting(true);
    setError('');

    const res = await callGasApi<AdminSession>('auth.login', {
      passphrase: passphrase.trim()
    });

    setSubmitting(false);

    if (!isGasSuccess(res)) {
      setError(res.message || 'Gagal masuk. Periksa kembali passphrase admin.');
      return;
    }

    setSession(res.data);
    onSuccess();
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[24px] border border-[#E4DDD0] bg-white p-7 sm:p-8 shadow-sm">
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#F3EFE6] px-4 py-1.5 text-xs font-bold text-[#132A24]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F766E] text-white">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            DapurResep • Panel Admin
          </span>
        </div>

        <h1 className="mt-5 text-center text-2xl font-extrabold tracking-tight text-[#132A24]">
          Masuk ke Ruang Pengelola
        </h1>
        <p className="mt-2 text-center text-sm text-[#3D544E]">
          Masukkan passphrase admin untuk mengelola koleksi resep DapurResep.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-passphrase" className="block text-sm font-semibold text-[#132A24] mb-1.5">
              Passphrase Admin
            </label>
            <div className="relative">
              <input
                id="admin-passphrase"
                type={showPass ? 'text' : 'password'}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Masukkan passphrase admin"
                autoComplete="current-password"
                className="w-full min-h-[46px] rounded-full border border-[#E4DDD0] bg-[#F3EFE6]/70 pl-4 pr-12 py-2.5 text-base sm:text-sm text-[#132A24] placeholder:text-[#526A63] focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Sembunyikan passphrase' : 'Tampilkan passphrase'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full text-[#3D544E] hover:bg-[#E4DDD0]/50"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[#526A63]">
              Minimal 12 karakter kombinasi huruf, angka, atau simbol.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#B91C1C]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] rounded-full bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            {submitting ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}
          </button>

          {/* Gate W-09: Tombol pengisi demo HANYA dirender pada Mode Simulasi lokal */}
          {isSimulationMode() && (
            <div className="rounded-2xl border border-dashed border-[#E4DDD0] bg-[#FDFBF7] p-3 text-center">
              <p className="text-xs text-[#526A63]">Mode Simulasi aktif (URL `/exec` belum diatur)</p>
              <button
                type="button"
                onClick={() => setPassphrase('dapurresep-admin-2026')}
                className="mt-1.5 text-xs font-bold text-[#0F766E] hover:underline"
              >
                Isi Passphrase Simulasi
              </button>
            </div>
          )}
        </form>
      </div>

      <button
        type="button"
        onClick={onBackToCatalog}
        className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-semibold text-[#3D544E] hover:text-[#132A24]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Katalog Publik
      </button>
    </main>
  );
}
