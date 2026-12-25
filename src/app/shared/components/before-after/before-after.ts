import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { ImageRef } from '../../../data/models';
import { Picture } from '../picture/picture';

/** Drag (or use arrow keys) to compare two images, such as a drawing and the finished room. */
@Component({
  selector: 'app-before-after',
  imports: [Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ba" [style.--pos]="pos() + '%'">
      <app-picture [image]="before()" stockLabelAt="bottom-left" [label]="labels()" sizes="100vw" />
      <div class="ba__after">
        <app-picture [image]="after()" stockLabelAt="bottom-right" [label]="labels()" sizes="100vw" />
      </div>
      <span class="ba__tag ba__tag--l">{{ beforeLabel() }}</span>
      <span class="ba__tag ba__tag--r">{{ afterLabel() }}</span>
      <div class="ba__handle" aria-hidden="true"><span></span></div>
      <input
        class="ba__range"
        type="range"
        min="0"
        max="100"
        [value]="pos()"
        (input)="pos.set(+$any($event.target).value)"
        [attr.aria-label]="'Compare ' + beforeLabel() + ' and ' + afterLabel()"
      />
    </div>
  `,
  styles: `
    .ba {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 10;
      overflow: hidden;
      user-select: none;
      touch-action: pan-y;
      background: var(--c-sand);
    }
    .ba__after {
      position: absolute;
      inset: 0;
      clip-path: inset(0 0 0 var(--pos));
    }
    .ba__tag {
      position: absolute;
      top: 0;
      z-index: 2;
      background: var(--c-ivory);
      color: var(--c-charcoal);
      font-size: 16px;
      font-weight: 600;
      line-height: 1.4;
      padding: 8px 16px;
      pointer-events: none;
    }
    .ba__tag--l {
      left: 0;
    }
    .ba__tag--r {
      right: 0;
    }
    .ba__handle {
      position: absolute;
      top: 0;
      bottom: 0;
      left: var(--pos);
      width: 2px;
      background: var(--c-ivory);
      transform: translateX(-1px);
      pointer-events: none;
      z-index: 2;
      span {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 56px;
        height: 44px;
        transform: translate(-50%, -50%);
        background: var(--c-ivory);
        &::before,
        &::after {
          content: '';
          position: absolute;
          top: 50%;
          width: 8px;
          height: 8px;
          border: solid var(--c-charcoal);
          border-width: 0 0 1.5px 1.5px;
        }
        &::before {
          left: 15px;
          transform: translateY(-50%) rotate(45deg);
        }
        &::after {
          right: 15px;
          transform: translateY(-50%) rotate(-135deg);
        }
      }
    }
    .ba__range {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      opacity: 0;
      cursor: ew-resize;
      z-index: 3;
    }
    .ba__range:focus-visible + .ba__handle,
    .ba:has(.ba__range:focus-visible) .ba__handle span {
      outline: 2px solid var(--c-gold);
      outline-offset: 3px;
    }
  `,
})
export class BeforeAfter {
  readonly before = input.required<ImageRef>();
  readonly after = input.required<ImageRef>();
  readonly beforeLabel = input('Before');
  readonly afterLabel = input('After');
  /** The "3D visualisation" note on each image; turn off where the page text already says so. */
  readonly labels = input(true);
  protected readonly pos = signal(50);
}
