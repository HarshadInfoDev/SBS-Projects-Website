import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FilterOption } from '../../../data/models';

/** Toggle-button row used by the Projects and Gallery filters. */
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
      gap: 10px;
    }
    .filters__btn {
      min-height: 44px;
      padding: 12px 20px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      background: transparent;
      color: var(--c-charcoal);
      border: 1px solid #cfc2ad;
      transition:
        background 0.3s,
        color 0.3s,
        border-color 0.3s;
      &:hover {
        border-color: var(--c-charcoal);
      }
      &.is-active {
        background: var(--c-charcoal);
        color: var(--c-ivory);
        border-color: var(--c-charcoal);
      }
    }
  `,
})
export class FilterBar {
  readonly options = input.required<FilterOption<string>[]>();
  readonly label = input('Filter');
  readonly value = model.required<string>();
}
