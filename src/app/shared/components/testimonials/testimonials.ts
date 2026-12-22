import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { VISIBLE_TESTIMONIALS } from '../../../data/visible-content';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-testimonials',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items.length) {
      <section class="band-dark" aria-labelledby="testimonials-title" aria-roledescription="carousel">
        <div class="container t">
          <span class="eyebrow" id="testimonials-title">Client stories</span>
          <svg class="t__mark" aria-hidden="true" width="44" height="34" viewBox="0 0 44 34" fill="currentColor">
            <path d="M0 34V20C0 9 6 2 17 0l2 4c-6 2-9 6-9 12h8v18zm25 0V20c0-11 6-18 17-20l2 4c-6 2-9 6-9 12h8v18z" />
          </svg>
          @for (t of [current()]; track index()) {
            <figure class="t__fig">
              <blockquote class="t__quote">“{{ t.quote }}”</blockquote>
              <figcaption class="t__who">
                <span class="t__name">{{ t.name }}</span>
                <span class="t__meta">{{ t.isSample ? 'Sample · ' : '' }}{{ t.meta }}</span>
              </figcaption>
            </figure>
          }
          <div class="t__nav">
            <button type="button" aria-label="Previous testimonial" (click)="step(-1)">
              <app-icon name="arrow-left" [size]="20" />
            </button>
            <span aria-live="polite">{{ index() + 1 }} / {{ items.length }}</span>
            <button type="button" aria-label="Next testimonial" (click)="step(1)">
              <app-icon name="arrow-right" [size]="20" />
            </button>
          </div>
          @if (hasSamples) {
            <p class="t__note">Sample testimonials — replace with real client reviews before launch.</p>
          }
        </div>
      </section>
    }
  `,
  styles: `
    .t {
      max-width: 1000px;
      padding-block: clamp(80px, 9vw, 120px);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 28px;
    }
    .t__mark {
      color: var(--c-gold);
    }
    .t__fig {
      display: flex;
      flex-direction: column;
      gap: 28px;
      animation: rise 0.8s var(--ease) both;
    }
    .t__quote {
      margin: 0;
      font-family: var(--f-display);
      font-style: italic;
      font-size: clamp(24px, 2.8vw, 36px);
      line-height: 1.4;
      min-height: 3.6em;
    }
    .t__who {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .t__name {
      font-weight: 700;
      font-size: 15px;
    }
    .t__meta {
      font-size: 13px;
      color: var(--c-on-dark-muted);
    }
    .t__nav {
      display: flex;
      align-items: center;
      gap: 18px;
      font-size: 12px;
      letter-spacing: 3px;
      color: var(--c-on-dark-muted);
      button {
        width: 48px;
        height: 48px;
        border: 1px solid #4a4640;
        background: transparent;
        color: var(--c-ivory);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: border-color 0.3s;
        &:hover {
          border-color: var(--c-gold);
        }
      }
    }
    .t__note {
      font-size: 11px;
      color: #8e877c;
      letter-spacing: 1px;
    }
  `,
})
export class Testimonials {
  protected readonly items = VISIBLE_TESTIMONIALS;
  protected readonly hasSamples = VISIBLE_TESTIMONIALS.some((t) => t.isSample);
  protected readonly index = signal(0);
  protected readonly current = computed(() => this.items[this.index()]);

  step(d: number): void {
    const n = this.items.length;
    this.index.update((i) => (i + d + n) % n);
  }
}
