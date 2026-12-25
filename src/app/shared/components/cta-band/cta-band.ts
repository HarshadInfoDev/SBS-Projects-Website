import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Closing call to action. Buttons are projected so each page can choose its own actions. */
@Component({
  selector: 'app-cta-band',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section [class]="tone() === 'dark' ? 'band-dark cta--dark' : 'band-beige'">
      <div class="container cta">
        <h2 class="h2 cta__title">{{ title() }}</h2>
        <div class="btn-row"><ng-content /></div>
      </div>
    </section>
  `,
  styles: `
    .cta--dark {
      border-bottom: 1px solid var(--c-gold);
    }
    .cta {
      padding-block: clamp(72px, 8.5vw, 136px);
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: clamp(28px, 3vw, 44px);
    }
    .cta__title {
      max-width: 15em;
    }
  `,
})
export class CtaBand {
  readonly title = input.required<string>();
  readonly tone = input<'beige' | 'dark'>('beige');
}
