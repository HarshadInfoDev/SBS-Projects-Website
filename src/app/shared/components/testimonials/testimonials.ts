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
          <h2 class="h2 h2--md" id="testimonials-title">What clients say</h2>
          @for (t of [current()]; track index()) {
            <figure class="t__fig">
              <blockquote class="t__quote">“{{ t.quote }}”</blockquote>
              <figcaption class="t__who">
                <span class="t__name">{{ t.name }}</span>
                <span class="t__meta">{{ t.isSample ? 'Sample, ' : '' }}{{ t.meta }}</span>
              </figcaption>
            </figure>
          }
          <div class="t__nav">
            <button type="button" aria-label="Previous testimonial" (click)="step(-1)">
              <app-icon name="arrow-left" [size]="20" />
            </button>
            <span aria-live="polite">{{ index() + 1 }} of {{ items.length }}</span>
            <button type="button" aria-label="Next testimonial" (click)="step(1)">
              <app-icon name="arrow-right" [size]="20" />
            </button>
          </div>
          @if (hasSamples) {
            <p class="t__note">Sample testimonials. Replace with real client reviews before launch.</p>
          }
        </div>
      </section>
    }
  `,
  styles: `
    .t {
      padding-block: var(--section-y-sm);
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 36px;
    }
    .t__fig {
      display: flex;
      flex-direction: column;
      gap: 28px;
    }
    .t__quote {
      margin: 0;
      max-width: 30em;
      font-family: var(--f-display);
      font-weight: 300;
      font-size: clamp(26px, 3vw, 44px);
      line-height: 1.22;
      letter-spacing: -0.01em;
      min-height: 3.6em;
    }
    .t__who {
      display: flex;
      flex-direction: column;
    }
    .t__name {
      font-weight: 600;
    }
    .t__meta,
    .t__note {
      font-size: 16px;
      color: var(--c-on-dark-muted);
    }
    .t__nav {
      display: flex;
      align-items: center;
      gap: 18px;
      color: var(--c-on-dark-muted);
      button {
        width: 48px;
        height: 48px;
        border: 1px solid var(--c-charcoal-2);
        background: transparent;
        color: var(--c-ivory);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: border-color 0.25s;
        &:hover {
          border-color: var(--c-gold);
        }
      }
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
