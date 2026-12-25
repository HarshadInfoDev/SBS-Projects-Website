import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import { isStockPhoto } from '../../../core/image-loader';
import { ImageRef } from '../../../data/models';
import { Icon } from '../icon/icon';
import { Picture } from '../picture/picture';

export interface LightboxItem {
  title: string;
  image: ImageRef;
}

/** Full-screen photo viewer with keyboard (← → Esc), swipe and focus handling. */
@Component({
  selector: 'app-lightbox',
  imports: [Picture, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKey($event)' },
  templateUrl: './lightbox.html',
  styleUrl: './lightbox.scss',
})
export class Lightbox {
  /** Says what a picture is when it is not a photo of our own work. */
  protected kind(image: ImageRef): string {
    return image.render ? '3D visualisation' : isStockPhoto(image.src) ? 'illustrative photo' : '';
  }

  readonly items = input.required<LightboxItem[]>();
  /** Index of the open photo, or null when closed. */
  readonly index = model<number | null>(null);

  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  private lastFocus: HTMLElement | null = null;
  private touchX = 0;

  protected readonly current = computed(() => {
    const i = this.index();
    return i === null ? null : (this.items()[i] ?? null);
  });

  constructor() {
    effect(() => {
      const open = this.index() !== null;
      const body = this.doc.body;
      if (open) {
        this.lastFocus ??= this.doc.activeElement as HTMLElement | null;
        body.style.overflow = 'hidden';
        queueMicrotask(() => this.closeBtn()?.nativeElement.focus());
      } else {
        body.style.overflow = '';
        this.lastFocus?.focus?.();
        this.lastFocus = null;
      }
    });
  }

  close(): void {
    this.index.set(null);
  }

  step(delta: number): void {
    const i = this.index();
    const n = this.items().length;
    if (i === null || n === 0) return;
    this.index.set((i + delta + n) % n);
  }

  onKey(e: KeyboardEvent): void {
    if (this.index() === null) return;
    if (e.key === 'Escape') this.close();
    else if (e.key === 'ArrowRight') this.step(1);
    else if (e.key === 'ArrowLeft') this.step(-1);
    else if (e.key === 'Tab') this.keepFocusInside(e);
  }

  /** Tab and Shift+Tab cycle through the viewer's buttons instead of reaching the page behind it. */
  private keepFocusInside(e: KeyboardEvent): void {
    const buttons = [...this.host.nativeElement.querySelectorAll('button')];
    if (!buttons.length) return;
    const at = buttons.indexOf(this.doc.activeElement as HTMLButtonElement);
    const next = e.shiftKey ? (at <= 0 ? buttons.length - 1 : at - 1) : (at + 1) % buttons.length;
    e.preventDefault();
    buttons[next].focus();
  }

  onTouchStart(e: TouchEvent): void {
    this.touchX = e.changedTouches[0].clientX;
  }

  onTouchEnd(e: TouchEvent): void {
    const dx = e.changedTouches[0].clientX - this.touchX;
    if (Math.abs(dx) > 50) this.step(dx < 0 ? 1 : -1);
  }
}
