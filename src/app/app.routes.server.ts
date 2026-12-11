import { RenderMode, ServerRoute } from '@angular/ssr';
import { ARTICLES } from './data/articles.data';

/** Every page is prerendered to static HTML at build time (fast, SEO-friendly, host anywhere). */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'about', renderMode: RenderMode.Prerender },
  { path: 'services', renderMode: RenderMode.Prerender },
  { path: 'projects', renderMode: RenderMode.Prerender },
  { path: 'packages', renderMode: RenderMode.Prerender },
  { path: 'gallery', renderMode: RenderMode.Prerender },
  { path: 'contact', renderMode: RenderMode.Prerender },
  { path: 'ideas', renderMode: RenderMode.Prerender },
  {
    path: 'ideas/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => ARTICLES.map((a) => ({ slug: a.slug })),
  },
  { path: '**', renderMode: RenderMode.Client },
];
