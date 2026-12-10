import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { PROJECT_CATEGORY_LABEL } from '../../../data/projects.data';
import { Project } from '../../../data/models';
import { Picture } from '../picture/picture';

/**
 * Portfolio card.
 * - 'card': photo above details (Projects page)
 * - 'overlay': details over the photo (homepage featured strip)
 * Clicking opens the photo viewer via the `open` output.
 */
@Component({
  selector: 'app-project-card',
  imports: [Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="pc lift" [class.pc--overlay]="variant() === 'overlay'" (click)="open.emit()"
      [attr.aria-label]="'View ' + project().type + ' project photo'">
      <div class="pc__media zoom">
        <app-picture [image]="project().image" [sizes]="sizes()" [dark]="variant() === 'overlay'" />
      </div>
      <div class="pc__body">
        <span class="pc__cat">{{ category() }}@if (variant() === 'overlay') { · {{ project().location }} }</span>
        <span class="pc__title">{{ project().name }} — {{ project().type }}</span>
        @if (variant() === 'card') {
          <span class="pc__meta">{{ project().location }} · {{ project().year }} · {{ project().area }}</span>
        }
      </div>
    </button>
  `,
  styleUrl: './project-card.scss',
})
export class ProjectCard {
  readonly project = input.required<Project>();
  readonly variant = input<'card' | 'overlay'>('card');
  readonly sizes = input('(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw');
  readonly open = output<void>();
  protected readonly category = computed(() => PROJECT_CATEGORY_LABEL[this.project().category]);
}
