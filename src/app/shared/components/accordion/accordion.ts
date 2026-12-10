import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { Faq } from '../../../data/models';

/** FAQ accordion — one answer open at a time, fully keyboard accessible. */
@Component({
  selector: 'app-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="acc">
      @for (item of items(); track item.question; let i = $index) {
        <div class="acc__item">
          <h3 class="acc__h">
            <button
              type="button"
              class="acc__btn"
              [id]="'faq-btn-' + i"
              [attr.aria-expanded]="open() === i"
              [attr.aria-controls]="'faq-panel-' + i"
              (click)="toggle(i)"
            >
              <span>{{ item.question }}</span>
              <span class="acc__sign" [class.is-open]="open() === i" aria-hidden="true"></span>
            </button>
          </h3>
          <div
            class="acc__panel"
            [class.is-open]="open() === i"
            [id]="'faq-panel-' + i"
            role="region"
            [attr.aria-labelledby]="'faq-btn-' + i"
            [attr.inert]="open() === i ? null : ''"
          >
            <div><p>{{ item.answer }}</p></div>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .acc {
      border-top: 1px solid var(--c-sand);
    }
    .acc__item {
      border-bottom: 1px solid var(--c-sand);
    }
    .acc__btn {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      background: transparent;
      border: 0;
      padding: 24px 0;
      font-family: var(--f-display);
      font-size: 24px;
      font-weight: 600;
      color: var(--c-charcoal);
      text-align: left;
      cursor: pointer;
    }
    .acc__sign {
      position: relative;
      flex: none;
      width: 16px;
      height: 16px;
      &::before,
      &::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        height: 1.5px;
        background: var(--c-gold-deep);
        transition: transform 0.35s var(--ease);
      }
      &::after {
        transform: rotate(90deg);
      }
      &.is-open::after {
        transform: rotate(0);
      }
    }
    .acc__panel {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows 0.45s var(--ease);
      > div {
        overflow: hidden;
      }
      &.is-open {
        grid-template-rows: 1fr;
      }
      p {
        padding: 0 0 24px;
        font-size: 15px;
        line-height: 1.8;
        color: var(--c-text);
        max-width: 720px;
      }
    }
  `,
})
export class Accordion {
  readonly items = input.required<Faq[]>();
  protected readonly open = signal<number | null>(0);

  toggle(i: number): void {
    this.open.update((cur) => (cur === i ? null : i));
  }
}
