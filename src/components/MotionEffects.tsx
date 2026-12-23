import { useEffect, useRef, useState, type ReactNode } from 'react';

type ScrollDirection = 'down' | 'up';

let currentScrollDir: ScrollDirection = 'down';
let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
let scrollListenersAttached = false;

function ensureScrollDirectionListener() {
  if (scrollListenersAttached || typeof window === 'undefined') return;
  scrollListenersAttached = true;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      if (Math.abs(y - lastScrollY) > 2) {
        currentScrollDir = y >= lastScrollY ? 'down' : 'up';
        lastScrollY = y;
      }
    },
    { passive: true }
  );
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return reduced;
}

/**
 * Bidirectional viewport observer: reveals on scroll DOWN and resets when scrolled out,
 * so scrolling back UP replays smoothly from the opposite direction.
 */
function useBidirectionalReveal<T extends HTMLElement = HTMLDivElement>(threshold = 0.08) {
  const ref = useRef<T | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [entryDir, setEntryDir] = useState<ScrollDirection>('down');

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    ensureScrollDirectionListener();
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setEntryDir(currentScrollDir);
            setVisible(true);
          } else {
            // Reset once completely outside viewport so scrolling back up/down re-triggers
            setVisible(false);
          }
        }
      },
      { threshold, rootMargin: '0px 0px -16px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, threshold]);

  return { ref, visible: reducedMotion || visible, entryDir, reducedMotion };
}

/**
 * 1. Bidirectional Staggered Reveal (berlaku untuk scroll ke atas maupun ke bawah)
 */
export function StaggerReveal({
  children,
  index = 0,
  staggerMs = 65,
  className = ''
}: {
  children: ReactNode;
  index?: number;
  staggerMs?: number;
  className?: string;
}) {
  const { ref, visible, entryDir, reducedMotion } = useBidirectionalReveal(0.06);
  const delay = Math.min(index * staggerMs, 360);
  const hiddenTranslate = entryDir === 'down' ? 'translate3d(0, 22px, 0)' : 'translate3d(0, -22px, 0)';

  return (
    <div
      ref={ref}
      className={className}
      style={
        reducedMotion
          ? undefined
          : {
              opacity: visible ? 1 : 0,
              transform: visible ? 'translate3d(0, 0, 0)' : hiddenTranslate,
              transition: `opacity 460ms cubic-bezier(0.16, 1, 0.3, 1) ${visible ? delay : 0}ms, transform 520ms cubic-bezier(0.16, 1, 0.3, 1) ${visible ? delay : 0}ms`,
              willChange: 'transform, opacity'
            }
      }
    >
      {children}
    </div>
  );
}

/**
 * 2. Typewriter Effect with Blinking Cursor
 */
export function TypewriterText({
  phrases,
  typingSpeedMs = 48,
  deletingSpeedMs = 26,
  pauseMs = 2200,
  className = ''
}: {
  phrases: string[];
  typingSpeedMs?: number;
  deletingSpeedMs?: number;
  pauseMs?: number;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reducedMotion || phrases.length === 0) return;
    const current = phrases[phraseIdx % phrases.length] || '';

    if (!deleting && charCount < current.length) {
      const t = window.setTimeout(() => setCharCount((c) => c + 1), typingSpeedMs);
      return () => window.clearTimeout(t);
    }
    if (!deleting && charCount === current.length) {
      if (phrases.length === 1) return;
      const t = window.setTimeout(() => setDeleting(true), pauseMs);
      return () => window.clearTimeout(t);
    }
    if (deleting && charCount > 0) {
      const t = window.setTimeout(() => setCharCount((c) => c - 1), deletingSpeedMs);
      return () => window.clearTimeout(t);
    }
    setDeleting(false);
    setPhraseIdx((i) => (i + 1) % phrases.length);
  }, [charCount, deleting, deletingSpeedMs, pauseMs, phraseIdx, phrases, reducedMotion, typingSpeedMs]);

  const activeText = reducedMotion
    ? phrases[0] || ''
    : (phrases[phraseIdx % phrases.length] || '').slice(0, charCount);

  return (
    <span className={`inline-flex items-baseline ${className}`}>
      <span>{activeText}</span>
      {!reducedMotion && (
        <span
          aria-hidden="true"
          className="animate-cursor-blink ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-[#0F766E]"
        />
      )}
    </span>
  );
}

/**
 * 3. Number Counting Animation with Cubic Ease-Out
 */
export function CountUpNumber({
  value,
  durationMs = 760,
  suffix = '',
  className = ''
}: {
  value: number;
  durationMs?: number;
  suffix?: string;
  className?: string;
}) {
  const { ref, visible, reducedMotion } = useBidirectionalReveal<HTMLSpanElement>(0.1);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reducedMotion || !visible) {
      setDisplay(reducedMotion ? value : 0);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const target = Number.isFinite(value) ? value : 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [durationMs, reducedMotion, value, visible]);

  return (
    <span ref={ref} className={`tabular-nums inline-block ${className}`}>
      {display}
      {suffix}
    </span>
  );
}

