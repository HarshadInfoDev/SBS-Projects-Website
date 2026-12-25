import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { NAV, SITE } from '../../../data/site.config';
import { Icon } from '../icon/icon';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Logo, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: {
    '(document:keydown)': 'onKey($event)',
    '(window:scroll)': 'onScroll()',
    '(window:resize)': 'onResize()',
  },
})
export class Header {
  protected readonly nav = NAV;
  protected readonly phone = SITE.phones[0];
  protected readonly open = signal(false);
  /** The bar is clear over the top of a page and turns solid once content scrolls under it. */
  protected readonly scrolled = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = inject(DOCUMENT);

  constructor() {
    const sub = inject(Router)
      .events.pipe(filter((e) => e instanceof NavigationStart))
      .subscribe(() => this.close());
    const done = inject(Router)
      .events.pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => typeof window !== 'undefined' && setTimeout(() => this.onScroll()));
    inject(DestroyRef).onDestroy(() => {
      sub.unsubscribe();
      done.unsubscribe();
      this.doc.body.style.overflow = '';
    });
    afterNextRender(() => this.onScroll());
  }

  toggle(): void {
    if (this.open()) {
      this.close(true);
      return;
    }
    this.open.set(true);
    this.doc.body.style.overflow = 'hidden';
  }

  close(returnFocus = false): void {
    if (!this.open()) return;
    this.open.set(false);
    this.doc.body.style.overflow = '';
    if (returnFocus) this.host.nativeElement.querySelector<HTMLElement>('.header__toggle')?.focus();
  }

  onScroll(): void {
    // Over the homepage's opening frame the bar stays clear a little longer.
    const opening = this.doc.querySelector('[data-header-clear]') ? window.innerHeight * 0.55 : 40;
    this.scrolled.set(window.scrollY > opening);
  }

  /** The menu exists only below the tablet width; widening the window must not leave the page locked. */
  onResize(): void {
    if (this.open() && window.innerWidth > 1060) this.close();
  }

  onKey(e: KeyboardEvent): void {
    if (!this.open()) return;
    if (e.key === 'Escape') this.close(true);
    else if (e.key === 'Tab') this.keepFocusInside(e);
  }

  /** Tab cycles through the logo, the close button and the menu links while the menu covers the page. */
  private keepFocusInside(e: KeyboardEvent): void {
    const items = [...this.host.nativeElement.querySelectorAll<HTMLElement>('a[href], button')].filter(
      (el) => el.offsetParent !== null || el.closest('#mobile-menu'),
    );
    const first = items[0];
    const last = items[items.length - 1];
    const active = this.doc.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }
}
