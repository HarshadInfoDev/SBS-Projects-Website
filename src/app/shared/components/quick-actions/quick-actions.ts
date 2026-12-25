import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE, whatsappLink } from '../../../data/site.config';
import { Icon } from '../icon/icon';

/**
 * Always-available contact shortcuts:
 * - desktop/tablet: a small square WhatsApp button in the corner
 * - mobile: a slim bottom bar with Call, WhatsApp and Enquire
 */
@Component({
  selector: 'app-quick-actions',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="wa-float" [href]="whatsapp" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">
      <app-icon name="whatsapp" [size]="24" [stroke]="1.6" />
    </a>

    <nav class="mobile-bar" aria-label="Quick contact">
      <a [href]="'tel:' + phone.tel">Call</a>
      <a [href]="whatsapp" target="_blank" rel="noopener">WhatsApp</a>
      <a routerLink="/contact">Enquire</a>
    </nav>
  `,
  styleUrl: './quick-actions.scss',
})
export class QuickActions {
  protected readonly phone = SITE.phones[0];
  protected readonly whatsapp = whatsappLink();
}
