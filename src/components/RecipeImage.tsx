import { useState, useEffect } from 'react';
import { resolveRecipeImageSrc } from '../lib/driveImage';
import { DISH_FALLBACK_SVG } from '../lib/mediaPlaceholders';

interface RecipeImageProps {
  fileId: string;
  slug: string;
  alt: string;
  width?: number;
  className?: string;
}

export function RecipeImage({ fileId, slug, alt, width = 800, className = '' }: RecipeImageProps) {
  const { primary, fallback } = resolveRecipeImageSrc(fileId, slug, width);
  const [src, setSrc] = useState(primary);
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    setSrc(primary);
    setStage(0);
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

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}