/**
 * 4. Marker Highlight Behind Text (turmeric/amber sweep)
 */
export function MarkerHighlight({
  children,
  tone = 'amber',
  className = ''
}: {
  children: ReactNode;
  tone?: 'amber' | 'emerald';
  className?: string;
}) {
  const { ref, visible, reducedMotion } = useBidirectionalReveal<HTMLSpanElement>(0.15);
  const bgClass = tone === 'emerald' ? 'bg-[#CCFBF1]' : 'bg-[#FDE68A]/85';

  return (
    <span ref={ref} className={`relative inline-block px-1 -mx-1 ${className}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-[0.06em] h-[0.44em] rounded-[4px] ${bgClass}`}
        style={
          reducedMotion
            ? undefined
            : {
                transform: visible ? 'scaleX(1)' : 'scaleX(0)',
                transformOrigin: 'left center',
                transition: 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1) 120ms'
              }
        }
      />
      <span className="relative z-10">{children}</span>
    </span>
  );
}

/**
 * 5. Rise Squiggle Underline (hand-drawn organic SVG wave rising beneath text)
 */
export function RiseSquiggle({
  children,
  strokeColor = '#0F766E',
  className = ''
}: {
  children: ReactNode;
  strokeColor?: string;
  className?: string;
}) {
  const { ref, visible, reducedMotion } = useBidirectionalReveal<HTMLSpanElement>(0.15);

  return (
    <span ref={ref} className={`relative inline-block pb-1.5 ${className}`}>
      <span>{children}</span>
      <svg
        viewBox="0 0 180 12"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 -bottom-0.5 h-2.5 w-full overflow-visible"
        style={
          reducedMotion
            ? undefined
            : {
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(5px)',
                transition: 'opacity 420ms ease 100ms, transform 480ms cubic-bezier(0.16, 1, 0.3, 1) 100ms'
              }
        }
      >
        <path
          d="M2 8.5C22 2.5 42 11 62 6.5C82 2 102 10.5 122 6C142 1.8 160 9.5 178 4.8"
          stroke={strokeColor}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray="210"
          strokeDashoffset={visible || reducedMotion ? 0 : 210}
          style={
            reducedMotion
              ? undefined
              : {
                  transition: 'stroke-dashoffset 680ms cubic-bezier(0.16, 1, 0.3, 1) 140ms'
                }
          }
        />
      </svg>
    </span>
  );
}

/**
 * 6. Masked Slide-Up Text Reveal (clipped baseline reveal, bidirectional)
 */
export function MaskedSlideUpText({
  children,
  delayMs = 0,
  className = ''
}: {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const { ref, visible, entryDir, reducedMotion } = useBidirectionalReveal<HTMLSpanElement>(0.1);
  const hiddenY = entryDir === 'down' ? '105%' : '-105%';

  return (
    <span ref={ref} className={`inline-block overflow-hidden align-bottom py-[0.06em] -my-[0.06em] ${className}`}>
      <span
        className="inline-block"
        style={
          reducedMotion
            ? undefined
            : {
                opacity: visible ? 1 : 0.05,
                transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${hiddenY}, 0)`,
                transition: `transform 580ms cubic-bezier(0.16, 1, 0.3, 1) ${visible ? delayMs : 0}ms, opacity 420ms ease ${visible ? delayMs : 0}ms`,
                willChange: 'transform, opacity'
              }
        }
      >
        {children}
      </span>
    </span>
  );
}

/**
 * 7. Per-Letter Stagger Wave Animation (accessible via aria-label on container)
 */
export function LetterWaveText({
  text,
  staggerMs = 24,
  className = ''
}: {
  text: string;
  staggerMs?: number;
  className?: string;
}) {
  const { ref, visible, entryDir, reducedMotion } = useBidirectionalReveal<HTMLSpanElement>(0.12);
  const chars = Array.from(text);

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  const offset = entryDir === 'down' ? '9px' : '-9px';

  return (
    <span ref={ref} aria-label={text} className={`inline-flex flex-wrap ${className}`}>
      {chars.map((ch, i) => (
        <span
          key={`${i}-${ch}`}
          aria-hidden="true"
          className="inline-block"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${offset}, 0)`,
            transition: `transform 460ms cubic-bezier(0.22, 1, 0.36, 1) ${visible ? Math.min(i * staggerMs, 520) : 0}ms, opacity 360ms ease ${visible ? Math.min(i * staggerMs, 520) : 0}ms`
          }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );
}
