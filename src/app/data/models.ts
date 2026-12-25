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
  /** One of our own computer-generated images: shown with a "3D visualisation" label. */
  render?: true;
  /** Pixel width of the full-size file, for renders that also have a half-size `-half` version. */
  width?: number;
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
  /** Also the page address: /projects/<id>/. Use lowercase-with-dashes, e.g. '3bhk-chandlodiya'. */
  id: string;
  name: string;
  type: string;
  category: ProjectCategory;
  location: string;
  year: string;
  area: string;
  featured?: boolean;
  image: ImageRef;
  /** Optional text and extra photos for the project's own page. */
  description?: string;
  details?: ImageRef[];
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
}

export interface FilterOption<T extends string> {
  id: T | 'all';
  label: string;
}
