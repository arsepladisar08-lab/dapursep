import { DISH_FALLBACK_SVG, MEDIA_PLACEHOLDERS } from './mediaPlaceholders';

/**
 * Helper Tunggal Gambar Drive (Gate W-08).
 * Utama: https://drive.google.com/thumbnail?id=<fileId>&sz=w<width>
 * Cadangan (onerror): https://lh3.googleusercontent.com/d/<fileId>=w<width>
 */
export function driveImageUrl(fileId: string, width = 800): string {
  const clean = String(fileId || '').trim();
  if (!clean) return '';
  if (clean.startsWith('data:image/')) return clean;
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(clean)}&sz=w${width}`;
}

export function driveImageFallbackUrl(fileId: string, width = 800): string {
  const clean = String(fileId || '').trim();
  if (!clean || clean.startsWith('data:image/')) return DISH_FALLBACK_SVG;
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(clean)}=w${width}`;
}

export function resolveRecipeImageSrc(
  fileId: string,
  slug: string,
  width = 800
): { primary: string; fallback: string } {
  const cleanId = String(fileId || '').trim();
  if (cleanId) {
    return {
      primary: driveImageUrl(cleanId, width),
      fallback: driveImageFallbackUrl(cleanId, width)
    };
  }
  const placeholder = MEDIA_PLACEHOLDERS[slug];
  if (placeholder) {
    return {
      primary: placeholder.url,
      fallback: DISH_FALLBACK_SVG
    };
  }
  return {
    primary: DISH_FALLBACK_SVG,
    fallback: DISH_FALLBACK_SVG
  };
}
