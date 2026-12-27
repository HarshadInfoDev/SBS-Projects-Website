import { MEDIA } from './media.config';
import { ImageRef } from './models';

/**
 * Ideas & Guides articles. Each becomes a page at /ideas/<slug>/ and is listed at /ideas/.
 *
 * To add an article: copy one entry, give it a new unique `slug` (lowercase-with-dashes),
 * write the content, add the URL to public/sitemap.xml, then push. Keep advice genuine:
 * never invent prices, statistics or client stories.
 */
export interface ArticleSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export interface Article {
  slug: string;
  /** Headline on the page. */
  title: string;
  /** Title shown in Google (≤ 60 characters). */
  seoTitle: string;
  /** Snippet shown in Google and on the listing (120–160 characters). */
  description: string;
  category: string;
  published: string; // YYYY-MM-DD
  updated: string; // YYYY-MM-DD
  readMinutes: number;
  image: ImageRef;
  intro: string;
  sections: ArticleSection[];
  /** Internal links shown at the end of the article. */
  related: { label: string; path: string }[];
}

export const ARTICLES: Article[] = [
  {
    slug: '2bhk-3bhk-interior-design-ahmedabad',
    title: '2BHK and 3BHK interior design in Ahmedabad: a room-by-room planning guide',
    seoTitle: '2BHK & 3BHK Interior Design in Ahmedabad: Planning Guide',
    description:
      'How to plan 2BHK and 3BHK flat interiors in Ahmedabad room by room: storage, kitchens, lighting, ceilings and the order work happens in, from SBS PROJECTS.',
    category: 'Home interiors',
    published: '2026-12-11',
    updated: '2026-12-11',
    readMinutes: 6,
    image: MEDIA.residential,
    intro:
      "Most 2BHK and 3BHK flats in Ahmedabad are handed over as bare shells: plastered walls, basic flooring and a kitchen platform. Turning that shell into a home is a sequence of decisions, and getting the order right saves money and rework. This guide walks through how we plan a flat, room by room.",
    sections: [
      {
        heading: 'Start with how your family uses each room',
        paragraphs: [
          'Before choosing colours or finishes, list what happens in every room on a normal weekday. Who works from home? Do grandparents stay over? Where do school bags, shoes and the ironing pile end up? These answers decide where storage, lights and sockets go, which is far harder to change later than a paint colour.',
          'In a 2BHK, the second bedroom often has to work as a study, guest room and storage room at once. In a 3BHK there is usually space to give each of those its own place.',
        ],
      },
      {
        heading: 'Living room',
        list: [
          'Decide the TV wall first: it fixes the sofa position, the false-ceiling lights and where wiring must be hidden.',
          'Plan a closed storage unit near the entrance for shoes and daily items so the living room stays clear.',
          "A pooja unit or mandir can sit in the living room, foyer or a corner of the dining area. Plan its lighting and ventilation together with the ceiling.",
          'Keep walking paths at least about 90 cm wide so the room feels open, especially in compact flats.',
        ],
      },
      {
        heading: 'Kitchen',
        paragraphs: [
          'The existing platform usually fixes the kitchen layout. Most Ahmedabad flats have an L-shaped or parallel layout. A modular kitchen built around that platform gives you tall units for groceries, pull-outs for utensils and a dedicated spot for the water purifier and microwave. Our modular kitchen guide covers layouts and materials in detail.',
        ],
      },
      {
        heading: 'Bedrooms',
        list: [
          'Wardrobes floor-to-ceiling use the full wall height; the top section holds seasonal items and luggage.',
          'A bed with hydraulic or drawer storage adds a lot of space in compact bedrooms.',
          "In children's rooms, plan a study table with enough sockets and a wall that can change as they grow.",
          "Put reading lights and switches beside the bed, not only at the door.",
        ],
      },
      {
        heading: 'Ceilings, lighting and electrical',
        paragraphs: [
          'False ceilings hide wiring and let you layer light: soft general light, focused light over work areas, and accent light for features. They must be planned before carpentry so cut-outs, curtain pockets and AC pipes line up.',
          'Finalise switchboard positions, AC points and TV/data points at the planning stage. Moving them after tiling or panelling means breaking finished work.',
        ],
      },
      {
        heading: 'The order work happens in',
        list: [
          'Measurement and space planning',
          'Design approval and a clear, itemised quotation',
          'Civil and electrical changes, then false ceiling',
          'Furniture made in the factory while site work runs',
          'Installation, painting, lights and final detailing',
          'Cleaning and handover walkthrough',
        ],
        paragraphs: [
          'Because SBS PROJECTS makes furniture in its own factory in Gota while civil and ceiling work runs on site, these two tracks overlap rather than waiting on each other.',
        ],
      },
      {
        heading: 'Where to start',
        paragraphs: [
          'If you have just got possession, start with a site visit and measurement. You can also try our budget planner to see how flat size and finish change an example budget before speaking to us.',
        ],
      },
    ],
    related: [
      { label: 'Interior design budget: how a quote is built', path: '/ideas/interior-design-budget-guide/' },
      { label: 'Budget planner and quotes', path: '/contact/' },
      { label: 'Wardrobes and custom furniture', path: '/services/wardrobes-custom-furniture-ahmedabad/' },
      { label: 'See our design concepts', path: '/projects/' },
    ],
  },
  {
    slug: 'modular-kitchen-design-guide',
    title: 'Modular kitchen design guide: layouts, materials and storage that work',
    seoTitle: 'Modular Kitchen Design Guide: Layouts & Materials | Ahmedabad',
    description:
      'Choose the right modular kitchen layout, carcass material, shutters and storage for an Indian home. A practical guide from SBS PROJECTS, Ahmedabad.',
    category: 'Kitchens',
    published: '2026-12-11',
    updated: '2026-12-11',
    readMinutes: 6,
    image: MEDIA.kitchen,
    intro:
      'A modular kitchen is built from factory-made units that are fitted on site. Done well, it makes daily cooking faster and keeps the kitchen easy to clean. These are the choices that matter most, in the order we discuss them with clients.',
    sections: [
      {
        heading: 'Pick the layout your room already suggests',
        list: [
          'L-shaped: the most common layout in flats; keeps the hob, sink and fridge close together.',
          'Parallel (galley): two counters facing each other; efficient in narrow kitchens.',
          'U-shaped: three walls of storage; suits larger kitchens and joint families.',
          'Straight: one wall; works for compact flats and studio homes.',
          'Island: a free-standing counter; needs a large, open kitchen with clear walking space around it.',
        ],
        paragraphs: [
          'Keep the sink, the hob and the fridge within easy reach of each other, and leave clear counter space beside the hob for preparation.',
        ],
      },
      {
        heading: 'Carcass: the box behind the doors',
        paragraphs: [
          'The carcass carries the weight and faces moisture around the sink. For areas near water, moisture-resistant boards are the safer choice. Ask what material is used for the sink unit specifically, not just the kitchen in general.',
        ],
      },
      {
        heading: 'Shutters and finishes',
        list: [
          'Laminate: durable, easy to clean and available in many colours and textures.',
          'Acrylic: high gloss and a seamless modern look; shows fingerprints more easily.',
          'PU or painted finishes: smooth, premium look in any colour; needs careful handling.',
          'Glass or profile shutters: good for a display unit or a few top cabinets.',
        ],
      },
      {
        heading: 'Storage that earns its space',
        list: [
          'Deep drawers for utensils instead of hinged doors under the counter.',
          'A tall unit for groceries so everything is visible at once.',
          'A corner solution so the blind corner of an L-shaped kitchen is usable.',
          'Dedicated spots for the water purifier, microwave and everyday masala.',
          'A tall loft or upper units for things used a few times a year.',
        ],
      },
      {
        heading: 'Plan services before the cabinets',
        paragraphs: [
          'Sockets for the mixer, chimney, purifier and microwave; the gas pipeline; and the sink drain all need to be fixed before cabinets are measured for production. Changing them later means altering finished units.',
        ],
      },
      {
        heading: 'Why factory-made matters',
        paragraphs: [
          'SBS PROJECTS produces modular kitchens in its own factory in Gota, Ahmedabad, and installs them with its own team. Cutting and edge-banding in a factory gives cleaner joints than site carpentry, and it lets production run while other site work continues.',
        ],
      },
    ],
    related: [
      { label: 'Modular kitchens in Ahmedabad', path: '/services/modular-kitchen-ahmedabad/' },
      { label: 'See the stone and teak kitchen concept', path: '/projects/stone-and-teak-kitchen/' },
      { label: 'Get a kitchen quote', path: '/contact/' },
    ],
  },
  {
    slug: 'interior-design-budget-guide',
    title: 'Interior design budget in Ahmedabad: how a quote is built, line by line',
    seoTitle: 'Interior Design Cost in Ahmedabad: How Quotes Are Built',
    description:
      'What drives interior design cost for a flat or office in Ahmedabad, how per-sq-ft rates compare with itemised quotes, and how to plan your budget wisely.',
    category: 'Budget',
    published: '2026-12-11',
    updated: '2026-12-11',
    readMinutes: 5,
    image: MEDIA.aboutMain,
    intro:
      "\"How much will my interiors cost?\" is the first question almost everyone asks. The honest answer is that it depends on a handful of decisions, and once you know them you can control the budget instead of being surprised by it.",
    sections: [
      {
        heading: 'What actually drives the cost',
        list: [
          'Scope: furniture only, or also false ceiling, civil changes, electrical and painting.',
          'Area and number of rooms being done.',
          'Materials: board grade for wardrobes and kitchens, and the finish on shutters.',
          'Hardware: hinges, channels and kitchen fittings vary widely in quality and price.',
          'Customisation: special shapes, wall panelling and feature elements take more time.',
          'Timeline: compressed schedules can need more workers on site at once.',
        ],
      },
      {
        heading: 'Per-square-foot rates or an itemised quote',
        paragraphs: [
          'A per-sq-ft rate is quick to understand and useful for an early budget. An itemised quote lists every unit, material and service separately, so you can see exactly what you are paying for and adjust it. We always confirm with an itemised quotation after measuring the site.',
          'The budget planner on this website currently shows example figures for illustration only; your quotation is based on your actual site.',
        ],
      },
      {
        heading: 'Where to spend and where to save',
        list: [
          'Spend on what you touch daily: kitchen hardware, wardrobe channels, good switches and lighting.',
          'Spend on moisture resistance in kitchens and bathrooms.',
          'Save on decorative items that can be added later.',
          'Phase the work: do the kitchen and bedrooms first, add feature walls later.',
        ],
      },
      {
        heading: 'Questions to ask any interior designer',
        list: [
          'What is included, and what is excluded, from this quote?',
          'Which board, laminate and hardware brands are specified?',
          'Who does the civil, electrical and carpentry work, and who supervises it?',
          'What is the payment schedule, and what is the timeline for each stage?',
          'What happens if something needs fixing after handover?',
        ],
      },
      {
        heading: 'Getting your number',
        paragraphs: [
          'Try the budget planner on our Contact page to see how size and finish change an example budget, then book a site visit. After measuring, we share an itemised quotation so you can make decisions line by line.',
        ],
      },
    ],
    related: [
      { label: 'Budget planner and quotes', path: '/contact/' },
      { label: '2BHK and 3BHK planning guide', path: '/ideas/2bhk-3bhk-interior-design-ahmedabad/' },
      { label: 'Turnkey interiors in Ahmedabad', path: '/services/turnkey-interiors-ahmedabad/' },
    ],
  },
  {
    slug: 'office-interior-design-checklist',
    title: 'Office interior design in Ahmedabad: a checklist before you start',
    seoTitle: 'Office Interior Design in Ahmedabad: Fit-out Checklist',
    description:
      'A practical office fit-out checklist for Ahmedabad businesses: space planning, power and data, lighting, acoustics, storage and handover, from SBS PROJECTS.',
    category: 'Commercial',
    published: '2026-12-11',
    updated: '2026-12-11',
    readMinutes: 5,
    image: MEDIA.commercial,
    intro:
      'An office interior has to work for staff, impress visitors and often be ready by a fixed date. Most delays and extra costs come from decisions taken too late. Work through this checklist before work starts on site.',
    sections: [
      {
        heading: 'Space planning',
        list: [
          'Headcount today and in two to three years.',
          'Workstations, cabins, meeting rooms and a reception: how many of each.',
          'A pantry, storage room, server or network rack, and washrooms.',
          'Clear walking routes and emergency exits kept free.',
        ],
      },
      {
        heading: 'Power, data and services',
        list: [
          'Socket and data points at every workstation, plus spares.',
          'A separate circuit for servers or heavy equipment where needed.',
          'AC layout planned with the false ceiling and partitions.',
          'Check building rules for work timings, debris removal and permissions.',
        ],
      },
      {
        heading: 'Lighting and acoustics',
        paragraphs: [
          'Even, glare-free light over desks reduces eye strain. Meeting rooms and cabins benefit from acoustic treatment: partitions, ceiling materials or panels that keep conversations private.',
        ],
      },
      {
        heading: 'Brand and first impressions',
        paragraphs: [
          'Reception and meeting rooms are where clients form an impression. Use your brand colours, a signage wall and good lighting there, and keep work areas calm and practical.',
        ],
      },
      {
        heading: 'Furniture and storage',
        list: [
          'Workstations sized for the equipment people actually use.',
          'Lockable storage for files and personal items.',
          'Custom cabins and reception counters made to fit the space exactly.',
        ],
      },
      {
        heading: 'Schedule and handover',
        paragraphs: [
          'Agree a stage-wise timeline before starting. With a turnkey contractor, one team coordinates civil, electrical, carpentry and finishing, so there is a single point of responsibility for the date. SBS PROJECTS handles office interiors on a turnkey basis, with furniture from its own factory in Gota.',
        ],
      },
    ],
    related: [
      { label: 'Office, shop and showroom interiors', path: '/services/office-shop-interiors-ahmedabad/' },
      { label: 'See the study and workspace concept', path: '/projects/home-study-workspace/' },
      { label: 'Discuss your office project', path: '/contact/' },
    ],
  },
];

export const articleBySlug = (slug: string): Article | undefined => ARTICLES.find((a) => a.slug === slug);
