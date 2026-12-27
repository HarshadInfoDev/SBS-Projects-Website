/**
 * Links to the pages in service-pages.data.ts, used by the footer and the Services page.
 * Kept apart so the footer does not load every page's text. Keep slugs the same in both files.
 */
export const SERVICE_LINKS = [
  { label: 'Modular kitchens', path: '/services/modular-kitchen-ahmedabad/' },
  { label: 'Wardrobes and furniture', path: '/services/wardrobes-custom-furniture-ahmedabad/' },
  { label: 'Offices and shops', path: '/services/office-shop-interiors-ahmedabad/' },
  { label: 'Turnkey interiors', path: '/services/turnkey-interiors-ahmedabad/' },
  { label: 'Gota and Chandlodiya', path: '/services/interior-designer-gota-chandlodiya/' },
] as const;
