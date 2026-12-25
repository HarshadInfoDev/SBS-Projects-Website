import { Directive, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';

/**
 * Opens an image plate once, from top to bottom, as it scrolls into view. Use it on images only, never on text.
 * Runs in the browser only: prerendered HTML, plates already on screen and reduced motion show the image at once.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;
      if (typeof IntersectionObserver === 'undefined') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (node.getBoundingClientRect().top < window.innerHeight * 0.95) return; // already visible

      node.classList.add('reveal-pending');
      this.observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) return;
          node.classList.add('revealed');
          node.classList.remove('reveal-pending');
          this.observer?.disconnect();
        },
        { rootMargin: '0px 0px -6% 0px' },
      );
      this.observer.observe(node);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
