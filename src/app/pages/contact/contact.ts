import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SeoService } from '../../core/seo.service';
import { conceptBySlug } from '../../data/concepts.data';
import { ESTIMATOR } from '../../data/estimator.config';
import { MEDIA } from '../../data/media.config';
import { SITE, SOCIAL_LINKS, whatsappLink } from '../../data/site.config';
import { VISIBLE_HOURS } from '../../data/visible-content';
import { EnquiryForm } from '../../shared/components/enquiry-form/enquiry-form';
import { Estimator } from '../../shared/components/estimator/estimator';
import { Icon } from '../../shared/components/icon/icon';
import { MapEmbed } from '../../shared/components/map-embed/map-embed';
import { PageHero } from '../../shared/components/page-hero/page-hero';

@Component({
  selector: 'app-contact',
  imports: [PageHero, EnquiryForm, Estimator, MapEmbed, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class ContactPage {
  /** ?type=Furniture pre-selects the project type (from Services "Enquire" buttons). */
  readonly type = input<string>();
  /** ?concept=<slug> mentions a design concept in the requirement (from its "Enquire" button). */
  readonly concept = input<string>();

  protected readonly site = SITE;
  protected readonly hours = VISIBLE_HOURS;
  protected readonly media = MEDIA;
  protected readonly whatsapp = whatsappLink();
  protected readonly presetMessage = computed(() => {
    const concept = conceptBySlug(this.concept() ?? '');
    return concept ? `I saw your design concept "${concept.title}" and would like to discuss something similar.` : null;
  });
  protected readonly plannerOn = ESTIMATOR.enabled;
  protected readonly ratesAreSample = ESTIMATOR.ratesAreSample;
  protected readonly socials = SOCIAL_LINKS;

  constructor() {
    inject(SeoService).set({
      title: 'Contact SBS PROJECTS | Interior Designer, Chandlodiya & Gota',
      description:
        'Call +91 97251 16224 or WhatsApp SBS PROJECTS. Office in Chandlodiya and furniture factory in Gota, Ahmedabad. Send your interior enquiry today.',
      path: '/contact/',
      pageType: 'ContactPage',
      breadcrumbs: [{ name: 'Contact', path: '/contact/' }],
    });
  }
}
