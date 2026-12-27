import { RenderMode, ServerRoute } from '@angular/ssr';
import { ARTICLES } from './data/articles.data';
import { SERVICE_PAGES } from './data/service-pages.data';
import { SHOWCASE_SLUGS } from './data/showcase';

/** Every page is prerendered to static HTML at build time (fast, SEO-friendly, host anywhere). */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'about', renderMode: RenderMode.Prerender },
  { path: 'services', renderMode: RenderMode.Prerender },
  {
    path: 'services/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SERVICE_PAGES.map((s) => ({ slug: s.slug })),
  },
  { path: 'projects', renderMode: RenderMode.Prerender },
  {
    path: 'projects/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SHOWCASE_SLUGS.map((slug) => ({ slug })),
  },
  { path: 'packages', renderMode: RenderMode.Prerender }, // redirect to /contact/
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
