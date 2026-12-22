import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { ImageRef } from '../../../data/models';
import { Picture } from '../picture/picture';

/** Drag (or use arrow keys) to compare two photos — e.g. design stage vs finished space. */
@Component({
  selector: 'app-before-after',
  imports: [Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ba" [style.--pos]="pos() + '%'">
      <app-picture [image]="before()" stockLabelAt="bottom-left" sizes="(max-width: 1100px) 100vw, 1240px" />
      <div class="ba__after">
        <app-picture [image]="after()" stockLabelAt="bottom-right" sizes="(max-width: 1100px) 100vw, 1240px" />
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
      aspect-ratio: 16 / 9;
      min-height: 320px;
      overflow: hidden;
      user-select: none;
      background: var(--c-sand);
    }
    .ba__after {
      position: absolute;
      inset: 0;
      clip-path: inset(0 0 0 var(--pos));
    }
    .ba__tag {
      position: absolute;
      top: 20px;
      z-index: 2;
      background: rgba(30, 29, 27, 0.78);
      color: var(--c-ivory);
      font-size: 11px;
      letter-spacing: 3px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 8px 12px;
      pointer-events: none;
    }
    .ba__tag--l {
      left: 20px;
    }
    .ba__tag--r {
      right: 20px;
      background: var(--c-gold);
      color: var(--c-charcoal);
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
        width: 54px;
        height: 54px;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        background: var(--c-ivory);
        box-shadow: 0 10px 30px -8px rgba(0, 0, 0, 0.5);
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
  protected readonly pos = signal(50);
}
