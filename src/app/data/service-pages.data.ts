import { RENDERS } from './media.config';
import { Faq, ImageRef } from './models';

/**
 * One page per service (and one for the area around our office and factory), at /services/<slug>/.
 *
 * To add a page: copy one entry, give it a new `slug`, write it, add the URL to public/sitemap.xml
 * and to PAGES in tools/qa/site_check.py. Only add a page for work you really do in a place you really serve:
 * no invented prices, projects, guarantees or client stories, and no copies of one page with the area name changed.
 */
export interface ServicePageSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export interface ServicePageData {
  slug: string;
  /** Short name for links and the breadcrumb. */
  name: string;
  /** Headline on the page. */
  title: string;
  /** Title shown in Google (≤ 60 characters). */
  seoTitle: string;
  /** Snippet shown in Google (120–160 characters). */
  description: string;
  /** What the service is, for search-engine data. */
  serviceType: string;
  /** Pre-selected project type in the enquiry form. */
  enquiryType: string;
  image: ImageRef;
  intro: string;
  sections: ServicePageSection[];
  faqs: Faq[];
  related: { label: string; path: string }[];
}

export const SERVICE_PAGES: ServicePageData[] = [
  {
    slug: 'modular-kitchen-ahmedabad',
    name: 'Modular kitchens',
    title: 'Modular kitchens in Ahmedabad, made in our own factory',
    seoTitle: 'Modular Kitchen in Ahmedabad | Made in Our Gota Factory',
    description:
      'Modular kitchens planned, made and fitted by one Ahmedabad team. L-shaped, U-shaped, parallel and island layouts from our Gota factory. Call 97251 16224.',
    serviceType: 'Modular kitchen design, manufacture and installation',
    enquiryType: 'Modular kitchen',
    image: RENDERS.kitchen,
    intro:
      'We measure your kitchen, plan it around the way you cook, make the units at our Gota factory and fit them on site. You deal with one team from the first measurement to the last handle.',
    sections: [
      {
        heading: 'Layouts we make',
        list: [
          'L-shaped, the usual fit for a flat with a corner platform',
          'Parallel, for narrow kitchens with two facing counters',
          'U-shaped, where three walls can carry storage',
          'Island, for large open kitchens with space to walk around',
        ],
        paragraphs: [
          'Your existing platform, window and drain usually decide the layout. We check those first, so the design you approve is one that can be built.',
        ],
      },
      {
        heading: 'What the work covers',
        list: [
          'Site visit and measurement',
          'Layout and design visuals for your approval',
          'Itemised quotation listing units, materials and finishes',
          'Base units, wall units, tall units and lofts made at the factory',
          'Installation and final adjustment by our own team',
        ],
        paragraphs: [
          'If the kitchen also needs a new platform, plumbing points, wiring or tiles, we can coordinate that as turnkey work so the units and the site are ready for each other.',
        ],
      },
      {
        heading: 'Why the factory matters',
        paragraphs: [
          'Panels are cut and edged in the factory, not on your floor. That means cleaner joints, less dust at home and less time with workers in the house. It also lets production run while civil or electrical work is still going on at the site.',
          'The factory is in Goteswar Estate, near Gota Railway Crossing. You are welcome to visit during working hours before you decide.',
        ],
      },
      {
        heading: 'Before you ask for a quote',
        list: [
          'Rough length of each wall, or a photo of the room',
          'Where the sink, gas line and window are',
          'Appliances you own or plan to buy: hob, chimney, microwave, purifier, dishwasher',
          'What annoys you about your present kitchen',
        ],
        paragraphs: ['Send these on WhatsApp and we can have a useful first conversation before the site visit.'],
      },
    ],
    faqs: [
      {
        question: 'How much does a modular kitchen cost?',
        answer:
          'It depends on the size, the board used for the units, the shutter finish and the hardware. We measure first and then give an itemised quotation, so you can see what each part costs and change it.',
      },
      {
        question: 'Can you work with my existing platform?',
        answer: 'Usually, yes. We measure the platform and plan the units around it. If it needs to change, we tell you before you approve the design.',
      },
      {
        question: 'Which material is best near the sink?',
        answer: 'A moisture-resistant board. Ask for the sink unit material to be written separately in the quotation, because it faces the most water.',
      },
    ],
    related: [
      { label: 'Modular kitchen design guide: layouts and materials', path: '/ideas/modular-kitchen-design-guide/' },
      { label: 'See the stone and teak kitchen concept', path: '/projects/stone-and-teak-kitchen/' },
      { label: 'Wardrobes and custom furniture', path: '/services/wardrobes-custom-furniture-ahmedabad/' },
    ],
  },
  {
    slug: 'wardrobes-custom-furniture-ahmedabad',
    name: 'Wardrobes and furniture',
    title: 'Wardrobes and custom furniture, made to measure in Ahmedabad',
    seoTitle: 'Wardrobes & Custom Furniture in Ahmedabad | SBS PROJECTS',
    description:
      'Made-to-measure wardrobes, TV units, storage and bespoke furniture from our own Gota factory, installed across Ahmedabad. Call or WhatsApp 97251 16224.',
    serviceType: 'Custom and modular furniture manufacture and installation',
    enquiryType: 'Furniture',
    image: RENDERS.bedroom,
    intro:
      'Ready-made furniture leaves gaps: above the wardrobe, beside the bed, behind the door. We make furniture to the size of your wall, in our own factory, and fit it on site.',
    sections: [
      {
        heading: 'What we make',
        list: [
          'Wardrobes, including full-height units that use the wall up to the ceiling',
          'TV units and wall panelling planned with the wiring',
          'Storage for the foyer, passage, study and utility area',
          'Pooja units and furniture for children\'s rooms',
          'One-off bespoke pieces for odd corners and special uses',
        ],
      },
      {
        heading: 'Planning a wardrobe that works',
        list: [
          'Count what you hang and what you fold: the split decides the inside',
          'Keep daily clothes between knee and eye level, and seasonal bags in the loft',
          'Check that shutters or drawers clear the bed and the door',
          'Decide on a mirror, a light and a locker before production, not after',
        ],
        paragraphs: [
          'Sliding shutters save space in front of the unit. Hinged shutters let you see the whole wardrobe at once. We suggest one after measuring the room and the walking space.',
        ],
      },
      {
        heading: 'From drawing to installation',
        paragraphs: [
          'We visit and measure, then share a design with the inside layout as well as the front. Once you approve the design and the itemised quotation, the pieces are produced at our Gota factory and installed by our own team.',
          'Need only one wardrobe or one TV unit? You can use the furniture service by itself. It does not have to be part of a full interior project.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do you make furniture yourselves?',
        answer: 'Yes. Modular and custom furniture is produced at our own factory in Gota, Ahmedabad, and installed on site by our team.',
      },
      {
        question: 'Can I see the factory?',
        answer: 'Yes. It is at F.F. 18, Goteswar Estate, near Gota Railway Crossing, open Monday to Saturday, 10 am to 7 pm. Please call first so someone is free to meet you.',
      },
      {
        question: 'Can you match furniture I already have?',
        answer: 'We can plan new pieces around existing furniture. Share photos in daylight and show us the piece at the site visit so we can compare finishes.',
      },
    ],
    related: [
      { label: 'Modular kitchens in Ahmedabad', path: '/services/modular-kitchen-ahmedabad/' },
      { label: 'See the quiet bedroom concept', path: '/projects/quiet-bedroom/' },
      { label: 'Planning a 2BHK or 3BHK', path: '/ideas/2bhk-3bhk-interior-design-ahmedabad/' },
    ],
  },
  {
    slug: 'office-shop-interiors-ahmedabad',
    name: 'Offices and shops',
    title: 'Office, shop and showroom interiors in Ahmedabad',
    seoTitle: 'Office & Shop Interior Designer in Ahmedabad | SBS PROJECTS',
    description:
      'Office, showroom, shop, clinic and café interiors in Ahmedabad: space planning, furniture from our own factory, electrical and site work with one team.',
    serviceType: 'Commercial interior design and fit-out',
    enquiryType: 'Commercial interior',
    image: RENDERS.study,
    intro:
      'A workplace has to open on a date, work for the people inside it and look right to the people who walk in. We plan the space, make the furniture and coordinate the site so those three things happen together.',
    sections: [
      {
        heading: 'Spaces we work on',
        list: ['Offices and cabins', 'Showrooms', 'Shops and retail stores', 'Clinics', 'Cafés and restaurants'],
      },
      {
        heading: 'What we take care of',
        list: [
          'Space planning: seating, cabins, counters, storage and movement',
          'False ceiling and lighting layout',
          'Workstations, reception desks, counters, display units and storage made at our factory',
          'Electrical, civil and carpentry coordination under turnkey work',
          'Detailing, installation and handover',
        ],
      },
      {
        heading: 'Planning around your opening date',
        paragraphs: [
          'Tell us the date you need to open or move in at the first meeting. Factory production and site work can run side by side, but only when the layout and the electrical points are settled early.',
          'Check your building or market rules too: permitted working hours, lift use and debris removal affect the schedule more than most people expect.',
        ],
      },
      {
        heading: 'Different spaces, different first questions',
        list: [
          'Office: how many people today, and how many in two or three years?',
          'Shop or showroom: what should a customer see in the first few steps?',
          'Clinic: how do patients move from waiting to consultation, and where is privacy needed?',
          'Café or restaurant: how do staff and guests cross, and where does storage go?',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do you take small offices and single shops?',
        answer: 'Yes, share the size and location and we will tell you what the work involves. You can also ask for furniture alone.',
      },
      {
        question: 'Can work happen while the office is running?',
        answer: 'Sometimes, in phases. Making furniture at the factory reduces the work done on your floor. We discuss this at the site visit, because it depends on the space.',
      },
      {
        question: 'Do you handle electrical and civil work?',
        answer: 'Yes. Within our turnkey service we coordinate civil, electrical, carpentry and material supply.',
      },
    ],
    related: [
      { label: 'Office interior checklist', path: '/ideas/office-interior-design-checklist/' },
      { label: 'Turnkey interiors in Ahmedabad', path: '/services/turnkey-interiors-ahmedabad/' },
      { label: 'See the study and workspace concept', path: '/projects/home-study-workspace/' },
    ],
  },
  {
    slug: 'turnkey-interiors-ahmedabad',
    name: 'Turnkey interiors',
    title: 'Turnkey interiors in Ahmedabad: one team from bare site to handover',
    seoTitle: 'Turnkey Interior Contractor in Ahmedabad | SBS PROJECTS',
    description:
      'Turnkey interiors in Ahmedabad for homes and workplaces. Design, civil, electrical, false ceiling, carpentry and factory-made furniture, run by one team.',
    serviceType: 'Turnkey interior contracting',
    enquiryType: 'Turnkey project',
    image: RENDERS.plan,
    intro:
      'Most interior delays happen between trades: the electrician waits for the ceiling, the carpenter waits for the electrician. In a turnkey project we plan and coordinate all of them, and you have one team to call.',
    sections: [
      {
        heading: 'What is included',
        list: [
          'Space planning and interior design',
          'Material coordination',
          'Civil changes',
          'Electrical work',
          'False ceiling and lighting',
          'Carpentry, and furniture from our own factory',
          'Detailing, installation, cleaning and handover',
        ],
        paragraphs: ['The exact scope is written in your itemised quotation, including anything that is not part of the work.'],
      },
      {
        heading: 'How a project runs',
        list: [
          'Consultation: we visit, measure and understand your needs, style and budget',
          'Planning and design: layouts and visuals for your approval',
          'Quotation: an itemised estimate with materials and timeline',
          'Production and execution: the factory and the site work in parallel',
          'Handover: detailing, cleaning and a final walkthrough with you',
        ],
      },
      {
        heading: 'When turnkey makes sense',
        list: [
          'You have just taken possession of a new flat or bungalow',
          'You are fitting out an office, shop or clinic with a fixed date',
          'You live in another city and cannot visit the site every day',
          'The job needs three or more trades',
        ],
        paragraphs: [
          'If you only need furniture, or already have a contractor you trust, a full turnkey project may be more than you need. Tell us, and we will quote only for the part you want.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How long does a turnkey project take?',
        answer: 'It depends on the size and how much civil work there is. We share a clear timeline with your quotation, so you know each stage from design to handover.',
      },
      {
        question: 'Who is my point of contact?',
        answer: 'One point of contact from our team, through design, production and installation.',
      },
      {
        question: 'Can I change the design after work starts?',
        answer: 'Tell us as early as you can. Changes after production has started can affect cost and time, so it is best to settle the drawings before the factory begins.',
      },
    ],
    related: [
      { label: 'How an interior quote is built', path: '/ideas/interior-design-budget-guide/' },
      { label: 'Office, shop and showroom interiors', path: '/services/office-shop-interiors-ahmedabad/' },
      { label: 'Planning a 2BHK or 3BHK', path: '/ideas/2bhk-3bhk-interior-design-ahmedabad/' },
    ],
  },
  {
    slug: 'interior-designer-gota-chandlodiya',
    name: 'Gota and Chandlodiya',
    title: 'Interior designer in Gota and Chandlodiya, Ahmedabad',
    seoTitle: 'Interior Designer in Gota & Chandlodiya, Ahmedabad',
    description:
      'SBS PROJECTS has its office in Chandlodiya and its furniture factory in Gota. Visit us near Gota Railway Crossing, Monday to Saturday, 10 am to 7 pm.',
    serviceType: 'Interior design, furniture and turnkey interiors',
    enquiryType: 'Residential interior',
    image: RENDERS.livingRoom,
    intro:
      'This is our own neighbourhood. Our office is in Chandlodiya and our furniture factory is near Gota Railway Crossing, so if your home, office or shop is close by, so are we.',
    sections: [
      {
        heading: 'Where to find us',
        list: [
          'Factory: F.F. 18, Goteswar Estate, near Gota Railway Crossing, Gota, Ahmedabad 382481',
          'Office: A-104, Aarmbh Vistara, Chandlodiya, Ahmedabad 382481',
          'Open Monday to Saturday, 10 am to 7 pm',
          'Call 97251 16224 or 70481 22013',
        ],
        paragraphs: ['Visitors are welcome at the factory. Call before you come, so someone is free to meet you.'],
      },
      {
        heading: 'Why a nearby team helps',
        list: [
          'Site visits and measurements are easier to arrange',
          'You can see materials and furniture at the factory before approving them',
          'Finished units travel a short distance from the factory to your home',
          'If something needs adjusting during installation, the workshop is close',
        ],
      },
      {
        heading: 'What we do here',
        list: [
          'Interior design for flats, bungalows and villas',
          'Modular kitchens, wardrobes, TV units and custom furniture',
          'False ceilings, wall design and lighting',
          'Office, shop and showroom interiors',
          'Turnkey projects with civil, electrical and carpentry work',
        ],
        paragraphs: ['We also take projects in the rest of Ahmedabad. The team, the factory and the way we work are the same.'],
      },
      {
        heading: 'New flat in the area?',
        paragraphs: [
          'Many flats are handed over with plain walls, basic flooring and a kitchen platform. Before you buy furniture, get the electrical points, false ceiling and kitchen plan settled, because these are hard to change later.',
          'Send us the floor plan on WhatsApp. It is enough for a first conversation about what to do now and what can wait.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I visit without an appointment?',
        answer: 'Yes, during working hours. A quick call first helps, so the right person is there to meet you.',
      },
      {
        question: 'Do you work only in Gota and Chandlodiya?',
        answer: 'No. We are based here and work across Ahmedabad.',
      },
      {
        question: 'Do you take small jobs nearby, such as one wardrobe?',
        answer: 'You can use our furniture service by itself. Share the size and a photo, and we will tell you how we can help.',
      },
    ],
    related: [
      { label: 'Modular kitchens in Ahmedabad', path: '/services/modular-kitchen-ahmedabad/' },
      { label: 'Wardrobes and custom furniture', path: '/services/wardrobes-custom-furniture-ahmedabad/' },
      { label: 'Maps and contact details', path: '/contact/' },
    ],
  },
];

export const servicePageBySlug = (slug: string): ServicePageData | undefined => SERVICE_PAGES.find((s) => s.slug === slug);
