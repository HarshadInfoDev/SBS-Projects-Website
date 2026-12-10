import { MEDIA } from './media.config';
import { ImageRef, Testimonial } from './models';

/** Homepage hero slides. Add `image.src` to show a real photo behind each slide. */
export const HERO_SLIDES: { eyebrow: string; title: string; text: string; image: ImageRef }[] = [
  {
    eyebrow: 'Interior design · Ahmedabad',
    title: 'Interiors planned with care, built to last.',
    text: 'Residential and commercial interiors, furniture and turnkey projects — from concept to final handover.',
    image: MEDIA.hero1,
  },
  {
    eyebrow: 'Modular & custom furniture',
    title: 'Furniture made in our own factory.',
    text: 'Wardrobes, storage, TV units, kitchens and bespoke work, produced at our Gota facility and fitted on site.',
    image: MEDIA.hero2,
  },
  {
    eyebrow: 'Turnkey projects',
    title: 'One team, from first sketch to handover.',
    text: 'Civil, electrical, carpentry and finishing coordinated end to end, so your project runs smoothly.',
    image: MEDIA.hero3,
  },
];

/** SAMPLE testimonials — replace with real client reviews and set isSample to false. */
export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'The team planned every corner of our home practically and the furniture finish is excellent. Handover was right on schedule.',
    name: '[Client name]',
    meta: '3BHK residence, Ahmedabad',
    isSample: true,
  },
  {
    quote:
      'From civil work to the final lights, SBS Projects coordinated everything. We only had to make decisions, not chase people.',
    name: '[Client name]',
    meta: 'Office interior',
    isSample: true,
  },
  {
    quote:
      'Our modular kitchen was made in their own factory and fitted perfectly. Clean work and very professional.',
    name: '[Client name]',
    meta: 'Modular kitchen',
    isSample: true,
  },
];

export const ABOUT_HIGHLIGHTS = [
  'Practical space planning',
  'In-house furniture factory',
  'Coordinated site execution',
  'Residential & commercial',
];

export const RESIDENTIAL_SPACES = ['Living room', 'Bedrooms', "Kids' rooms", 'Pooja unit', 'Foyer', 'Dining'];
export const COMMERCIAL_SPACES = ['Offices', 'Showrooms', 'Retail stores', 'Clinics', 'Cafés & restaurants'];
export const KITCHEN_FURNITURE = [
  'L-shaped kitchens',
  'Wardrobes',
  'U-shaped & parallel',
  'Storage units',
  'Island kitchens',
  'TV units & bespoke',
];

export const WHY_CHOOSE = [
  { icon: 'home', title: 'Design + build together', text: 'Interiors, furniture and site work coordinated by one team — no juggling contractors.' },
  { icon: 'factory', title: 'Our own factory', text: 'Furniture made at our Gota facility, with direct control over materials and finish.' },
  { icon: 'plan', title: 'Practical planning', text: 'Layouts designed for daily use first, with modern aesthetics that last.' },
  { icon: 'check', title: 'Smooth handover', text: 'Detailing, installation and finishing checked before we hand you the keys.' },
] as const;

export const PROCESS_STEPS = [
  { title: 'Consultation', text: 'We visit, measure and understand your needs, style and budget.' },
  { title: 'Planning & design', text: 'Space planning, layouts and design visuals for your approval.' },
  { title: 'Quotation', text: 'A clear, itemised estimate with materials and timeline.' },
  { title: 'Production & execution', text: 'Factory production with civil, electrical and carpentry on site.' },
  { title: 'Handover', text: 'Detailing, installation, cleaning and final walkthrough.' },
];

/** About page. Mission and vision are DRAFTS — please confirm or edit. */
export const ABOUT = {
  founderStory: '[Founder story — when and why SBS Projects started, and the journey so far. To be provided.]',
  mission:
    'To plan and build interiors that are practical every day, beautiful for years, and delivered without stress.',
  vision: "To be Ahmedabad's most trusted name for coordinated interior and turnkey projects.",
  missionVisionAreDrafts: true,
  strengths: [
    { title: 'Practical planning', text: 'Layouts and storage designed around real daily routines.' },
    { title: 'Modern aesthetics', text: 'Clean, timeless design with considered materials and lighting.' },
    { title: 'Quality workmanship', text: 'Furniture produced in our own Gota factory, finished with care.' },
    { title: 'Coordinated execution', text: 'Civil, electrical and carpentry teams working to one plan.' },
    { title: 'Concept to handover', text: 'One point of contact through design, production and installation.' },
    { title: 'Residential & commercial', text: 'Homes, offices, showrooms and retail spaces across Ahmedabad.' },
  ],
};
