import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { Icon } from '../icon/icon';

/** Share a page on WhatsApp, Facebook or LinkedIn, or copy its link. No tracking scripts are loaded. */
@Component({
  selector: 'app-share-links',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="share" role="group" aria-label="Share this page">
      <span class="share__label">Share this guide</span>
      <a [href]="links().whatsapp" target="_blank" rel="noopener" aria-label="Share on WhatsApp">
        <app-icon name="whatsapp" [size]="18" />
      </a>
      <a [href]="links().facebook" target="_blank" rel="noopener" aria-label="Share on Facebook">
        <app-icon name="facebook" [size]="18" />
      </a>
      <a [href]="links().linkedin" target="_blank" rel="noopener" aria-label="Share on LinkedIn">
        <span class="share__in" aria-hidden="true">in</span>
      </a>
      <button type="button" (click)="copy()" [attr.aria-label]="copied() ? 'Link copied' : 'Copy link'">
        <span aria-hidden="true">{{ copied() ? 'Copied' : 'Copy link' }}</span>
      </button>
    </div>
  `,
  styles: `
    .share {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }
    .share__label {
      font-weight: 600;
      margin-right: 8px;
    }
    a,
    button {
      min-width: 44px;
      height: 44px;
      padding: 0 12px;
      border: 1px solid var(--c-sand);
      background: transparent;
      color: var(--c-charcoal);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      transition:
        background 0.3s,
        color 0.3s;
      &:hover {
        border-color: var(--c-charcoal);
      }
    }
    .share__in {
      font-family: var(--f-body);
      font-size: 17px;
      font-weight: 600;
    }
  `,
})
export class ShareLinks {
  readonly url = input.required<string>();
  readonly title = input.required<string>();
  protected readonly copied = signal(false);

  protected readonly links = computed(() => {
    const u = encodeURIComponent(this.url());
    const t = encodeURIComponent(this.title());
    return {
      whatsapp: `https://wa.me/?text=${t}%20${u}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    };
  });

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.url());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      window.prompt('Copy this link:', this.url());
    }
  }
}
