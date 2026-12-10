import { ImageLoaderConfig } from '@angular/common';

/**
 * Serves each photo at the right size for the screen.
 * Unsplash/CDN photos get width + format parameters; local photos in /public are served as-is.
 */
export function sbsImageLoader(config: ImageLoaderConfig): string {
  const { src, width } = config;
  if (src.startsWith('https://images.unsplash.com/')) {
    const w = width ?? 1600;
    return `${src}?auto=format&fit=crop&q=72&w=${w}`;
  }
  // Local photos ('/images/...') are made relative so they also work when the site lives in a sub-folder.
  return src.startsWith('/') ? src.slice(1) : src;
}
