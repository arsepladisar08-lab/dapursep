import { useState, useEffect } from 'react';
import { resolveRecipeImageSrc } from '../lib/driveImage';
import { DISH_FALLBACK_SVG } from '../lib/mediaPlaceholders';

interface RecipeImageProps {
  fileId: string;
  slug: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
}

export function RecipeImage({
  fileId,
  slug,
  alt,
  width = 800,
  height,
  priority = false,
  className = ''
}: RecipeImageProps) {
  const { primary, fallback } = resolveRecipeImageSrc(fileId, slug, width);
  const [src, setSrc] = useState(primary);
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setSrc(primary);
    setStage(0);
    setLoaded(false);
  }, [primary]);

  const handleError = () => {
    if (stage === 0 && fallback && fallback !== src) {
      setStage(1);
      setSrc(fallback);
    } else if (stage < 2) {
      setStage(2);
      setSrc(DISH_FALLBACK_SVG);
    }
  };

  const resolvedHeight = height ?? Math.round(width * 0.75);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F3EFE6]">
      {!loaded && <div className="warm-shimmer absolute inset-0" aria-hidden="true" />}
      <img
        src={src}
        alt={alt}
        width={width}
        height={resolvedHeight}
        loading={priority ? 'eager' : 'lazy'}
        {...(priority ? ({ fetchpriority: 'high' } as Record<string, string>) : {})}
        decoding={priority ? 'sync' : 'async'}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`${className} transition-opacity duration-300 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
