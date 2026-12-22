import { ImageRef } from './models';

/**
 * ============================================================
 *  SBS PROJECTS — ALL PHOTOS, VIDEOS AND MEDIA LINKS
 * ============================================================
 * Every photo on the site is defined here, by name.
 *
 * To use your own photo:
 *   1. Put the file in /public/images/ (e.g. /public/images/projects/villa-living.jpg)
 *   2. Change `src` below to '/images/projects/villa-living.jpg'
 *
 * Current photos are SAMPLE stock images (Unsplash) used for presentation only.
 * While a stock photo is used the site adds an "Illustrative photo" label to it; your own photos get no label.
 * If a photo is removed or fails to load, a labelled placeholder is shown instead.
 */

/** Builds an Unsplash image URL. The site's image loader adds the right width per screen size. */
const unsplash = (id: string): string => `https://images.unsplash.com/photo-${id}`;

const img = (id: string, alt: string, placeholder: string, tone = '#cdbfa8'): ImageRef => ({
  src: unsplash(id),
  alt,
  placeholder,
  tone,
});

export const MEDIA = {
  // Homepage hero slides
  hero1: img('1618221195710-dd6b41faaea6', 'Elegant living room interior', 'Hero 1 · living room', '#8f7f69'),
  hero2: img('1556911220-bff31c812dba', 'Modern modular kitchen', 'Hero 2 · modular kitchen', '#7d6e5b'),
  hero3: img('1497366216548-37526070297c', 'Contemporary office interior', 'Hero 3 · office interior', '#6e6455'),

  // About sections
  aboutMain: img('1600210492486-724fe5c67fb0', 'Warm, modern living space', 'Studio / project photo'),
  aboutDetail: img('1538688525198-9b88f6f53126', 'Furniture detail', 'Craft detail', '#bbaa90'),
  founder: img('1556761175-5973dc0f32e7', 'People sitting together in an office', 'Founder / team'),
  factory: img('1504148455328-c376907d081c', 'Power drill', 'Gota factory', '#bbaa90'),
  site: img('1503387762-592deb58ef4e', 'Interior plans and drawings', 'Site work', '#d8ccb8'),

  // Services
  svcInterior: img('1586023492125-27b2c045efd7', 'Interior design for a living room', 'Interior design', '#d2c5af'),
  svcFurniture: img('1555041469-a586c61ea9bc', 'Sofa', 'Furniture', '#c7b89f'),
  svcTurnkey: img('1600585154340-be6161a56a0c', 'Modern house', 'Turnkey project', '#bbaa90'),
  svcExecution: img('1600607687939-ce8a6c25118c', 'Modern living room', 'Site execution', '#d8ccb8'),

  // Homepage feature sections
  residential: img('1616594039964-ae9021a400a0', 'Residential living room interior', 'Residential interior', '#d2c5af'),
  commercial: img('1497215728101-856f4ea42174', 'Commercial office interior', 'Commercial interior', '#bfb09a'),
  kitchen: img('1565538810643-b5bdb714032a', 'Modular kitchen with island', 'Modular kitchen', '#c7b89f'),
  wardrobe: img('1595428774223-ef52624120d2', 'Built-in wardrobe', 'Wardrobe', '#d8ccb8'),
  tvUnit: img('1567016432779-094069958ea5', 'Living room with media unit', 'TV unit', '#b3a288'),
  cta: img('1600121848594-d8644e57abab', 'Living room', 'CTA background photo', '#6e6455'),

  // Design → reality slider (homepage)
  transformBefore: img('1503387762-592deb58ef4e', 'Interior design drawings', 'Design stage', '#bfb3a0'),
  transformAfter: img('1600210492486-724fe5c67fb0', 'Living room', 'Finished space', '#cdbfa8'),

  // Page banners
  bannerAbout: img('1493809842364-78817add7ffb', 'Living room interior', 'Page banner photo', '#857560'),
  bannerServices: img('1600566752355-35792bedcfea', 'Designed interior', 'Page banner photo', '#7d6e5b'),
  bannerProjects: img('1600573472592-401b489a3cdc', 'Modern building', 'Page banner photo', '#6e6455'),
  bannerPackages: img('1615874959474-d609969a20ed', 'Bedroom interior', 'Page banner photo', '#8f7f69'),
  bannerGallery: img('1502005229762-cf1b2da7c5d6', 'Interior styling', 'Page banner photo', '#7d6e5b'),
  bannerContact: img('1484154218962-a197022b5858', 'Kitchen interior', 'Page banner photo', '#857560'),

  // Portfolio (projects.data.ts uses these)
  proj1: img('1600607687939-ce8a6c25118c', '3BHK apartment interior', 'Project photo', '#4a433a'),
  proj2: img('1497366811353-6870744d04b2', 'Corporate office interior', 'Project photo', '#57504a'),
  proj3: img('1556909114-f6e7ad7d3136', 'L-shaped modular kitchen', 'Project photo', '#625a50'),
  proj4: img('1505693416388-ac5ce068fe85', 'Master bedroom interior', 'Project photo', '#d8ccb8'),
  proj5: img('1600047509807-ba8f99d2cdde', 'Bungalow interior', 'Project photo', '#b5a58c'),
  proj6: img('1441986300917-64674bd600d8', 'Retail showroom interior', 'Project photo', '#cdbfa8'),
  proj7: img('1600566753190-17f0baa2a6c3', 'Island kitchen', 'Project photo', '#bbaa90'),
  proj8: img('1513694203232-719a280e022f', 'Bedroom interior', 'Project photo', '#e0d6c6'),
  proj9: img('1617806118233-18e1de247200', 'Living and dining interior', 'Project photo', '#c2b39b'),

  // Gallery (gallery.data.ts uses these)
  gal1: img('1560448204-e02f11c3d0e2', 'Living room interior', 'Living room', '#d2c5af'),
  gal2: img('1556912167-f556f1f39fdf', 'Modular kitchen', 'Modular kitchen', '#c7b89f'),
  gal3: img('1540518614846-7eded433c457', 'Master bedroom', 'Master bedroom', '#d8ccb8'),
  gal4: img('1524758631624-e2822e304c36', 'Office cabin interior', 'Office cabin', '#bfb09a'),
  gal5: img('1615529182904-14819c35db37', 'Wall panel detail', 'Wall panel detail', '#cdbfa8'),
  gal6: img('1600489000022-c2086d79f9d4', 'Foyer interior', 'Foyer', '#b5a58c'),
  gal7: img('1600585154526-990dced4db0d', 'Island kitchen', 'Island kitchen', '#bbaa90'),
  gal8: img('1519710164239-da123dc03ef4', "Kids' room interior", "Kids' room", '#e0d6c6'),
  gal9: img('1497366754035-f200968a6e72', 'Office reception', 'Reception', '#c2b39b'),
  gal10: img('1631049307264-da0ec9d70304', 'Wardrobe and bedroom detail', 'Wardrobe detail', '#d5c9b6'),
  gal11: img('1617098900591-3f90928e8c54', 'Dining area', 'Dining area', '#c9bba4'),
  gal12: img('1513506003901-1e6a229e2d15', 'Lighting detail', 'Lighting detail', '#b3a288'),

  // Social preview image (shown when the site is shared on WhatsApp, Facebook etc.)
  ogImage: { src: '/og-image.png', alt: 'SBS PROJECTS logo', placeholder: 'Social preview' },
} satisfies Record<string, ImageRef>;

/**
 * Videos. Paste a YouTube link or ID when ready.
 * While `youtube` is empty, the video section shows its cover photo with a "coming soon" note.
 */
export const VIDEOS = {
  showreel: {
    title: 'Inside an SBS Projects home',
    caption: 'A walkthrough from bare site to finished interior.',
    youtube: '', // e.g. 'https://www.youtube.com/watch?v=XXXXXXXXXXX'  [TO ADD]
    poster: MEDIA.cta,
  },
  /** Optional muted background video for the homepage hero (an .mp4 URL in /public or a CDN). */
  heroBackground: '', // e.g. '/videos/hero.mp4'  [OPTIONAL]
};

/** Extracts the 11-character video ID from any YouTube URL (or returns an ID unchanged). */
export const youtubeId = (value: string): string => {
  const match = value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  return match ? match[1] : value.trim();
};
