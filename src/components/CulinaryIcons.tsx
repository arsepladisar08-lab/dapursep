interface IconProps {
  className?: string;
}

/**
 * Ikon kuliner khusus DapurResep (pengganti ikon generik) untuk kategori,
 * ritme memasak, dan aksen editorial Nusantara.
 */
export function SpiceLeafMark({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 19C6.2 11.4 11.4 6.2 19 5C17.8 12.6 12.6 17.8 5 19Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M5 19L13.5 10.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CategoryCulinaryIcon({
  slug,
  className = 'h-5 w-5'
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case 'masakan-rumahan':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4.5 11.5H19.5V14.5C19.5 17.5 16.5 19.5 12 19.5C7.5 19.5 4.5 17.5 4.5 14.5V11.5Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M3 11.5H21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M7 11.5C7 8.8 9.2 7 12 7C14.8 7 17 8.8 17 11.5"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path d="M12 4.5V7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'lauk-harian':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle
            cx="10.5"
            cy="12.5"
            r="6.2"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <circle cx="10.5" cy="12.5" r="2.6" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M15.2 16.2L20.5 20"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M9 4.5C9.7 5.3 9.7 6.3 9 7.1M12.5 4.2C13.2 5 13.2 6 12.5 6.8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'sarapan-cepat':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4 13.5H20C19.6 17.3 16.4 19.5 12 19.5C7.6 19.5 4.4 17.3 4 13.5Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 13.5C8.5 11.4 10.1 9.8 12 9.8C13.9 9.8 15.5 11.4 15.5 13.5"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M12 5.2V7M6.8 7.5L8 8.7M17.2 7.5L16 8.7"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'sayur-sup':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4 12H20C20 16.4 16.6 19.5 12 19.5C7.4 19.5 4 16.4 4 12Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M13.5 12L17.8 5.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M8.5 8.8C7.8 7.6 8.2 6.2 9.2 5.4M11.6 8.5C11 7.3 11.4 6 12.3 5.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'camilan-dessert':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4.5 16.5H19.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M6.5 16.5C6.5 12.5 9 9.8 12 9.8C15 9.8 17.5 12.5 17.5 16.5"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M12 9.8C12 7.3 13.7 5.5 16 5.2C15.8 7.6 14.2 9.5 12 9.8Z"
            fill="currentColor"
            fillOpacity="0.35"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M8 19.5H16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'minuman':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M7 8.5H17L15.7 19.5H8.3L7 8.5Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M8 14H16" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
          <path
            d="M14.2 8.5L16.5 4H19"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return <SpiceLeafMark className={className} />;
  }
}

export function CookingPaceIllustration({
  variant,
  className = 'h-10 w-10'
}: {
  variant: 'quick' | 'popular' | 'slow';
  className?: string;
}) {
  if (variant === 'quick') {
    return (
      <svg viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
        <rect x="2" y="2" width="40" height="40" rx="12" fill="#0F766E" fillOpacity="0.1" />
        <circle cx="22" cy="23" r="10.5" stroke="#0F766E" strokeWidth="1.9" fill="#FFFFFF" />
        <path d="M18.5 10.5H25.5" stroke="#0F766E" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M22 23V17.5" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />
        <path d="M22 23L26 25.5" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        <circle cx="22" cy="23" r="1.6" fill="#132A24" />
      </svg>
    );
  }
  if (variant === 'popular') {
    return (
      <svg viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
        <rect x="2" y="2" width="40" height="40" rx="12" fill="#FEF3C7" />
        <path
          d="M11 24.5H33C32.4 29.8 27.8 33 22 33C16.2 33 11.6 29.8 11 24.5Z"
          fill="#FFFFFF"
          stroke="#92400E"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M9.5 24.5H34.5" stroke="#92400E" strokeWidth="1.9" strokeLinecap="round" />
        <path
          d="M22 21.5C22 16.5 25.4 13 30 12.4C29.6 17 26.5 20.8 22 21.5Z"
          fill="#F59E0B"
          fillOpacity="0.35"
          stroke="#92400E"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M17.2 20.5C16.1 18.4 16.8 16.1 18.4 14.5"
          stroke="#0F766E"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="40" height="40" rx="12" fill="#132A24" fillOpacity="0.08" />
      <path
        d="M12.5 22.5H31.5V26.5C31.5 30.2 27.4 33 22 33C16.6 33 12.5 30.2 12.5 26.5V22.5Z"
        fill="#FFFFFF"
        stroke="#132A24"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 22.5C14.5 18.8 17.8 16.5 22 16.5C26.2 16.5 29.5 18.8 29.5 22.5"
        stroke="#132A24"
        strokeWidth="1.8"
      />
      <path d="M10.5 22.5H33.5" stroke="#132A24" strokeWidth="1.9" strokeLinecap="round" />
      <path
        d="M18.5 13.5C17.8 12.1 18.3 10.6 19.5 9.8M24.5 13.5C23.8 12.1 24.3 10.6 25.5 9.8"
        stroke="#0F766E"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
