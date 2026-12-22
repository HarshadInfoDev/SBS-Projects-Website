import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { mapLink } from '../../../data/site.config';
import { Icon } from '../icon/icon';

/** Google Map that loads only when asked (keeps pages fast) plus a directions link. */
@Component({
  selector: 'app-map-embed',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="map">
      @if (loaded()) {
        <iframe [src]="src()" [title]="'Map: ' + title()" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
      } @else {
        <button type="button" class="map__load" (click)="loaded.set(true)">
          <app-icon name="pin" [size]="28" [stroke]="1.3" />
          <span>Show map · {{ title() }}</span>
        </button>
      }
    </div>
    <div class="map__info">
      <span>
        <strong>{{ title() }}</strong>
        <span class="map__addr">{{ address() }}</span>
      </span>
      <a [href]="directions()" target="_blank" rel="noopener" class="link-underline">Get directions</a>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .map {
      position: relative;
      aspect-ratio: 16 / 10;
      background:
        linear-gradient(var(--c-sand-soft) 1px, transparent 1px) 0 0 / 40px 40px,
        linear-gradient(90deg, var(--c-sand-soft) 1px, transparent 1px) 0 0 / 40px 40px,
        #e9e1d3;
    }
    iframe,
    .map__load {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      border: 0;
    }
    .map__load {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      background: transparent;
      cursor: pointer;
      color: var(--c-gold-deep);
      font-size: 12px;
      letter-spacing: 2px;
      font-weight: 700;
      text-transform: uppercase;
      span {
        color: var(--c-charcoal);
      }
      &:hover span {
        text-decoration: underline;
      }
    }
    .map__info {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      > span {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      strong {
        font-size: 16px;
      }
    }
    .map__addr {
      font-size: 14px;
      color: var(--c-text);
    }
  `,
})
export class MapEmbed {
  readonly title = input.required<string>();
  readonly address = input.required<string>();
  readonly query = input.required<string>();
  protected readonly loaded = signal(false);
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly src = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.google.com/maps?q=${encodeURIComponent(this.query())}&output=embed`,
    ),
  );
  protected readonly directions = computed(() => mapLink(this.query()));
}
