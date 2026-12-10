import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import {
  ABOUT_HIGHLIGHTS,
  COMMERCIAL_SPACES,
  KITCHEN_FURNITURE,
  PROCESS_STEPS,
  RESIDENTIAL_SPACES,
  WHY_CHOOSE,
} from '../../data/content.data';
import { ESTIMATOR } from '../../data/estimator.config';
import { MEDIA } from '../../data/media.config';
import { PACKAGES, PACKAGES_ARE_SAMPLE } from '../../data/packages.data';
import { PROJECTS } from '../../data/projects.data';
import { SERVICES } from '../../data/services.data';
import { SITE, whatsappLink } from '../../data/site.config';
import { BeforeAfter } from '../../shared/components/before-after/before-after';
import { EnquiryForm } from '../../shared/components/enquiry-form/enquiry-form';
import { Estimator } from '../../shared/components/estimator/estimator';
import { HeroSlider } from '../../shared/components/hero-slider/hero-slider';
import { Icon } from '../../shared/components/icon/icon';
import { Lightbox } from '../../shared/components/lightbox/lightbox';
import { PackageCard } from '../../shared/components/package-card/package-card';
import { Picture } from '../../shared/components/picture/picture';
import { ProjectCard } from '../../shared/components/project-card/project-card';
import { Testimonials } from '../../shared/components/testimonials/testimonials';
import { VideoShowcase } from '../../shared/components/video-showcase/video-showcase';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    HeroSlider,
    Picture,
    Icon,
    ProjectCard,
    PackageCard,
    Testimonials,
    EnquiryForm,
    Lightbox,
    BeforeAfter,
    Estimator,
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
  protected readonly services = SERVICES;
  protected readonly featured = PROJECTS.filter((p) => p.featured).slice(0, 3);
  protected readonly featuredLightbox = this.featured.map((p) => ({ title: `${p.name} — ${p.type}`, image: p.image }));
  protected readonly packages = PACKAGES;
  protected readonly packagesAreSample = PACKAGES_ARE_SAMPLE;
  protected readonly highlights = ABOUT_HIGHLIGHTS;
  protected readonly residential = RESIDENTIAL_SPACES;
  protected readonly commercial = COMMERCIAL_SPACES;
  protected readonly kitchenItems = KITCHEN_FURNITURE;
  protected readonly why = WHY_CHOOSE;
  protected readonly steps = PROCESS_STEPS;
  protected readonly estimatorOn = ESTIMATOR.enabled;
  protected readonly whatsapp = whatsappLink();
  protected readonly lightboxIndex = signal<number | null>(null);

  constructor() {
    inject(SeoService).set({
      title: 'SBS PROJECTS — Interior Design, Furniture & Turnkey Projects in Ahmedabad',
      description:
        'Interior design, modular and custom furniture, and turnkey projects for homes and businesses in Ahmedabad. In-house factory, coordinated execution, concept to handover.',
      path: '/',
    });
  }
}
