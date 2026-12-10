import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE, whatsappLink } from '../../../data/site.config';
import { Icon } from '../icon/icon';

/**
 * Always-available contact shortcuts:
 * - desktop/tablet: floating WhatsApp button
 * - mobile: a slim bottom bar with Call · WhatsApp · Enquire
 * - a thin gold reading-progress line at the top of the page
 */
@Component({
  selector: 'app-quick-actions',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:scroll)': 'onScroll()' },
  template: `
    <div class="progress" aria-hidden="true" [style.transform]="'scaleX(' + progress() + ')'"></div>

    <a class="wa-float" [href]="whatsapp" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">
      <app-icon name="whatsapp" [size]="22" [stroke]="1.7" />
      <span>WhatsApp</span>
    </a>

    <nav class="mobile-bar" aria-label="Quick contact">
      <a [href]="'tel:' + phone.tel"><app-icon name="phone" [size]="18" />Call</a>
      <a [href]="whatsapp" target="_blank" rel="noopener" class="mobile-bar__wa">
        <app-icon name="whatsapp" [size]="18" [stroke]="1.7" />WhatsApp
      </a>
      <a routerLink="/contact"><app-icon name="mail" [size]="18" />Enquire</a>
    </nav>
  `,
  styleUrl: './quick-actions.scss',
})
export class QuickActions {
  protected readonly phone = SITE.phones[0];
  protected readonly whatsapp = whatsappLink();
  protected readonly progress = signal(0);

  onScroll(): void {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.progress.set(max > 0 ? Math.min(1, window.scrollY / max) : 0);
  }
}
