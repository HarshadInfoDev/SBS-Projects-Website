import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { imageSrcset, imageUrl } from '../../../core/image-loader';
import { ImageRef } from '../../../data/models';

/**
 * A photo that fills its positioned parent.
 * - With `image.src`: an optimised, responsive, lazy-loaded image.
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
        [alt]="image().alt"
        [attr.loading]="priority() ? 'eager' : 'lazy'"
        [attr.fetchpriority]="priority() ? 'high' : null"
        decoding="async"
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
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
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
  protected readonly src = computed(() => imageUrl(this.image().src ?? '', 1600));
  protected readonly srcset = computed(() => imageSrcset(this.image().src ?? ''));
}
