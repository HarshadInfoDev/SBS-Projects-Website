import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HERO_SLIDES } from '../../../data/content.data';
import { VIDEOS } from '../../../data/media.config';
import { VISIBLE_PROJECTS } from '../../../data/visible-content';
import { Picture } from '../picture/picture';

/** Homepage hero: cross-fading photo slides with slow Ken Burns motion, autoplay and manual controls. */
@Component({
  selector: 'app-hero-slider',
  imports: [Picture, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(mouseenter)': 'paused.set(true)',
    '(mouseleave)': 'paused.set(false)',
    '(focusin)': 'paused.set(true)',
    '(focusout)': 'paused.set(false)',
  },
  templateUrl: './hero-slider.html',
  styleUrl: './hero-slider.scss',
})
export class HeroSlider {
  protected readonly slides = HERO_SLIDES;
  protected readonly hasProjects = VISIBLE_PROJECTS.length > 0;
  protected readonly video = VIDEOS.heroBackground;
  protected readonly active = signal(0);
  protected readonly paused = signal(false);
  /** Slides 2+ load their photos only after the page is ready, so the first photo loads fastest. */
  protected readonly restReady = signal(false);
  protected readonly slide = computed(() => this.slides[this.active()]);
  protected readonly counter = computed(
    () => `${String(this.active() + 1).padStart(2, '0')} / ${String(this.slides.length).padStart(2, '0')}`,
  );
  private stopped = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const ready = () => setTimeout(() => this.restReady.set(true), 1200);
      if (document.readyState === 'complete') ready();
      else window.addEventListener('load', ready, { once: true });
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const id = window.setInterval(() => {
        if (!this.paused() && !this.stopped && !document.hidden) this.next();
      }, 6500);
      destroyRef.onDestroy(() => clearInterval(id));
    });
  }

  go(i: number): void {
    this.stopped = true; // the visitor took control
    this.active.set(i);
  }

  private next(): void {
    this.active.update((i) => (i + 1) % this.slides.length);
  }
}
