import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { ESTIMATOR } from '../../data/estimator.config';
import { MEDIA } from '../../data/media.config';
import { PACKAGES, PACKAGES_ARE_SAMPLE, PACKAGE_COMPARISON } from '../../data/packages.data';
import { whatsappLink } from '../../data/site.config';
import { SHOW_PACKAGES, VISIBLE_FAQS } from '../../data/visible-content';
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
  protected readonly faqs = VISIBLE_FAQS;
  protected readonly showPackages = SHOW_PACKAGES;
  protected readonly ratesAreSample = ESTIMATOR.ratesAreSample;
  protected readonly estimatorOn = ESTIMATOR.enabled;
  protected readonly whatsapp = whatsappLink('Hi SBS Projects, please share your interior package details.');

  constructor() {
    inject(SeoService).set({
      title: SHOW_PACKAGES
        ? 'Interior Design Packages & Cost in Ahmedabad | SBS PROJECTS'
        : 'Interior Design Quotes in Ahmedabad | SBS PROJECTS',
      description: SHOW_PACKAGES
        ? 'Compare SBS PROJECTS interior packages for Ahmedabad homes, see what each includes, and estimate a budget for your 2BHK or 3BHK with our planner.'
        : 'Ask SBS PROJECTS for an itemised interior quotation for your home or office in Ahmedabad, prepared after a site visit and measurement.',
      path: '/packages/',
      breadcrumbs: [{ name: 'Packages', path: '/packages/' }],
      schema: [
        {
          '@type': 'FAQPage',
          mainEntity: VISIBLE_FAQS.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
    });
  }
}
