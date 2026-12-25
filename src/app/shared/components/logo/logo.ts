import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** SBS PROJECTS lockup: framed monogram and wordmark. */
@Component({
  selector: 'app-logo',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a routerLink="/" class="logo" [class.logo--dark]="dark()" aria-label="SBS Projects, home">
      <span class="mark" aria-hidden="true">SBS</span>
      <span class="word" aria-hidden="true">SBS Projects</span>
    </a>
  `,
  styles: `
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      text-decoration: none;
      color: var(--c-charcoal);
    }
    .mark {
      width: 46px;
      height: 46px;
      border: 1px solid var(--c-gold-line);
      outline: 1px solid var(--c-gold-line);
      outline-offset: -5px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--f-logo);
      font-size: 18px;
      font-weight: 600;
      letter-spacing: 0.5px;
    }
    .word {
      font-family: var(--f-display);
      font-size: 23px;
      font-weight: 400;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }
    .logo--dark {
      color: var(--c-ivory);
      .mark {
        border-color: var(--c-gold);
        outline-color: var(--c-gold);
      }
    }
  `,
})
export class Logo {
  readonly dark = input(false);
}
