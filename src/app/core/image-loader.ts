/** Responsive widths offered to the browser (smallest 384px — never tiny thumbnails). */
export const IMAGE_WIDTHS = [384, 640, 828, 1080, 1280, 1600, 1920, 2400];

/** Stock photos (Unsplash) are not SBS PROJECTS' own work, so the site labels them. */
export const isStockPhoto = (src = ''): boolean => src.startsWith('https://images.unsplash.com/');

/**
 * URL for one photo at a given width.
 * Unsplash/CDN photos get width + format parameters; local photos in /public are made
 * relative so they also work when the site lives in a sub-folder (e.g. GitHub Pages).
 */
export function imageUrl(src: string, width: number): string {
  if (isStockPhoto(src)) return `${src}?auto=format&fit=crop&q=72&w=${width}`;
  return src.startsWith('/') ? src.slice(1) : src;
}

/** srcset for responsive photos; local files are served at their own size. */
export function imageSrcset(src: string): string | null {
  if (!isStockPhoto(src)) return null;
  return IMAGE_WIDTHS.map((w) => `${imageUrl(src, w)} ${w}w`).join(', ');
}
