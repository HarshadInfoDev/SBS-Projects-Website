import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShowcaseItem } from '../../../data/showcase';
import { RevealDirective } from '../../directives/reveal.directive';
import { Picture } from '../picture/picture';

/** Portfolio plate: a large image with its title underneath. Its image grows into the project's own page. */
@Component({
  selector: 'app-project-card',
  imports: [RouterLink, Picture, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="pc" [class.pc--tall]="tall()" [routerLink]="['/projects', item().slug]">
      <div class="pc__media" [style.view-transition-name]="'plate-' + item().slug" appReveal>
        <app-picture [image]="item().image" [sizes]="sizes()" [label]="label()" />
      </div>
      <div class="pc__body">
        <h3 class="pc__title">{{ item().title }}</h3>
        <p class="pc__note">{{ item().note }}</p>
      </div>
    </a>
  `,
  styleUrl: './project-card.scss',
})
export class ProjectCard {
  readonly item = input.required<ShowcaseItem>();
  readonly sizes = input('(max-width: 900px) 100vw, 60vw');
  /** Portrait crop. */
  readonly tall = input(false);
  /** The "3D visualisation" label; turn off only where the text beside it already says so. */
  readonly label = input(true);
}
