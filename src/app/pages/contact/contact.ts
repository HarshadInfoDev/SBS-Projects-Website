import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SeoService } from '../../core/seo.service';
import { MEDIA } from '../../data/media.config';
import { SITE, whatsappLink } from '../../data/site.config';
import { EnquiryForm } from '../../shared/components/enquiry-form/enquiry-form';
import { Icon } from '../../shared/components/icon/icon';
import { MapEmbed } from '../../shared/components/map-embed/map-embed';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-contact',
  imports: [PageHero, EnquiryForm, MapEmbed, Icon, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class ContactPage {
  /** ?type=Furniture pre-selects the project type (from Services "Enquire" buttons). */
  readonly type = input<string>();
  /** ?package=Signature pre-fills the requirement (from Packages "Enquire" buttons). */
  readonly package = input<string>();

  protected readonly site = SITE;
  protected readonly media = MEDIA;
  protected readonly whatsapp = whatsappLink();
  protected readonly presetMessage = computed(() =>
    this.package() ? `I'm interested in the ${this.package()} package.` : null,
  );
  protected readonly socials = (
    [
      ['instagram', 'Instagram', SITE.social.instagram],
      ['facebook', 'Facebook', SITE.social.facebook],
      ['youtube', 'YouTube', SITE.social.youtube],
      ['pinterest', 'Pinterest', SITE.social.pinterest],
    ] as const
  )
    .filter(([, , url]) => !!url)
    .map(([icon, label, url]) => ({ icon, label, url }));

  constructor() {
    inject(SeoService).set({
      title: 'Contact SBS PROJECTS | Interior Designer, Chandlodiya & Gota',
      description:
        'Call +91 97251 16224 or WhatsApp SBS PROJECTS. Office in Chandlodiya and furniture factory in Gota, Ahmedabad. Send your interior enquiry today.',
      path: '/contact/',
      breadcrumbs: [{ name: 'Contact', path: '/contact/' }],
    });
  }
}
