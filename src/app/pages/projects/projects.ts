import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { MEDIA } from '../../data/media.config';
import { PROJECT_FILTERS } from '../../data/projects.data';
import { whatsappLink } from '../../data/site.config';
import { PROJECTS_ARE_SAMPLE, VISIBLE_PROJECTS } from '../../data/visible-content';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { FilterBar } from '../../shared/components/filter-bar/filter-bar';
import { Lightbox } from '../../shared/components/lightbox/lightbox';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { ProjectCard } from '../../shared/components/project-card/project-card';

@Component({
  selector: 'app-projects',
  imports: [RouterLink, PageHero, FilterBar, ProjectCard, Lightbox, CtaBand],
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
  protected readonly active = linkedSignal(() => {
    const c = this.category();
    return c && this.filters.some((f) => f.id === c) ? c : 'all';
  });
  protected readonly visible = computed(() =>
    VISIBLE_PROJECTS.filter((p) => this.active() === 'all' || p.category === this.active()),
  );
  protected readonly lightboxItems = computed(() =>
    this.visible().map((p) => ({ title: `${p.name} — ${p.type}`, image: p.image })),
  );
  protected readonly lightboxIndex = signal<number | null>(null);
  protected readonly total = VISIBLE_PROJECTS.length;
  protected readonly areSample = PROJECTS_ARE_SAMPLE;

  constructor() {
    inject(SeoService).set({
      title: 'Interior Design Projects in Ahmedabad | SBS PROJECTS',
      description:
        this.total > 0 && !this.areSample
          ? 'Browse residential, commercial, modular kitchen and bedroom interior projects by SBS PROJECTS in Ahmedabad, filtered by category.'
          : 'Projects by SBS PROJECTS, an interior, furniture and turnkey company in Ahmedabad, will appear here soon. See our services or contact us for a quote.',
      path: '/projects/',
      breadcrumbs: [{ name: 'Projects', path: '/projects/' }],
    });
  }
}
