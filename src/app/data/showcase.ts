import { CONCEPTS, Concept } from './concepts.data';
import { ImageRef, Project } from './models';
import { VISIBLE_PROJECTS } from './visible-content';

/** What a portfolio plate needs, whether it shows a completed project or a design concept. */
export interface ShowcaseItem {
  slug: string;
  title: string;
  /** One plain line under the title. */
  note: string;
  image: ImageRef;
}

export const fromConcept = (c: Concept): ShowcaseItem => ({ slug: c.slug, title: c.title, note: c.summary, image: c.image });

export const fromProject = (p: Project): ShowcaseItem => ({
  slug: p.id,
  title: p.name,
  note: `${p.type}, ${p.location}`,
  image: p.image,
});

export const projectById = (id: string): Project | undefined => VISIBLE_PROJECTS.find((p) => p.id === id);

/** Every /projects/<slug>/ page that exists. */
export const SHOWCASE_SLUGS: string[] = [...VISIBLE_PROJECTS.map((p) => p.id), ...CONCEPTS.map((c) => c.slug)];
