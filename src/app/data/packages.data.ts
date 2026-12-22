import { Faq, InteriorPackage, PackageComparisonRow } from './models';

/**
 * Interior packages — SAMPLE PRICING AND INCLUSIONS.
 * Replace `price` and `features` with SBS PROJECTS' confirmed details, then set
 * PACKAGES_ARE_SAMPLE to false: the packages then appear on the site without a "sample" notice.
 */
export const PACKAGES_ARE_SAMPLE = true;

export const PACKAGES: InteriorPackage[] = [
  {
    id: 'essential',
    name: 'Essential',
    price: '₹ [Sample]',
    priceUnit: '/ sq ft',
    summary: 'Smart, functional interiors for first homes and rentals.',
    features: [
      'Space planning & 2D layout',
      'Modular kitchen (standard finish)',
      'Wardrobes & TV unit',
      'Basic false ceiling & lighting',
      'Standard laminate finishes',
    ],
  },
  {
    id: 'signature',
    name: 'Signature',
    price: '₹ [Sample]',
    priceUnit: '/ sq ft',
    summary: 'Complete home interiors with 3D design and premium finishes.',
    features: [
      'Everything in Essential',
      '3D design visuals',
      'Wall design & feature panelling',
      'Designer false ceiling & lighting',
      'Dedicated site coordinator',
    ],
    highlighted: true,
    badge: 'Most chosen',
  },
  {
    id: 'turnkey-luxe',
    name: 'Turnkey Luxe',
    price: 'On request',
    summary: 'End-to-end turnkey execution for villas and commercial spaces.',
    features: [
      'Everything in Signature',
      'Civil & electrical work',
      'Bespoke furniture from our factory',
      'Material coordination',
      'Final detailing & handover',
    ],
  },
];

export const PACKAGE_COMPARISON: PackageComparisonRow[] = [
  { feature: 'Space planning & 2D layout', values: ['✓', '✓', '✓'] },
  { feature: '3D design visuals', values: ['—', '✓', '✓'] },
  { feature: 'Modular kitchen', values: ['Standard', 'Premium', 'Bespoke'] },
  { feature: 'Wardrobes & storage', values: ['✓', '✓', '✓'] },
  { feature: 'TV unit & wall design', values: ['TV unit', '✓', '✓'] },
  { feature: 'False ceiling & lighting', values: ['Basic', 'Designer', 'Designer'] },
  { feature: 'Civil & electrical work', values: ['—', 'Optional', '✓'] },
  { feature: 'Material coordination', values: ['—', '✓', '✓'] },
  { feature: 'Dedicated site coordinator', values: ['—', '✓', '✓'] },
  { feature: 'Final detailing & handover', values: ['✓', '✓', '✓'] },
];

export const PACKAGE_FAQS: Faq[] = [
  {
    question: 'How is the final cost decided?',
    answer:
      'After a site visit and measurement we prepare an itemised quotation based on your area, chosen materials and finishes.',
    packageNote: 'Package prices are a starting guide only.',
  },
  {
    aboutPackages: true,
    question: 'Can I customise a package?',
    answer:
      'Yes. Packages are a starting point — rooms, materials and furniture items can be added or removed to suit your needs and budget.',
  },
  {
    question: 'Do you make the furniture yourselves?',
    answer:
      'Yes. Modular and custom furniture is produced at our own factory in Gota, Ahmedabad, and installed on site by our team.',
  },
  {
    question: 'How long does a project take?',
    answer:
      'It depends on scope. We share a clear timeline with your quotation so you know each stage from design to handover.',
  },
  {
    question: 'Do you handle civil and electrical work?',
    answer:
      'Yes, within our Turnkey Projects service we coordinate civil, electrical, carpentry and material supply.',
  },
];
