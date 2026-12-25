import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { imageSrcset, imageUrl, isStockPhoto } from '../../../core/image-loader';
import { ImageRef } from '../../../data/models';

/**
 * A photo that fills its positioned parent.
 * - With `image.src`: an optimised, responsive, lazy-loaded image.
 * - A stock photo carries an "Illustrative photo" label and our own renders "3D visualisation"; your photos carry none.
 * - Without `src`, or if the photo fails to load: a clearly labelled placeholder in brand tones.
 */
@Component({
  selector: 'app-picture',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (showImage()) {
      <img
        [src]="src()"
        [attr.srcset]="srcset()"
        [sizes]="sizes()"
        [alt]="alt()"
        [attr.loading]="priority() ? 'eager' : 'lazy'"
        [attr.fetchpriority]="priority() ? 'high' : null"
        decoding="async"
        [style.background]="image().tone ?? '#ddd2c1'"
        (error)="failed.set(true)"
      />
      @if (caption(); as c) {
        <span class="note" [attr.data-at]="labelCorner() ? 'top-right' : stockLabelAt()" aria-hidden="true">{{ c }}</span>
      }
    } @else {
      <div
        class="placeholder"
        [class.placeholder--dark]="dark()"
        [class.placeholder--corner]="labelCorner()"
        [style.background]="image().tone ?? '#ddd2c1'"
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
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .note {
      position: absolute;
      z-index: 1;
      padding: 4px 10px;
      background: var(--c-ivory);
      color: var(--c-muted);
      font-family: var(--f-body);
      font-size: 14px;
      font-weight: 400;
      line-height: 1.4;
      pointer-events: none;
    }
    .note[data-at^='top'] {
      top: 0;
    }
    .note[data-at^='bottom'] {
      bottom: 0;
    }
    .note[data-at$='left'] {
      left: 0;
    }
    .note[data-at$='right'] {
      right: 0;
    }
    .placeholder {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      color: #4a4238;
      font-size: 16px;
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

  /** Corner for the stock-photo label, away from other text on the photo. */
  readonly stockLabelAt = input<'top-left' | 'bottom-left' | 'bottom-right'>('bottom-right');
  /** Turn the label off only where the text beside the image already says what it is. */
  readonly label = input(true);

  /** Starts again when the image changes, so one failed photo never hides the next. */
  protected readonly failed = linkedSignal({ source: this.image, computation: () => false });
  protected readonly showImage = computed(() => !!this.image().src && !this.failed());
  protected readonly stock = computed(() => isStockPhoto(this.image().src));
  protected readonly caption = computed(() => {
    if (!this.label()) return null;
    return this.stock() ? 'Illustrative photo' : this.image().render ? '3D visualisation' : null;
  });
  protected readonly alt = computed(() => {
    const { alt, render } = this.image();
    return this.stock() ? `Illustrative photo: ${alt}` : render ? `3D visualisation: ${alt}` : alt;
  });
  protected readonly src = computed(() => imageUrl(this.image().src ?? '', 1600));
  protected readonly srcset = computed(() => imageSrcset(this.image()));
}
