import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { PROCESS_STEPS } from '../../data/content.data';
import { MEDIA } from '../../data/media.config';
import { SERVICES } from '../../data/services.data';
import { SITE, whatsappLink } from '../../data/site.config';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { Picture } from '../../shared/components/picture/picture';
import { RevealDirective } from '../../shared/directives/reveal.directive';

const SERVICE_TO_TYPE: Record<string, string> = {
  'interior-design': 'Residential interior',
  furniture: 'Furniture',
  'turnkey-projects': 'Turnkey project',
  'project-execution': 'Project execution',
};

@Component({
  selector: 'app-services',
  imports: [RouterLink, PageHero, Picture, CtaBand, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class ServicesPage {
  protected readonly site = SITE;
  protected readonly media = MEDIA;
  protected readonly services = SERVICES.map((s) => ({
    ...s,
    type: SERVICE_TO_TYPE[s.id] ?? 'Residential interior',
    whatsapp: whatsappLink(`Hi SBS Projects, I'm interested in ${s.title}.`),
  }));
  protected readonly steps = PROCESS_STEPS;

  constructor() {
    inject(SeoService).set({
      title: 'Services — Interior Design, Furniture & Turnkey Projects',
      description:
        'Interior design, modular and custom furniture, turnkey projects and site execution in Ahmedabad: space planning, false ceilings, wall design, lighting, wardrobes, kitchens, civil, electrical and carpentry.',
      path: '/services',
    });
  }
}
