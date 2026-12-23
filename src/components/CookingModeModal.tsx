import { useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  BellRing,
  Check,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Timer,
  X
} from 'lucide-react';
import { extractStepMinutes } from '../lib/kitchenUtils';

interface CookingModeModalProps {
  recipeTitle: string;
  servingsLabel: string;
  ingredients: string[];
  steps: string[];
  stepTimers: number[];
  initialStepIndex?: number;
  checkedIngredientIndices: number[];
  onToggleIngredient: (idx: number) => void;
  onClose: () => void;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

function playGentleChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.16;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // Abaikan jika browser memblokir audio otomatis
  }
}

function formatTimerClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CookingModeModal({
  recipeTitle,
  servingsLabel,
  ingredients,
  steps,
  stepTimers,
  initialStepIndex = 0,
  checkedIngredientIndices,
  onToggleIngredient,
  onClose
}: CookingModeModalProps) {
  const [stepIdx, setStepIdx] = useState(() =>
    Math.min(Math.max(0, initialStepIndex), Math.max(0, steps.length - 1))
  );
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next');
  const [showIngredients, setShowIngredients] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const currentStepText = steps[stepIdx] || '';
  const detectedMinutes = extractStepMinutes(currentStepText, stepTimers[stepIdx]);

  const [totalDurationSec, setTotalDurationSec] = useState<number>(() => detectedMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => detectedMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const goNextStep = () => {
    setSlideDir('next');
    setStepIdx((i) => Math.min(steps.length - 1, i + 1));
  };

  const goPrevStep = () => {
    setSlideDir('prev');
    setStepIdx((i) => Math.max(0, i - 1));
  };

  // Sinkronkan timer bawaan saat pindah langkah
  useEffect(() => {
    const mins = extractStepMinutes(steps[stepIdx] || '', stepTimers[stepIdx]);
    const secs = mins * 60;
    setTotalDurationSec(secs);
    setSecondsLeft(secs);
    setTimerRunning(false);
    setTimerFinished(false);
  }, [stepIdx, steps, stepTimers]);

  // Screen Wake Lock agar layar HP tidak mati saat tangan berminyak
  useEffect(() => {
    let cancelled = false;
    const nav = navigator as unknown as {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };

    const requestLock = async () => {
      if (!nav.wakeLock) return;
      try {
        const sentinel = await nav.wakeLock.request('screen');
        if (!cancelled) {
          wakeLockRef.current = sentinel;
          setWakeLockActive(true);
        } else {
          await sentinel.release();
        }
      } catch {
        setWakeLockActive(false);
      }
    };

    void requestLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void requestLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (wakeLockRef.current) {
        void wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    };
  }, []);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          setTimerFinished(true);
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Keyboard navigation (Esc, Left, Right)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setSlideDir('next');
        setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      }
      if (e.key === 'ArrowLeft') {
        setSlideDir('prev');
        setStepIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, steps.length]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    if (!touch || touchStartXRef.current === null || touchStartYRef.current === null) return;
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    // Swipe horizontal dominan (> 48px)
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0 && stepIdx < steps.length - 1) goNextStep();
      else if (dx > 0 && stepIdx > 0) goPrevStep();
    }
  };

  const progressPct = steps.length > 0 ? Math.round(((stepIdx + 1) / steps.length) * 100) : 100;

  // Circular SVG Timer Ring geometry
  const ringRadius = 44;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringFraction =
    totalDurationSec > 0 ? Math.min(1, Math.max(0, secondsLeft / totalDurationSec)) : 0;
  const ringDashOffset = ringCircumference * (1 - ringFraction);
  const isUrgentPulse = (timerRunning && secondsLeft > 0 && secondsLeft <= 10) || timerFinished;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Mode Masak Hands-Free — ${recipeTitle}`}
      className="no-print animate-modal-enter fixed inset-0 z-50 flex flex-col bg-[#132A24] text-[#FDFBF7]"
    >
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 px-4 sm:px-8 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-3 py-1 text-xs font-bold text-white">
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              {wakeLockActive ? 'Layar Tetap Menyala' : 'Mode Fokus Masak'}
            </span>
            <span className="text-xs font-semibold text-[#A7F3D0] tabular-nums">
              {servingsLabel}
            </span>
          </div>
          <h2 className="mt-1 truncate text-lg sm:text-xl font-extrabold text-white">
            {recipeTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowIngredients((v) => !v)}
            className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A]"
          >
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums">
              Bahan ({checkedIngredientIndices.length}/{ingredients.length})
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Mode Masak"
            className="tactile-btn inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-white/10">
        <div
          className="h-full bg-[#FDE68A] transition-all duration-300 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Content (Swipeable di mobile) */}
      <div
        className="relative flex flex-1 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-5 sm:px-10 py-8">
          <div className="w-full max-w-3xl space-y-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center rounded-full bg-[#FEF3C7] px-4 py-1.5 text-sm font-extrabold text-[#92400E] tabular-nums">
                Langkah {stepIdx + 1} dari {steps.length}
              </span>
              {detectedMinutes > 0 && (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FDE68A] tabular-nums">
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  Estimasi {detectedMinutes} menit
                </span>
              )}
            </div>

            {/* Directional animated step text */}
            <p
              key={`${stepIdx}-${slideDir}`}
              className={`${
                slideDir === 'next' ? 'animate-step-next' : 'animate-step-prev'
              } text-2xl sm:text-3xl md:text-4xl font-bold leading-snug text-white`}
            >
              {currentStepText}
            </p>

            {/* Built-in Step Timer Card with Circular SVG Progress Ring */}
            <div
              className={`rounded-2xl border p-5 backdrop-blur-sm transition-colors ${
                timerFinished
                  ? 'border-[#FDE68A] bg-[#FDE68A]/15'
                  : 'border-white/20 bg-white/10'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  {/* Circular SVG Progress Ring */}
                  <div
                    className={`relative flex h-24 w-24 shrink-0 items-center justify-center ${
                      isUrgentPulse ? 'animate-ring-pulse' : ''
                    }`}
                  >
                    <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                      <circle
                        cx="50"
                        cy="50"
                        r={ringRadius}
                        fill="none"
                        stroke="rgba(255,255,255,0.14)"
                        strokeWidth="6"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={ringRadius}
                        fill="none"
                        stroke={timerFinished || secondsLeft <= 10 ? '#FDE68A' : '#34D399'}
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringDashOffset}
                        style={{ transition: 'stroke-dashoffset 450ms linear, stroke 250ms ease' }}
                      />
                    </svg>
                    <span className="absolute text-lg font-extrabold tracking-tight text-white tabular-nums">
                      {formatTimerClock(secondsLeft)}
                    </span>
                  </div>

                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A7F3D0]">
                      {timerFinished ? (
                        <>
                          <BellRing className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
                          Waktu Selesai!
                        </>
                      ) : (
                        <>
                          <Timer className="h-4 w-4" aria-hidden="true" />
                          Timer Langkah
                        </>
                      )}
                    </p>
                    <p className="mt-1 text-sm text-white/75">
                      {timerRunning
                        ? 'Menghitung mundur... alarm berbunyi saat selesai.'
                        : secondsLeft > 0
                          ? 'Tekan Mulai Timer saat langkah dimulai.'
                          : 'Tambah +1 mnt atau +5 mnt bila perlu timer.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (secondsLeft === 0) {
                        const fallbackSec = Math.max(60, detectedMinutes * 60);
                        setTotalDurationSec(fallbackSec);
                        setSecondsLeft(fallbackSec);
                      }
                      setTimerFinished(false);
                      setTimerRunning((r) => !r);
                    }}
                    className="tactile-btn inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#FDE68A] px-5 text-sm font-extrabold text-[#132A24] hover:bg-[#FCD34D]"
                  >
                    {timerRunning ? (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        Jeda
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" aria-hidden="true" />
                        {secondsLeft > 0 ? 'Mulai Timer' : 'Mulai 1 Mnt'}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerFinished(false);
                      setSecondsLeft((prev) => {
                        const next = prev + 60;
                        setTotalDurationSec((tot) => Math.max(tot, next));
                        return next;
                      });
                    }}
                    className="tactile-btn inline-flex min-h-[48px] items-center rounded-full border border-white/25 bg-white/10 px-4 text-sm font-bold text-white hover:bg-white/20"
                  >
                    +1 mnt
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerFinished(false);
                      setSecondsLeft((prev) => {
                        const next = prev + 300;
                        setTotalDurationSec((tot) => Math.max(tot, next));
                        return next;
                      });
                    }}
                    className="tactile-btn inline-flex min-h-[48px] items-center rounded-full border border-white/25 bg-white/10 px-4 text-sm font-bold text-white hover:bg-white/20"
                  >
                    +5 mnt
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerFinished(false);
                      const resetSec = detectedMinutes * 60;
                      setTotalDurationSec(resetSec);
                      setSecondsLeft(resetSec);
                    }}
                    aria-label="Reset timer langkah"
                    className="tactile-btn inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <p className="text-center text-xs text-white/50 sm:hidden">
              Geser kiri atau kanan pada layar untuk berpindah langkah
            </p>
          </div>
        </div>

        {/* Slide-over Ingredients Drawer */}
        {showIngredients && (
          <aside className="animate-step-next absolute inset-y-0 right-0 z-10 w-full max-w-sm overflow-y-auto border-l border-white/15 bg-[#1B3A32] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <h3 className="text-base font-extrabold text-white">
                Checklist Bahan ({servingsLabel})
              </h3>
              <button
                type="button"
                onClick={() => setShowIngredients(false)}
                className="tactile-btn inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Tutup daftar bahan"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="mt-3 divide-y divide-white/10">
              {ingredients.map((item, idx) => {
                const checked = checkedIngredientIndices.includes(idx);
                return (
                  <li key={idx}>
                    <label className="flex min-h-[46px] cursor-pointer items-center gap-3 py-2 text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleIngredient(idx)}
                        className="sr-only"
                      />
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          checked
                            ? 'border-[#A7F3D0] bg-[#A7F3D0] text-[#132A24]'
                            : 'border-white/40 bg-transparent'
                        }`}
                        aria-hidden="true"
                      >
                        {checked && (
                          <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                            <path
                              d="M3.5 8.5L6.5 11.5L12.5 4.5"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="check-svg-path"
                            />
                          </svg>
                        )}
                      </span>
                      <span
                        className={`strike-slide ${
                          checked ? 'strike-slide-active text-white/55' : 'text-white font-medium'
                        }`}
                      >
                        {item}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}
      </div>

      {/* Bottom Giant Navigation Controls */}
      <footer className="border-t border-white/15 bg-[#0F231E] px-4 sm:px-8 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={goPrevStep}
            className="tactile-btn inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 text-base font-bold text-white hover:bg-white/20 disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Sebelumnya
          </button>

          {stepIdx < steps.length - 1 ? (
            <button
              type="button"
              onClick={goNextStep}
              className="tactile-btn inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0F766E] px-5 text-base font-extrabold text-white hover:bg-[#115E59]"
            >
              Langkah Berikutnya
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="tactile-btn inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#FDE68A] px-5 text-base font-extrabold text-[#132A24] hover:bg-[#FCD34D]"
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              Selesai Memasak
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
