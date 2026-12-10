import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../../data/services.data';
import { NAV, SITE, mapLink, whatsappLink } from '../../../data/site.config';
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
  protected readonly services = SERVICES;
  protected readonly whatsapp = whatsappLink();
  protected readonly officeMap = mapLink(SITE.office.mapQuery);
  protected readonly factoryMap = mapLink(SITE.factory.mapQuery);
  protected readonly year = new Date().getFullYear();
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
}
