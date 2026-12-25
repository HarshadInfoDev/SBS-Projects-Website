import { ImageRef } from '../data/models';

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

/** srcset for responsive photos; other local files are served at their own size. */
export function imageSrcset(image: ImageRef): string | null {
  const src = image.src ?? '';
  if (image.render && image.width) {
    const full = imageUrl(src, image.width);
    return `${full.replace(/\.webp$/, '-half.webp')} ${image.width / 2}w, ${full} ${image.width}w`;
  }
  if (!isStockPhoto(src)) return null;
  return IMAGE_WIDTHS.map((w) => `${imageUrl(src, w)} ${w}w`).join(', ');
}
