import { RENDERS } from './media.config';
import { ImageRef } from './models';

export interface ConceptMaterial {
  name: string;
  /** Square swatch under /public/images/materials. */
  image: string;
  note: string;
}

export interface Concept {
  slug: string;
  title: string;
  room: string;
  /** One sentence for cards and search results. */
  summary: string;
  /** Two or three sentences on the idea behind the room. */
  intent: string;
  /** How the room is planned, in practical terms. */
  points: { title: string; text: string }[];
  materials: ConceptMaterial[];
  image: ImageRef;
  details: ImageRef[];
  /** Pre-selects the project type in the enquiry form. */
  enquiryType: string;
}

const swatch = (name: string): string => `/images/materials/${name}.webp`;

/**
 * Design concepts: four rooms of one home that we modelled and lit in 3D.
 * They are NOT completed projects. Real projects live in projects.data.ts.
 */
export const CONCEPTS: Concept[] = [
  {
    slug: 'living-room-jaali-light',
    title: 'Living room with jaali light',
    room: 'Living room',
    summary: 'A low, quiet living room where a teak jaali turns the south sun into pattern on the floor.',
    intent:
      'South glass brings in light and heat together. A teak jaali beside the sliding doors screens the strongest sun and throws its pattern across the limestone, so the room changes through the day without any decoration on the walls.',
    points: [
      { title: 'Seating kept low', text: 'The sofa and chairs sit low, so the wall above stays calm and the garden stays in view.' },
      { title: 'A clear walking line', text: 'The way through to the kitchen stays open beside the seating instead of cutting across it.' },
      { title: 'One feature wall', text: 'One slatted teak panel marks the way to the kitchen. The rest is plain lime plaster.' },
      { title: 'Light at two levels', text: 'Daylight by day, and a hidden ceiling light with a brass floor lamp by the sofa for the evening.' },
    ],
    materials: [
      { name: 'Teak', image: swatch('teak'), note: 'Jaali, slatted wall and table base' },
      { name: 'Ivory limestone', image: swatch('limestone'), note: 'Floor, laid in large slabs' },
      { name: 'Lime plaster', image: swatch('plaster'), note: 'Walls' },
      { name: 'Oat bouclé', image: swatch('boucle'), note: 'Sofa' },
      { name: 'Rust leather', image: swatch('leather'), note: 'Lounge chair' },
    ],
    image: RENDERS.livingRoom,
    details: [RENDERS.livingJaali, RENDERS.livingSofa],
    enquiryType: 'Residential interior',
  },
  {
    slug: 'stone-and-teak-kitchen',
    title: 'Stone and teak kitchen',
    room: 'Kitchen',
    summary: 'A marble island for cooking together, with Kota stone and tall storage behind it.',
    intent:
      'The island is the working centre and the place people gather, so it gets the best material and the best light. Everything that would clutter it goes into full-height cabinets on the wall behind.',
    points: [
      { title: 'Storage goes tall', text: 'Full-height ivory lacquer cabinets take the storage and the oven, which keeps the worktops free for cooking.' },
      { title: 'A splashback for daily use', text: 'Kota stone is hard-wearing, and its deep green-grey is forgiving between cleans.' },
      { title: 'Seats on the outer side', text: 'Three stools face the cook without standing in the working path.' },
      { title: 'Light where you cut', text: 'Brass pendants hang directly over the island, not in the middle of the room.' },
    ],
    materials: [
      { name: 'White marble', image: swatch('marble'), note: 'Island top and sides' },
      { name: 'Kota stone', image: swatch('kota'), note: 'Splashback' },
      { name: 'Fluted teak', image: swatch('teak'), note: 'Island front' },
      { name: 'Brass', image: swatch('brass'), note: 'Pendants' },
      { name: 'Ivory limestone', image: swatch('limestone'), note: 'Floor' },
    ],
    image: RENDERS.kitchen,
    details: [RENDERS.kitchenIsland],
    enquiryType: 'Modular kitchen',
  },
  {
    slug: 'quiet-bedroom',
    title: 'Quiet bedroom',
    room: 'Bedroom',
    summary: 'Teak behind the bed, linen on it, and a wardrobe that reads as part of the wall.',
    intent:
      'A bedroom has to rest the eye. Walls, linen and curtains stay within a few shades of each other, with rust and green kept to the bedding, the wardrobe closes to one flat face, and sheer curtains soften the morning sun.',
    points: [
      { title: 'One flat wardrobe face', text: 'Five tall shutters in teak and ivory hide everything behind a single plain surface.' },
      { title: 'Bedside tables stay clear', text: 'Pendants hang beside the bed, so lamps do not take up the tabletops.' },
      { title: 'A headboard that is the wall', text: 'Teak panels run behind the bed and give it a backdrop without extra furniture.' },
      { title: 'Soft morning light', text: 'Sheer curtains diffuse the sun and keep the room private.' },
    ],
    materials: [
      { name: 'Teak', image: swatch('teak'), note: 'Headboard wall and wardrobe' },
      { name: 'Linen', image: swatch('linen'), note: 'Bedding and curtains' },
      { name: 'Lime plaster', image: swatch('plaster'), note: 'Walls' },
      { name: 'Brass', image: swatch('brass'), note: 'Bedside pendants' },
    ],
    image: RENDERS.bedroom,
    details: [RENDERS.bedroomWardrobe, RENDERS.bedroomBedside],
    enquiryType: 'Residential interior',
  },
  {
    slug: 'home-study-workspace',
    title: 'Study and workspace',
    room: 'Study',
    summary: 'Wall-to-wall teak shelving and one long desk, in a darker room made for concentration.',
    intent:
      'The study turns away from the brightness of the other rooms. Dark green-grey plaster cuts glare around the screen, and the shelving is built to the wall so a small room holds a lot.',
    points: [
      { title: 'Joinery to the millimetre', text: 'Shelving is built along the whole wall, with closed cupboards below and open shelves above.' },
      { title: 'A desk long enough for two', text: 'One continuous top leaves room for a second chair, drawings or a printer.' },
      { title: 'Less glare', text: 'Dark plaster around the window is easier on the eyes than bright white.' },
      { title: 'The same thinking for offices', text: 'Built-in storage and long shared desks work equally well in a cabin or small office.' },
    ],
    materials: [
      { name: 'Teak', image: swatch('teak'), note: 'Shelving and desk' },
      { name: 'Brass', image: swatch('brass'), note: 'Task lamp' },
      { name: 'Ivory limestone', image: swatch('limestone'), note: 'Floor' },
    ],
    image: RENDERS.study,
    details: [RENDERS.studyJoinery],
    enquiryType: 'Commercial interior',
  },
];

export const conceptBySlug = (slug: string): Concept | undefined => CONCEPTS.find((c) => c.slug === slug);
