import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService, absoluteUrl } from '../../core/seo.service';
import { CONCEPTS } from '../../data/concepts.data';
import { MEDIA } from '../../data/media.config';
import { PROJECT_FILTERS } from '../../data/projects.data';
import { fromConcept, fromProject } from '../../data/showcase';
import { whatsappLink } from '../../data/site.config';
import { PROJECTS_ARE_SAMPLE, VISIBLE_PROJECTS } from '../../data/visible-content';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { FilterBar } from '../../shared/components/filter-bar/filter-bar';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { ProjectCard } from '../../shared/components/project-card/project-card';

/** Completed projects first (once projects.data.ts has real ones), then our 3D design concepts. */
@Component({
  selector: 'app-projects',
  imports: [RouterLink, PageHero, FilterBar, ProjectCard, CtaBand],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class ProjectsPage {
  /** Optional ?category=residential from links elsewhere on the site. */
  readonly category = input<string>();

  protected readonly media = MEDIA;
  protected readonly filters = PROJECT_FILTERS;
  protected readonly whatsapp = whatsappLink();
  protected readonly projects = VISIBLE_PROJECTS.map(fromProject);
  protected readonly concepts = CONCEPTS.map(fromConcept);
  protected readonly areSample = PROJECTS_ARE_SAMPLE;
  protected readonly active = linkedSignal(() => {
    const c = this.category();
    return c && this.filters.some((f) => f.id === c) ? c : 'all';
  });
  protected readonly visible = computed(() =>
    VISIBLE_PROJECTS.filter((p) => this.active() === 'all' || p.category === this.active()).map(fromProject),
  );

  constructor() {
    const real = this.projects.length > 0 && !this.areSample;
    inject(SeoService).set({
      title: real ? 'Interior Design Projects in Ahmedabad | SBS PROJECTS' : 'Interior Design Concepts in 3D | SBS PROJECTS Ahmedabad',
      description: real
        ? 'Residential, commercial, modular kitchen and bedroom interior projects by SBS PROJECTS in Ahmedabad, with the design concepts behind them.'
        : 'Living room, kitchen, bedroom and study design concepts by SBS PROJECTS, Ahmedabad, shown in 3D with the planning and materials behind each room.',
      path: '/projects/',
      pageType: 'CollectionPage',
      breadcrumbs: [{ name: 'Projects', path: '/projects/' }],
      schema: [
        {
          '@type': 'ItemList',
          name: 'Interior design concepts',
          itemListElement: CONCEPTS.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: absoluteUrl(`/projects/${c.slug}/`),
            name: c.title,
          })),
        },
      ],
    });
  }
}
