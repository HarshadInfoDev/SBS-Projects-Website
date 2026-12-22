import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isStockPhoto } from '../../core/image-loader';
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
import { SERVICES } from '../../data/services.data';
import { SITE, whatsappLink } from '../../data/site.config';
import { PROJECTS_ARE_SAMPLE, SHOW_PACKAGES, SHOW_VIDEO, VISIBLE_PROJECTS } from '../../data/visible-content';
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
  protected readonly featured = VISIBLE_PROJECTS.filter((p) => p.featured).slice(0, 3);
  protected readonly featuredLightbox = this.featured.map((p) => ({ title: `${p.name} — ${p.type}`, image: p.image }));
  protected readonly projectsAreSample = PROJECTS_ARE_SAMPLE;
  protected readonly transformIsStock = isStockPhoto(MEDIA.transformAfter.src);
  protected readonly packages = PACKAGES;
  protected readonly showPackages = SHOW_PACKAGES;
  protected readonly packagesAreSample = PACKAGES_ARE_SAMPLE;
  protected readonly highlights = ABOUT_HIGHLIGHTS;
  protected readonly residential = RESIDENTIAL_SPACES;
  protected readonly commercial = COMMERCIAL_SPACES;
  protected readonly kitchenItems = KITCHEN_FURNITURE;
  protected readonly why = WHY_CHOOSE;
  protected readonly steps = PROCESS_STEPS;
  protected readonly estimatorOn = ESTIMATOR.enabled;
  protected readonly ratesAreSample = ESTIMATOR.ratesAreSample;
  protected readonly showVideo = SHOW_VIDEO;
  protected readonly whatsapp = whatsappLink();
  protected readonly lightboxIndex = signal<number | null>(null);

  constructor() {
    inject(SeoService).set({
      title: 'Interior Designer in Ahmedabad | SBS PROJECTS',
      description:
        'Interior design, modular furniture and turnkey projects in Ahmedabad by SBS PROJECTS, with our own factory in Gota. Call 97251 16224 to book a site visit.',
      path: '/',
    });
  }
}
