import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICE_LINKS } from '../../../data/service-links';
import { NAV, SITE, SOCIAL_LINKS, mapLink } from '../../../data/site.config';
import { Icon } from '../icon/icon';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, Logo, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly site = SITE;
  protected readonly nav = NAV.filter((n) => n.path !== '/');
  protected readonly services = SERVICE_LINKS;
  protected readonly officeMap = mapLink(SITE.office.mapQuery);
  protected readonly factoryMap = mapLink(SITE.factory.mapQuery);
  protected readonly year = new Date().getFullYear();
  protected readonly socials = SOCIAL_LINKS;
}
