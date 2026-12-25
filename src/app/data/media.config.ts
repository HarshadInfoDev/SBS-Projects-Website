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
 * Page images are our own 3D visualisations (RENDERS) and carry a small "3D visualisation" label.
 * Gallery and guide photos are SAMPLE stock images (Unsplash) and carry an "Illustrative photo" label.
 * Your own photos get no label.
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

/** Our own 3D visualisations (public/images/renders). Each has a half-size `-half.webp` version beside it. */
const render = (name: string, alt: string, placeholder: string, tone: string, width = 1600): ImageRef => ({
  src: `/images/renders/${name}.webp`,
  alt,
  placeholder,
  tone,
  render: true,
  width,
});

/**
 * Four rooms of one home that we designed and modelled in 3D.
 * They show how we think about a space; they are not photos of completed projects.
 */
export const RENDERS = {
  livingRoom: render('living-room', 'Living room with a low oat sofa, teak table and rust leather chair, lit through a teak jaali panel', 'Living room', '#d9cdb9'),
  livingGarden: render('living-garden', 'Living room looking to the garden, with a teak jaali throwing patterned light on the floor', 'Living room and garden', '#d9cdb9'),
  livingDrawing: render('living-drawing', 'Line drawing of the same living room', 'Living room drawing', '#efe8dc'),
  kitchen: render('kitchen', 'Kitchen with a white marble island, fluted teak front, Kota stone splashback and ivory cabinets', 'Kitchen', '#d3c8b6'),
  bedroom: render('bedroom', 'Bedroom with a teak panel wall behind the bed, linen bedding and sheer curtains', 'Bedroom', '#cfc0aa'),
  study: render('study', 'Study with wall-to-wall teak shelving, a long desk and dark green-grey plaster', 'Study', '#6f6a5c'),
  plan: render('plan', 'The whole home seen from above with the roof removed: living room, kitchen, bedroom and study', 'The home from above', '#efe8dc'),
  livingJaali: render('living-jaali', 'Patterned sunlight from the teak jaali falling across a limestone floor', 'Jaali light', '#d9cdb9', 1000),
  livingSofa: render('living-sofa', 'Close view of the oat bouclé sofa and its cushions', 'Sofa detail', '#cbbfa9', 1000),
  kitchenIsland: render('kitchen-island', 'Marble island edge above fluted teak, with a brass pendant', 'Island detail', '#c9bca7', 1000),
  bedroomWardrobe: render('bedroom-wardrobe', 'Full-height wardrobe in teak and ivory', 'Wardrobe', '#b79f82', 1000),
  bedroomBedside: render('bedroom-bedside', 'Bedside table under a hanging brass pendant, beside linen bedding', 'Bedside', '#c4b096', 1000),
  studyJoinery: render('study-joinery', 'Teak shelving fitted wall to wall in the study', 'Study shelving', '#7a6048', 1000),
} satisfies Record<string, ImageRef>;

export const MEDIA = {
  // About sections
  aboutDetail: RENDERS.livingSofa,

  // Services
  svcInterior: RENDERS.livingJaali,
  svcFurniture: RENDERS.bedroomWardrobe,
  svcTurnkey: RENDERS.plan,
  svcExecution: RENDERS.kitchenIsland,

  cta: RENDERS.bedroom,

  // Design → reality slider (homepage)
  transformBefore: RENDERS.livingDrawing,
  transformAfter: RENDERS.livingRoom,

  // Guides (articles.data.ts uses these)
  residential: img('1616594039964-ae9021a400a0', 'Residential living room interior', 'Residential interior', '#d2c5af'),
  kitchen: img('1565538810643-b5bdb714032a', 'Modular kitchen with island', 'Modular kitchen', '#c7b89f'),
  aboutMain: img('1600210492486-724fe5c67fb0', 'Warm, modern living space', 'Living space'),
  commercial: img('1497215728101-856f4ea42174', 'Commercial office interior', 'Commercial interior', '#bfb09a'),

  // Page banners
  bannerAbout: RENDERS.plan,
  bannerServices: RENDERS.kitchen,
  bannerProjects: RENDERS.livingGarden,
  bannerGallery: RENDERS.bedroom,
  bannerContact: RENDERS.study,
  bannerIdeas: RENDERS.studyJoinery,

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
  ogImage: { src: '/og-image.jpg', alt: 'SBS PROJECTS: interior design, furniture and turnkey projects in Ahmedabad', placeholder: 'Social preview' },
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
