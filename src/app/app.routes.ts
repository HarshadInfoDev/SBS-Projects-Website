import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.HomePage) },
  { path: 'about', loadComponent: () => import('./pages/about/about').then((m) => m.AboutPage) },
  { path: 'services', loadComponent: () => import('./pages/services/services').then((m) => m.ServicesPage) },
  { path: 'projects', loadComponent: () => import('./pages/projects/projects').then((m) => m.ProjectsPage) },
  { path: 'packages', loadComponent: () => import('./pages/packages/packages').then((m) => m.PackagesPage) },
  { path: 'gallery', loadComponent: () => import('./pages/gallery/gallery').then((m) => m.GalleryPage) },
  { path: 'contact', loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactPage) },
  { path: '**', loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage) },
];
