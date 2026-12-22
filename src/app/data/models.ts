/** Shared content types. Edit the data files, not these types. */

export interface ImageRef {
  /** Path under /public, e.g. '/images/projects/villa-1.jpg'. Leave empty to show a labelled placeholder. */
  src?: string;
  /** Describes the photo for screen readers and SEO. */
  alt: string;
  /** Short label shown on the placeholder until a real photo is added. */
  placeholder: string;
  /** Placeholder tint (keeps the page balanced until photos arrive). */
  tone?: string;
}

export interface Service {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  items: string[];
  description: string;
  image: ImageRef;
}

export type ProjectCategory = 'residential' | 'commercial' | 'kitchen' | 'bedroom';

export interface Project {
  id: string;
  name: string;
  type: string;
  category: ProjectCategory;
  location: string;
  year: string;
  area: string;
  featured?: boolean;
  image: ImageRef;
}

export interface InteriorPackage {
  id: string;
  name: string;
  price: string;
  priceUnit?: string;
  summary: string;
  features: string[];
  highlighted?: boolean;
  badge?: string;
}

export interface PackageComparisonRow {
  feature: string;
  values: [string, string, string];
}

export type GalleryCategory = 'living' | 'bedroom' | 'kitchen' | 'office' | 'details';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  /** Relative tile height in the masonry grid: 2 = short, 3 = tall. */
  size: 2 | 3;
  image: ImageRef;
}

export interface Testimonial {
  quote: string;
  name: string;
  meta: string;
  isSample: boolean;
}

export interface Faq {
  question: string;
  answer: string;
  /** Shown only while the packages themselves are shown. */
  aboutPackages?: boolean;
  /** Sentence added to the answer only while the packages are shown. */
  packageNote?: string;
}

export interface FilterOption<T extends string> {
  id: T | 'all';
  label: string;
}
