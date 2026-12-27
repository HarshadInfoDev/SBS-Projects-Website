/**
 * SBS PROJECTS — business information.
 * Update contact details, addresses and links here; every page reads from this file.
 * Values in [square brackets] are placeholders waiting for confirmation.
 */
export const SITE = {
  /**
   * THE switch for unconfirmed content. While false, visitors never see anything that is still a sample:
   * testimonials, project cards, the video slot, draft mission and vision,
   * and any text still in [square brackets]. Real content appears by itself once it replaces the sample
   * (see "Before launch" in README.md). Set to true only to preview the samples on your own computer.
   */
  showSampleContent: false as boolean,

  name: 'SBS PROJECTS',
  /** The name as Google should show it above search results (site name). */
  searchName: 'SBS Projects',
  tagline: 'Interiors · Furniture · Turnkey',
  /** Public website address — used for canonical links, sitemap and social previews. */
  url: 'https://sbsprojects.in',
  city: 'Ahmedabad',
  region: 'Gujarat',
  country: 'IN',

  about:
    'SBS PROJECTS delivers interior, furniture and turnkey project solutions with a focus on practical planning, modern aesthetics, quality workmanship and coordinated execution. From concept to final handover, we aim to provide a smooth and professional experience for residential and commercial spaces.',

  phones: [
    { display: '+91 97251 16224', tel: '+919725116224' },
    { display: '+91 70481 22013', tel: '+917048122013' },
  ],
  whatsapp: {
    number: '919725116224',
    display: '+91 97251 16224',
    defaultMessage: "Hi SBS Projects, I'd like to discuss an interior project.",
  },
  email: 'contactsbsprojects@gmail.com',

  office: {
    label: 'Office',
    lines: ['A-104, Aarmbh Vistara', 'Chandlodiya, Ahmedabad'],
    postalCode: '382481',
    mapQuery: 'Aarmbh Vistara Chandlodiya Ahmedabad',
  },
  factory: {
    label: 'Factory',
    lines: ['F.F. 18, Goteswar Estate', 'Nr. Gota Railway Crossing, Gota, Ahmedabad'],
    postalCode: '382481',
    mapQuery: 'Goteswar Estate Gota Ahmedabad',
    /** Exact spot, the same as the pin on the Google Business Profile. */
    geo: { latitude: 23.08988, longitude: 72.54063 },
  },

  /** The same hours for search engines (24-hour clock). Change both together, and the Google Business Profile. */
  openingHours: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '10:00',
    closes: '19:00',
  },
  hours: [
    { days: 'Monday – Saturday', time: '10 am – 7 pm' },
  ],

  /**
   * Social profiles. Replace each with your page URL. An icon stays hidden while its value is ''
   * or only a platform's home page, as now.
   */
  social: {
    instagram: 'https://www.instagram.com/', // [TO ADD: your Instagram profile URL]
    facebook: 'https://www.facebook.com/', // [TO ADD: your Facebook page URL]
    youtube: 'https://www.youtube.com/', // [TO ADD: your YouTube channel URL]
    pinterest: '', // [OPTIONAL]
  },

  /**
   * Areas you actually serve (used in search-engine data and the Contact page).
   * Add neighbourhoods/cities only if you genuinely take projects there, e.g. 'Gandhinagar', 'Bopal'.
   */
  areasServed: ['Ahmedabad'] as string[],

  /**
   * Google Search Console verification: paste ONLY the code from the HTML-tag method
   * (the value inside content="…"), then push. Leave '' if verifying another way.
   */
  googleSiteVerification: '-CpW58UHLB9FZYetIpYYriznG7NmsZFhoyls0345CPw', // keep: removing it ends the verification

  stats: {
    projects: '[XX]+',
    years: '[XX]',
  },

  /**
   * Enquiry form delivery — see README "Enquiry form".
   * Paste a free Web3Forms access key (https://web3forms.com, created with contactsbsprojects@gmail.com)
   * and every enquiry is emailed to you instantly. Until a key is added, the form falls back to
   * opening WhatsApp with the visitor's details pre-filled (the visitor must tap Send).
   */
  enquiry: {
    web3formsAccessKey: '', // [TO ADD]
    emailSubject: 'New website enquiry — SBS PROJECTS',
  },
} as const;

/** Text still waiting for a real value, e.g. '[Confirm hours]'. */
export const isPlaceholder = (text: string): boolean => /\[[^\]]*\]/.test(text);

/** Whether a piece of content may be shown: always when real, only with the switch on while it is a sample. */
export const canShow = (isSample: boolean): boolean => SITE.showSampleContent || !isSample;

/** A social URL that is just a platform's home page is a placeholder, not a real profile. */
export const isRealProfile = (url: string): boolean => !!url && !/^https?:\/\/(www\.)?[^/]+\/?$/.test(url);

/** Social icons for the footer and Contact page: confirmed profiles only. */
export const SOCIAL_LINKS = (
  [
    { icon: 'instagram', label: 'Instagram', url: SITE.social.instagram },
    { icon: 'facebook', label: 'Facebook', url: SITE.social.facebook },
    { icon: 'youtube', label: 'YouTube', url: SITE.social.youtube },
    { icon: 'pinterest', label: 'Pinterest', url: SITE.social.pinterest },
  ] as const
).filter((s) => isRealProfile(s.url));

export const whatsappLink = (message: string = SITE.whatsapp.defaultMessage): string =>
  `https://wa.me/${SITE.whatsapp.number}?text=${encodeURIComponent(message)}`;

export const mapLink = (query: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const NAV = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Projects', path: '/projects' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Contact', path: '/contact' },
] as const;
