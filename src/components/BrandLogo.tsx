import { useId } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
  tone?: 'light' | 'dark';
}

const MARK_SIZE: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-11 w-11'
};

const WORDMARK_SIZE: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'text-[17px]',
  md: 'text-[19px]',
  lg: 'text-[22px]'
};

/**
 * Logo emblem resmi DapurResep:
 * Siluet kuali gerabah Nusantara + aksen daun rempah kunyit di dalam squircle zamrud.
 */
export function BrandLogo({
  size = 'md',
  showWordmark = true,
  subtitle,
  tone = 'light'
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `dr-bg-${uid}`;
  const goldGradId = `dr-gold-${uid}`;

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className={`${MARK_SIZE[size]} shrink-0 drop-shadow-[0_2px_6px_rgba(15,118,110,0.22)]`}
      >
        <defs>
          <linearGradient id={bgGradId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#12867C" />
            <stop offset="55%" stopColor="#0F6B63" />
            <stop offset="100%" stopColor="#132A24" />
          </linearGradient>
          <linearGradient id={goldGradId} x1="18" y1="8" x2="29" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* Squircle utama khas aplikasi startup modern */}
        <rect x="1" y="1" width="38" height="38" rx="11" fill={`url(#${bgGradId})`} />
        <rect
          x="1.75"
          y="1.75"
          width="36.5"
          height="36.5"
          rx="10.25"
          stroke="#FDFBF7"
          strokeOpacity="0.16"
          strokeWidth="1"
        />

        {/* Daun rempah & lengkung aroma kunyit */}
        <path
          d="M21.2 18.8C21.2 13.6 24.7 10.1 29.4 9.6C29.1 14.3 25.9 18.2 21.2 18.8Z"
          fill={`url(#${goldGradId})`}
        />
        <path
          d="M16.2 17.8C15.1 15.6 15.8 13.2 17.5 11.4"
          stroke="#FDE68A"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeOpacity="0.88"
        />

        {/* Siluet kuali / mangkuk keramik Nusantara */}
        <path
          d="M10.5 21.5H29.5C29.5 26.8 25.4 30.5 20 30.5C14.6 30.5 10.5 26.8 10.5 21.5Z"
          fill="#FDFBF7"
        />
        {/* Telinga kuali kiri-kanan */}
        <path
          d="M8.5 21.5H31.5"
          stroke="#FDFBF7"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Aksen garis alas hangat */}
        <path
          d="M16.2 25.4C17.4 26.6 18.7 27.1 20 27.1C21.3 27.1 22.6 26.6 23.8 25.4"
          stroke="#0F766E"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display ${WORDMARK_SIZE[size]} font-semibold tracking-tight whitespace-nowrap ${
              tone === 'dark' ? 'text-[#FDFBF7]' : 'text-[#132A24]'
            }`}
          >
            Dapur
            <span className={tone === 'dark' ? 'text-[#FDE68A]' : 'text-[#0F766E]'}>Resep</span>
          </span>
          {subtitle && (
            <span
              className={`mt-0.5 text-[11px] font-semibold tracking-wide ${
                tone === 'dark' ? 'text-[#FDFBF7]/70' : 'text-[#0F766E]'
              }`}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
