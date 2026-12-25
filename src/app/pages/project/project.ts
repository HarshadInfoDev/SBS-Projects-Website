import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { imageUrl } from '../../core/image-loader';
import { SeoService } from '../../core/seo.service';
import { CONCEPTS, Concept, conceptBySlug } from '../../data/concepts.data';
import { ImageRef } from '../../data/models';
import { ShowcaseItem, fromConcept, fromProject, projectById } from '../../data/showcase';
import { whatsappLink } from '../../data/site.config';
import { VISIBLE_PROJECTS } from '../../data/visible-content';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { Picture } from '../../shared/components/picture/picture';
import { ProjectCard } from '../../shared/components/project-card/project-card';
import { RevealDirective } from '../../shared/directives/reveal.directive';

interface ProjectView {
  slug: string;
  title: string;
  summary: string;
  intent: string;
  image: ImageRef;
  details: ImageRef[];
  facts: { label: string; value: string }[];
  /** Set for a 3D design concept, undefined for a completed project. */
  concept?: Concept;
  enquiry: { type: string; concept?: string };
  whatsapp: string;
}

const TYPE_FOR_CATEGORY = {
  residential: 'Residential interior',
  bedroom: 'Residential interior',
  commercial: 'Commercial interior',
  kitchen: 'Modular kitchen',
} as const;

/** One completed project or one design concept, at /projects/<slug>/. */
@Component({
  selector: 'app-project',
  imports: [RouterLink, PageHero, Picture, ProjectCard, CtaBand, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project.html',
  styleUrl: './project.scss',
})
export class ProjectPage {
  /** From the route /projects/:slug (component input binding). */
  readonly slug = input.required<string>();

  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);
  protected readonly swatch = (src: string): string => imageUrl(src, 600);

  protected readonly page = computed<ProjectView | undefined>(() => {
    const concept = conceptBySlug(this.slug());
    if (concept) {
      return {
        ...concept,
        facts: [],
        concept,
        enquiry: { type: concept.enquiryType, concept: concept.slug },
        whatsapp: whatsappLink(`Hi SBS Projects, I saw your design concept "${concept.title}" and would like to discuss my space.`),
      };
    }
    const p = projectById(this.slug());
    if (!p) return undefined;
    return {
      slug: p.id,
      title: p.name,
      summary: `${p.type} in ${p.location}`,
      intent: p.description ?? '',
      image: p.image,
      details: p.details ?? [],
      facts: [
        { label: 'Type', value: p.type },
        { label: 'Location', value: p.location },
        { label: 'Year', value: p.year },
        { label: 'Area', value: p.area },
      ],
      enquiry: { type: TYPE_FOR_CATEGORY[p.category] },
      whatsapp: whatsappLink(`Hi SBS Projects, I saw your project "${p.name}" and would like to discuss my space.`),
    };
  });

  /** The next concept, or the next project, looping back to the first. */
  protected readonly next = computed<ShowcaseItem | undefined>(() => {
    const list = conceptBySlug(this.slug()) ? CONCEPTS.map(fromConcept) : VISIBLE_PROJECTS.map(fromProject);
    const at = list.findIndex((x) => x.slug === this.slug());
    return list.length > 1 && at >= 0 ? list[(at + 1) % list.length] : undefined;
  });

  constructor() {
    // An effect, because "Next room" keeps this component and only changes the slug.
    effect(() => {
      const p = this.page();
      if (!p) {
        this.router.navigateByUrl('/not-found', { skipLocationChange: true });
        return;
      }
      this.seo.set({
        title: `${p.title}${p.concept ? ', 3D design concept' : ''} | SBS PROJECTS`,
        description: p.concept
          ? `${p.summary} A 3D design concept by SBS PROJECTS, Ahmedabad, with its layout and materials explained.`
          : `${p.summary} by SBS PROJECTS.`,
        path: `/projects/${p.slug}/`,
        breadcrumbs: [
          { name: 'Projects', path: '/projects/' },
          { name: p.title, path: `/projects/${p.slug}/` },
        ],
      });
    });
  }
}
