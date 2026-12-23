import { useEffect, useState } from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { callGasApi, isSimulationMode } from '../lib/gasClient';
import { isGasSuccess, type StepUpAction } from '../types/contract';

interface StepUpPinModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  targetAction: StepUpAction;
  onCancel: () => void;
  onVerified: (stepUpToken: string) => Promise<void>;
}

export function StepUpPinModal({
  open,
  title,
  description,
  confirmLabel,
  targetAction,
  onCancel,
  onVerified
}: StepUpPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setPin('');
      setError('');
      setSubmitting(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onCancel]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin.trim())) {
      setError('Masukkan 6 digit angka PIN Step-Up Admin.');
      return;
    }

    setSubmitting(true);
    setError('');

    const verifyRes = await callGasApi<{ stepUpToken: string }>(
      'auth.verifyPin',
      { pin: pin.trim(), targetAction },
      { requireAuth: true }
    );

    if (!isGasSuccess(verifyRes)) {
      setError(verifyRes.message || 'PIN Step-Up tidak cocok.');
      setSubmitting(false);
      return;
    }

    try {
      await onVerified(verifyRes.data.stepUpToken);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#132A24]/45 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stepup-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-[#E4DDD0] bg-white p-6 shadow-xl max-h-[90dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#B91C1C]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="stepup-modal-title" className="text-lg font-bold text-[#132A24]">
                {title}
              </h2>
              <p className="text-xs font-medium text-[#526A63]">Verifikasi Step-Up PIN (6 digit)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Tutup dialog"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#526A63] hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#3D544E] leading-relaxed">{description}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="stepup-pin-input" className="block text-sm font-semibold text-[#132A24] mb-1.5">
              PIN Admin (6 Digit)
            </label>
            <input
              id="stepup-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              className="w-full min-h-[44px] rounded-xl border border-[#E4DDD0] bg-[#FDFBF7] px-4 py-2.5 text-base sm:text-sm tracking-[0.35em] font-mono text-[#132A24] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25"
            />
            {isSimulationMode() && (
              <p className="mt-1.5 text-xs text-[#526A63]">
                Mode Simulasi aktif — gunakan PIN contoh <code className="font-mono font-semibold">123456</code>.
              </p>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#B91C1C]" role="alert">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="min-h-[44px] rounded-full border border-[#E4DDD0] bg-white px-5 py-2 text-sm font-semibold text-[#132A24] hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || pin.length !== 6}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#B91C1C] px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Memverifikasi...' : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
