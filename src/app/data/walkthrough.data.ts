import { Chapter, Hotspot } from '../scene/path';

/** Text for the homepage walk through the 3D home. Edit wording here; the camera route is in scene/path.ts. */
export interface Finish {
  label: string;
  colour: string;
}
export interface RoomChapter {
  id: Exclude<Chapter['id'], 'intro' | 'plan'>;
  nav: string;
  title: string;
  text: string;
  /** Still shown when the live 3D view is not used. */
  still: string;
  alt: string;
  /** Page in the portfolio that explains this room. */
  slug: string;
  /** Finishes the visitor can try on, live. */
  finishes?: { label: string; material: string; options: Finish[] };
}

export const ROOM_CHAPTERS: RoomChapter[] = [
  {
    id: 'living',
    nav: 'Living',
    title: 'The living room',
    text: 'A teak jaali screens the strongest sun and lays its pattern across the limestone floor.',
    still: 'living-garden',
    alt: 'Living room with a teak jaali panel casting patterned sunlight on a limestone floor',
    slug: 'living-room-jaali-light',
    finishes: {
      label: 'Chair leather',
      material: 'leather',
      options: [
        { label: 'Rust', colour: '#7c4a33' },
        { label: 'Tan', colour: '#a98057' },
        { label: 'Olive', colour: '#666b50' },
        { label: 'Black', colour: '#35302d' },
      ],
    },
  },
  {
    id: 'kitchen',
    nav: 'Kitchen',
    title: 'The kitchen',
    text: 'Marble to gather around, Kota stone behind the hob, and tall cabinets for the clutter.',
    still: 'kitchen',
    alt: 'Kitchen with a white marble island, fluted teak front and Kota stone splashback',
    slug: 'stone-and-teak-kitchen',
    finishes: {
      label: 'Cabinet finish',
      material: 'lacquer',
      options: [
        { label: 'Ivory', colour: '#e7ddcd' },
        { label: 'Kota green', colour: '#8f9c90' },
        { label: 'Clay', colour: '#b58d76' },
      ],
    },
  },
  {
    id: 'bedroom',
    nav: 'Bedroom',
    title: 'The bedroom',
    text: 'Teak behind the bed, linen on it, and sheer curtains that turn the morning sun down.',
    still: 'bedroom',
    alt: 'Bedroom with a teak panel wall behind the bed, linen bedding and sheer curtains',
    slug: 'quiet-bedroom',
  },
  {
    id: 'study',
    nav: 'Study',
    title: 'The study',
    text: 'Shelving built wall to wall and one long desk. The same joinery works for a cabin or an office.',
    still: 'study',
    alt: 'Study with wall-to-wall teak shelving, a long desk and dark green-grey plaster',
    slug: 'home-study-workspace',
  },
];

export interface HotspotText extends Hotspot {
  title: string;
  text: string;
}

export const HOTSPOTS: HotspotText[] = [
  { id: 'jaali', chapter: 'living', at: [5.6, -0.1, 1.75], title: 'Teak jaali', text: 'A star-and-diamond screen. It cuts glare and keeps the room private while air and light come through.' },
  { id: 'opening', chapter: 'living', at: [7.0, 1.1, 1.75], title: 'Lined opening', text: 'Teak lining protects the plaster corners where people brush past every day.' },
  { id: 'splash', chapter: 'kitchen', at: [12.58, 3.0, 1.28], title: 'Kota stone splashback', text: 'Hard-wearing local stone in one run, with an open teak shelf above it.' },
  { id: 'island', chapter: 'kitchen', at: [9.9, 3.1, 0.93], title: 'Marble island', text: 'The marble turns down at both ends, so the edges people touch are stone.' },
  { id: 'tall', chapter: 'kitchen', at: [10.6, 4.98, 1.75], title: 'Tall storage', text: 'Full-height cabinets with a built-in oven take the clutter off the worktops.' },
  { id: 'headboard', chapter: 'bedroom', at: [9.0, 10.95, 1.2], title: 'Panelled wall', text: 'Seven teak panels run past the bed on both sides, so the wall is the headboard.' },
  { id: 'pendant', chapter: 'bedroom', at: [11.42, 10.72, 1.2], title: 'Hanging bedside light', text: 'A pendant leaves the whole bedside table free.' },
  { id: 'shelves', chapter: 'study', at: [3.5, 10.64, 1.95], title: 'Lit shelving', text: 'A slim light strip under each shelf lights the books, not your eyes.' },
  { id: 'desk', chapter: 'study', at: [3.9, 8.4, 0.76], title: 'Drawing on the desk', text: 'It is the floor plan of this home. Keep scrolling to see it from above.' },
];
