import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  variant: 'success' | 'error' | 'info';
  message: string;
}

interface ToastViewportProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed top-4 right-4 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm"
      role="region"
      aria-label="Notifikasi"
    >
      {toasts.map((t) => {
        const accentClass =
          t.variant === 'success'
            ? 'border-l-[#0F766E]'
            : t.variant === 'error'
              ? 'border-l-[#B91C1C]'
              : 'border-l-[#92400E]';
        const Icon =
          t.variant === 'success' ? CheckCircle2 : t.variant === 'error' ? AlertCircle : Info;
        const iconColor =
          t.variant === 'success'
            ? 'text-[#0F766E]'
            : t.variant === 'error'
              ? 'text-[#B91C1C]'
              : 'text-[#92400E]';

        return (
          <div
            key={t.id}
            role="status"
            className={`animate-toast-enter flex items-start gap-3 rounded-xl border border-[#E4DDD0] border-l-4 ${accentClass} bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg`}
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
            <p className="flex-1 text-sm font-medium text-[#132A24]">{t.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="tactile-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#526A63] hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
