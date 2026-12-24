import { Download, Share, Smartphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

const DISMISS_KEY = 'dapurresep_pwa_dismissed_v1';

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mediaStandalone = window.matchMedia?.('(display-mode: standalone)').matches;
  const navStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return Boolean(mediaStandalone || navStandalone);
}

function isIosSafariBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && isSafari;
}

export function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [installed, setInstalled] = useState<boolean>(() => isRunningStandalone());

  useEffect(() => {
    if (installed) return;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    if (isIosSafariBrowser()) {
      setShowIosGuide(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [installed]);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Abaikan jika storage diblokir
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstalled(true);
    }
    setDeferredPrompt(null);
  };

  if (installed || dismissed || (!deferredPrompt && !showIosGuide)) {
    return null;
  }

  return (
    <aside
      aria-label="Pasang aplikasi DapurResep"
      className="no-print fixed bottom-20 left-3 right-3 z-40 mx-auto max-w-md lg:bottom-5 lg:left-auto lg:right-5"
    >
      <div className="flex items-start gap-3 rounded-2xl border border-[#0F766E]/25 bg-white/95 p-3.5 shadow-lg backdrop-blur-md">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-sm">
          <Smartphone className="h-5 w-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#132A24] leading-snug">
            Pasang DapurResep di perangkat Anda
          </p>
          {deferredPrompt ? (
            <p className="mt-0.5 text-xs text-[#526A63] leading-relaxed">
              Akses lebih cepat dari layar utama dan tetap rapi saat dipakai di dapur.
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-[#526A63] leading-relaxed">
              Ketuk ikon <Share className="inline h-3.5 w-3.5 text-[#0F766E] -mt-0.5" aria-hidden="true" />{' '}
              <strong>Bagikan</strong> di Safari lalu pilih <strong>Tambah ke Layar Utama</strong>.
            </p>
          )}

          {deferredPrompt && (
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleInstall()}
                className="tactile-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#0F766E] px-3.5 text-xs font-bold text-white hover:bg-[#115E59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Pasang Aplikasi
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="min-h-[36px] rounded-full px-2.5 text-xs font-semibold text-[#526A63] hover:bg-[#F3EFE6]"
              >
                Nanti saja
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Tutup banner pasang aplikasi"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#526A63] hover:bg-[#F3EFE6]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
