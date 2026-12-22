import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ESTIMATOR } from '../../../data/estimator.config';
import { PACKAGES } from '../../../data/packages.data';
import { SHOW_PACKAGES } from '../../../data/visible-content';
import { whatsappLink } from '../../../data/site.config';
import { Icon } from '../icon/icon';

/** Non-breaking spaces keep an amount and its unit on one line on small phones. */
const inr = (n: number): string => {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)}\u00a0Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)}\u00a0L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
};

/** Interactive budget planner: space type + area + package → indicative range → WhatsApp quote. */
@Component({
  selector: 'app-estimator',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './estimator.html',
  styleUrl: './estimator.scss',
})
export class Estimator {
  protected readonly cfg = ESTIMATOR;
  protected readonly showPackages = SHOW_PACKAGES;
  protected readonly packages = PACKAGES.filter((p) => ESTIMATOR.ratePerSqFt[p.id]);

  protected readonly type = signal(ESTIMATOR.homeTypes[2].id);
  protected readonly area = signal(ESTIMATOR.homeTypes[2].area);
  protected readonly pkg = signal(this.packages[1]?.id ?? this.packages[0].id);

  protected readonly typeLabel = computed(() => ESTIMATOR.homeTypes.find((t) => t.id === this.type())?.label ?? '');
  protected readonly pkgName = computed(() => this.packages.find((p) => p.id === this.pkg())?.name ?? '');
  protected readonly range = computed(() => {
    const r = ESTIMATOR.ratePerSqFt[this.pkg()];
    return { min: inr(r.min * this.area()), max: inr(r.max * this.area()) };
  });
  protected readonly quoteLink = computed(() =>
    whatsappLink(
      `Hi SBS Projects, I used the budget planner on your website.\nSpace: ${this.typeLabel()}, about ${this.area()} sq ft\n${SHOW_PACKAGES ? 'Package' : 'Finish level'}: ${this.pkgName()}\n${ESTIMATOR.ratesAreSample ? 'Example figures shown' : 'Indicative range'}: ${this.range().min} – ${this.range().max}\nPlease share an exact quote.`,
    ),
  );

  pickType(id: string): void {
    this.type.set(id);
    const t = ESTIMATOR.homeTypes.find((x) => x.id === id);
    if (t) this.area.set(t.area);
  }

  setArea(e: Event): void {
    this.area.set(Number((e.target as HTMLInputElement).value));
  }
}
