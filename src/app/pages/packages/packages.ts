import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { ESTIMATOR } from '../../data/estimator.config';
import { MEDIA } from '../../data/media.config';
import { PACKAGES, PACKAGES_ARE_SAMPLE, PACKAGE_COMPARISON, PACKAGE_FAQS } from '../../data/packages.data';
import { whatsappLink } from '../../data/site.config';
import { Accordion } from '../../shared/components/accordion/accordion';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { Estimator } from '../../shared/components/estimator/estimator';
import { PackageCard } from '../../shared/components/package-card/package-card';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-packages',
  imports: [RouterLink, PageHero, PackageCard, Accordion, CtaBand, Estimator, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './packages.html',
  styleUrl: './packages.scss',
})
export class PackagesPage {
  protected readonly media = MEDIA;
  protected readonly packages = PACKAGES;
  protected readonly isSample = PACKAGES_ARE_SAMPLE;
  protected readonly rows = PACKAGE_COMPARISON;
  protected readonly faqs = PACKAGE_FAQS;
  protected readonly estimatorOn = ESTIMATOR.enabled;
  protected readonly whatsapp = whatsappLink('Hi SBS Projects, please share your interior package details.');

  constructor() {
    inject(SeoService).set({
      title: 'Interior Design Packages',
      description:
        'Compare SBS PROJECTS interior packages — Essential, Signature and Turnkey Luxe — with inclusions, a budget planner and answers to common questions.',
      path: '/packages',
    });
  }
}
