import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.HomePage) },
  { path: 'about', loadComponent: () => import('./pages/about/about').then((m) => m.AboutPage) },
  { path: 'services', loadComponent: () => import('./pages/services/services').then((m) => m.ServicesPage) },
  { path: 'services/:slug', loadComponent: () => import('./pages/service/service').then((m) => m.ServicePage) },
  { path: 'projects', loadComponent: () => import('./pages/projects/projects').then((m) => m.ProjectsPage) },
  { path: 'projects/:slug', loadComponent: () => import('./pages/project/project').then((m) => m.ProjectPage) },
  { path: 'gallery', loadComponent: () => import('./pages/gallery/gallery').then((m) => m.GalleryPage) },
  { path: 'contact', loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactPage) },
  { path: 'ideas', loadComponent: () => import('./pages/ideas/ideas').then((m) => m.IdeasPage) },
  { path: 'ideas/:slug', loadComponent: () => import('./pages/article/article').then((m) => m.ArticlePage) },
  // This page was removed; old bookmarks and search results land on the enquiry page instead.
  { path: 'packages', redirectTo: 'contact', pathMatch: 'full' },
  { path: '**', loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage) },
];
