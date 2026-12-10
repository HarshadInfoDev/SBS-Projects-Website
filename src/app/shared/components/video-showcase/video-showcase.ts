import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { VIDEOS, youtubeId } from '../../../data/media.config';
import { Picture } from '../picture/picture';

/**
 * Cinematic video block. Shows a cover photo with a play button; the YouTube player
 * only loads when the visitor presses play (keeps the page fast and privacy-friendly).
 */
@Component({
  selector: 'app-video-showcase',
  imports: [Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="vs">
      @if (playing() && embedUrl(); as url) {
        <iframe
          [src]="url"
          [title]="video.title"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      } @else {
        <app-picture [image]="video.poster" sizes="(max-width: 1100px) 100vw, 1240px" [dark]="true" />
        <div class="vs__shade" aria-hidden="true"></div>
        <div class="vs__content">
          @if (id) {
            <button type="button" class="vs__play" (click)="playing.set(true)" [attr.aria-label]="'Play video: ' + video.title">
              <span aria-hidden="true"></span>
            </button>
          } @else {
            <span class="vs__soon">Video coming soon</span>
          }
          <p class="vs__title">{{ video.title }}</p>
          <p class="vs__caption">{{ video.caption }}</p>
        </div>
      }
    </div>
  `,
  styles: `
    .vs {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 8;
      min-height: 360px;
      overflow: hidden;
      background: var(--c-charcoal);
      color: var(--c-ivory);
    }
    iframe {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      border: 0;
    }
    .vs__shade {
      position: absolute;
      inset: 0;
      background: rgba(20, 19, 17, 0.5);
    }
    .vs__content {
      position: relative;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
      text-align: center;
      padding: 24px;
    }
    .vs__play {
      position: relative;
      width: 92px;
      height: 92px;
      border-radius: 50%;
      border: 1px solid var(--c-ivory);
      background: rgba(247, 243, 236, 0.12);
      backdrop-filter: blur(4px);
      cursor: pointer;
      margin-bottom: 10px;
      transition: transform 0.4s var(--ease), background 0.4s;
      &::before {
        content: '';
        position: absolute;
        inset: -10px;
        border-radius: 50%;
        border: 1px solid rgba(201, 169, 110, 0.6);
        animation: pulse 2.4s ease-out infinite;
      }
      span {
        position: absolute;
        left: 52%;
        top: 50%;
        transform: translate(-50%, -50%);
        border-style: solid;
        border-width: 12px 0 12px 20px;
        border-color: transparent transparent transparent var(--c-ivory);
      }
      &:hover {
        transform: scale(1.06);
        background: var(--c-gold);
      }
    }
    @keyframes pulse {
      from {
        transform: scale(0.9);
        opacity: 1;
      }
      to {
        transform: scale(1.35);
        opacity: 0;
      }
    }
    .vs__soon {
      font-size: 11px;
      letter-spacing: 3px;
      font-weight: 700;
      text-transform: uppercase;
      border: 1px solid var(--c-gold);
      color: var(--c-gold);
      padding: 8px 14px;
    }
    .vs__title {
      font-family: var(--f-display);
      font-size: clamp(30px, 3.4vw, 48px);
      line-height: 1.1;
    }
    .vs__caption {
      font-size: 15px;
      color: #ede6da;
      max-width: 520px;
    }
  `,
})
export class VideoShowcase {
  protected readonly video = VIDEOS.showreel;
  protected readonly id = this.video.youtube ? youtubeId(this.video.youtube) : '';
  protected readonly playing = signal(false);
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly embedUrl = computed(() =>
    this.id
      ? this.sanitizer.bypassSecurityTrustResourceUrl(
          `https://www.youtube-nocookie.com/embed/${encodeURIComponent(this.id)}?autoplay=1&rel=0&modestbranding=1`,
        )
      : null,
  );
}
