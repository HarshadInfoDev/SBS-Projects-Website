import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ImageRef } from '../../../data/models';

/**
 * A photo that fills its positioned parent.
 * - With `image.src`: an optimised, responsive, lazy-loaded image.
 * - Without `src`, or if the photo fails to load: a clearly labelled placeholder in brand tones.
 */
@Component({
  selector: 'app-picture',
  imports: [NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (showImage()) {
      <img
        #img
        [ngSrc]="image().src!"
        [alt]="image().alt"
        fill
        [priority]="priority()"
        [sizes]="sizes()"
        [style.background]="image().tone ?? '#d5c9b6'"
        (error)="failed.set(true)"
      />
    } @else {
      <div
        class="placeholder"
        [class.placeholder--dark]="dark()"
        [class.placeholder--corner]="labelCorner()"
        [style.background]="image().tone ?? '#d5c9b6'"
        role="img"
        [attr.aria-label]="image().alt + ' (photo coming soon)'"
      >
        <span>{{ image().placeholder }}</span>
      </div>
    }
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
    }
    img {
      object-fit: cover;
    }
    .placeholder {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      color: #4a4238;
      font-size: 12px;
      letter-spacing: 2px;
      text-transform: uppercase;
      text-align: center;
    }
    .placeholder--dark {
      color: #e9e1d3;
    }
    .placeholder--corner {
      align-items: flex-start;
      justify-content: flex-end;
      padding: 28px var(--gutter);
    }
  `,
})
export class Picture {
  readonly image = input.required<ImageRef>();
  readonly priority = input(false);
  readonly sizes = input('100vw');
  /** Light label text, for dark tones / banners. */
  readonly dark = input(false);
  /** Put the placeholder label in the top-right corner (banners with text over them). */
  readonly labelCorner = input(false);

  protected readonly failed = signal(false);
  protected readonly showImage = computed(() => !!this.image().src && !this.failed());
  private readonly img = viewChild<ElementRef<HTMLImageElement>>('img');

  constructor() {
    // A photo that failed before the page became interactive (prerendered HTML) still falls back.
    afterNextRender(() => {
      const el = this.img()?.nativeElement;
      if (el && el.complete && el.naturalWidth === 0) this.failed.set(true);
    });
  }
}
