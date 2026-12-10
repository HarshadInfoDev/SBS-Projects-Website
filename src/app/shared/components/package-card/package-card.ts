import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InteriorPackage } from '../../../data/models';

@Component({
  selector: 'app-package-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="pk lift" [class.pk--featured]="pkg().highlighted">
      @if (pkg().badge) {
        <span class="pk__badge">{{ pkg().badge }}</span>
      }
      <h3 class="pk__name">{{ pkg().name }}</h3>
      <p class="pk__price">
        {{ pkg().price }}
        @if (pkg().priceUnit) {
          <span>{{ pkg().priceUnit }}</span>
        }
      </p>
      <p class="pk__summary">{{ pkg().summary }}</p>
      <ul class="pk__list">
        @for (f of pkg().features; track f) {
          <li>{{ f }}</li>
        }
      </ul>
      <a
        routerLink="/contact"
        [queryParams]="{ package: pkg().name }"
        class="btn"
        [class.btn--gold]="pkg().highlighted"
        [class.btn--outline]="!pkg().highlighted"
        [attr.aria-label]="'Enquire about the ' + pkg().name + ' package'"
        >Enquire</a
      >
    </article>
  `,
  styleUrl: './package-card.scss',
})
export class PackageCard {
  readonly pkg = input.required<InteriorPackage>();
}
