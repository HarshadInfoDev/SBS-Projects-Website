import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { ABOUT } from '../../data/content.data';
import { MEDIA } from '../../data/media.config';
import { SITE, whatsappLink } from '../../data/site.config';
import { SHOW_FOUNDER_STORY, SHOW_MISSION_VISION, VISIBLE_STATS } from '../../data/visible-content';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { Picture } from '../../shared/components/picture/picture';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-about',
  imports: [RouterLink, PageHero, Picture, CtaBand, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class AboutPage {
  protected readonly site = SITE;
  protected readonly about = ABOUT;
  protected readonly showStory = SHOW_FOUNDER_STORY;
  protected readonly showMissionVision = SHOW_MISSION_VISION;
  protected readonly stats = VISIBLE_STATS;
  protected readonly media = MEDIA;
  protected readonly whatsapp = whatsappLink();

  constructor() {
    inject(SeoService).set({
      title: 'About SBS PROJECTS | Interior & Furniture Company, Ahmedabad',
      description:
        'SBS PROJECTS is an Ahmedabad interior, furniture and turnkey company with its own furniture factory in Gota: practical planning and coordinated execution.',
      path: '/about/',
      pageType: 'AboutPage',
      breadcrumbs: [{ name: 'About', path: '/about/' }],
    });
  }
}
