import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ESTIMATOR } from '../../../data/estimator.config';
import { whatsappLink } from '../../../data/site.config';

/** Non-breaking spaces keep an amount and its unit on one line on small phones. */
const inr = (n: number): string => {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)}\u00a0Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1).replace('.0', '')}\u00a0L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
};

/** Interactive budget planner: space type, area and finish level give a range and a WhatsApp quote request. */
@Component({
  selector: 'app-estimator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './estimator.html',
  styleUrl: './estimator.scss',
})
export class Estimator {
  protected readonly cfg = ESTIMATOR;

  protected readonly type = signal(ESTIMATOR.homeTypes[2].id);
  protected readonly area = signal(ESTIMATOR.homeTypes[2].area);
  protected readonly levelId = signal(ESTIMATOR.levels[1].id);

  protected readonly typeLabel = computed(() => ESTIMATOR.homeTypes.find((t) => t.id === this.type())?.label ?? '');
  protected readonly level = computed(() => ESTIMATOR.levels.find((l) => l.id === this.levelId()) ?? ESTIMATOR.levels[0]);
  protected readonly fill = computed(() => ((this.area() - ESTIMATOR.area.min) / (ESTIMATOR.area.max - ESTIMATOR.area.min)) * 100 + '%');
  protected readonly range = computed(() => ({
    min: inr(this.level().min * this.area()),
    max: inr(this.level().max * this.area()),
  }));
  protected readonly quoteLink = computed(() =>
    whatsappLink(
      `Hi SBS Projects, I used the budget planner on your website.\nSpace: ${this.typeLabel()}, about ${this.area()} sq ft\nFinish level: ${this.level().label}\n${ESTIMATOR.ratesAreSample ? 'Example figures shown' : 'Indicative range'}: ${this.range().min} – ${this.range().max}\nPlease share an exact quote.`,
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
