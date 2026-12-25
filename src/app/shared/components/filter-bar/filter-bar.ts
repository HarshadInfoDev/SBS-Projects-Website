import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FilterOption } from '../../../data/models';

/** Row of toggle buttons used by the Projects and Gallery filters. */
@Component({
  selector: 'app-filter-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filters" role="group" [attr.aria-label]="label()">
      @for (o of options(); track o.id) {
        <button
          type="button"
          class="filters__btn"
          [class.is-active]="o.id === value()"
          [attr.aria-pressed]="o.id === value()"
          (click)="value.set(o.id)"
        >
          {{ o.label }}
        </button>
      }
    </div>
  `,
  styles: `
    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 28px;
    }
    .filters__btn {
      min-height: 44px;
      padding: 8px 0;
      font-size: 18px;
      font-weight: 500;
      cursor: pointer;
      background: transparent;
      color: var(--c-muted);
      border: 0;
      border-bottom: 2px solid transparent;
      transition:
        color 0.25s,
        border-color 0.25s;
      &:hover {
        color: var(--c-charcoal);
      }
      &.is-active {
        color: var(--c-charcoal);
        border-bottom-color: var(--c-gold-line);
      }
    }
  `,
})
export class FilterBar {
  readonly options = input.required<FilterOption<string>[]>();
  readonly label = input('Filter');
  readonly value = model.required<string>();
}
