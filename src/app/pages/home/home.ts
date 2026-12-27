import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { CONCEPTS } from '../../data/concepts.data';
import {
  COMMERCIAL_SPACES,
  KITCHEN_FURNITURE,
  PROCESS_STEPS,
  RESIDENTIAL_SPACES,
  WHY_CHOOSE,
} from '../../data/content.data';
import { MEDIA, RENDERS } from '../../data/media.config';
import { SERVICES } from '../../data/services.data';
import { fromConcept, fromProject } from '../../data/showcase';
import { SITE, whatsappLink } from '../../data/site.config';
import { SHOW_VIDEO, VISIBLE_PROJECTS } from '../../data/visible-content';
import { BeforeAfter } from '../../shared/components/before-after/before-after';
import { EnquiryForm } from '../../shared/components/enquiry-form/enquiry-form';
import { Picture } from '../../shared/components/picture/picture';
import { ProjectCard } from '../../shared/components/project-card/project-card';
import { Testimonials } from '../../shared/components/testimonials/testimonials';
import { VideoShowcase } from '../../shared/components/video-showcase/video-showcase';
import { Walkthrough } from '../../shared/components/walkthrough/walkthrough';
import { RevealDirective } from '../../shared/directives/reveal.directive';

/** "Living room, bedrooms, kids' rooms": a list that reads as one line of text. */
const asLine = (items: string[]): string => items.map((s, i) => (i ? s.charAt(0).toLowerCase() + s.slice(1) : s)).join(', ');

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    Walkthrough,
    Picture,
    ProjectCard,
    Testimonials,
    EnquiryForm,
    BeforeAfter,
    VideoShowcase,
    RevealDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomePage {
  protected readonly site = SITE;
  protected readonly media = MEDIA;
  protected readonly renders = RENDERS;
  protected readonly services = SERVICES;
  /** Service whose picture is showing beside the list. */
  protected readonly service = signal(0);
  protected readonly hasProjects = VISIBLE_PROJECTS.length > 0;
  protected readonly work = this.hasProjects
    ? [...VISIBLE_PROJECTS].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, 4).map(fromProject)
    : CONCEPTS.map(fromConcept);
  protected readonly residential = asLine(RESIDENTIAL_SPACES);
  protected readonly commercial = asLine(COMMERCIAL_SPACES);
  protected readonly kitchenItems = KITCHEN_FURNITURE;
  protected readonly why = WHY_CHOOSE;
  protected readonly steps = PROCESS_STEPS;
  protected readonly showVideo = SHOW_VIDEO;
  protected readonly whatsapp = whatsappLink();

  constructor() {
    inject(SeoService).set({
      title: 'SBS Projects | Interior Designer in Ahmedabad',
      description:
        'SBS Projects plans and builds home and office interiors in Ahmedabad: interior design, furniture from our own Gota factory and turnkey work. Call 97251 16224.',
      path: '/',
    });
  }
}
