import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** SBS PROJECTS lockup: framed monogram + wordmark. */
@Component({
  selector: 'app-logo',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a routerLink="/" class="logo" [class.logo--dark]="dark()" aria-label="SBS Projects — home">
      <span class="mark" aria-hidden="true">SBS<span class="mark__inner"></span></span>
      <span class="word" aria-hidden="true">
        <span class="word__main">SBS</span>
        <span class="word__sub">PROJECTS</span>
      </span>
    </a>
  `,
  styles: `
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: var(--c-charcoal);
    }
    .mark {
      position: relative;
      width: 46px;
      height: 46px;
      border: 1px solid var(--c-gold-line);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--f-display);
      font-size: 19px;
      font-weight: 600;
      letter-spacing: 1px;
    }
    .mark__inner {
      position: absolute;
      inset: 4px;
      border: 1px solid var(--c-sand-soft);
    }
    .word {
      display: flex;
      flex-direction: column;
      line-height: 1.05;
    }
    .word__main {
      font-family: var(--f-display);
      font-size: 23px;
      font-weight: 600;
      letter-spacing: 4px;
    }
    .word__sub {
      font-size: 10px;
      letter-spacing: 5.5px;
      color: var(--c-gold-deep);
      font-weight: 700;
    }
    .logo--dark {
      color: var(--c-ivory);
      .mark {
        border-color: var(--c-gold);
      }
      .mark__inner {
        border-color: var(--c-charcoal-2);
      }
      .word__sub {
        color: var(--c-gold);
      }
    }
  `,
})
export class Logo {
  readonly dark = input(false);
}
