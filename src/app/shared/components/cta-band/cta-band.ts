import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Closing call-to-action strip. Buttons are projected so each page can choose its own actions. */
@Component({
  selector: 'app-cta-band',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section [class]="tone() === 'dark' ? 'band-dark' : 'band-beige'">
      <div class="container cta">
        <h2 class="h2 cta__title">{{ title() }}</h2>
        <div class="btn-row"><ng-content /></div>
      </div>
    </section>
  `,
  styles: `
    .cta {
      max-width: 1180px;
      padding-block: clamp(70px, 8vw, 110px);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 28px;
    }
    .cta__title {
      font-size: clamp(34px, 3.6vw, 52px);
      line-height: 1.1;
      max-width: 580px;
    }
  `,
})
export class CtaBand {
  readonly title = input.required<string>();
  readonly tone = input<'beige' | 'dark'>('beige');
}
