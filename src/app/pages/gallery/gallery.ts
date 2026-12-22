import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { isStockPhoto } from '../../core/image-loader';
import { SeoService } from '../../core/seo.service';
import { GALLERY, GALLERY_FILTERS } from '../../data/gallery.data';
import { MEDIA } from '../../data/media.config';
import { FilterBar } from '../../shared/components/filter-bar/filter-bar';
import { Icon } from '../../shared/components/icon/icon';
import { Lightbox } from '../../shared/components/lightbox/lightbox';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { Picture } from '../../shared/components/picture/picture';

@Component({
  selector: 'app-gallery',
  imports: [PageHero, FilterBar, Picture, Lightbox, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss',
})
export class GalleryPage {
  protected readonly media = MEDIA;
  protected readonly filters = GALLERY_FILTERS;
  protected readonly isStock = GALLERY.some((g) => isStockPhoto(g.image.src));
  protected readonly active = signal<string>('all');
  protected readonly visible = computed(() =>
    GALLERY.filter((g) => this.active() === 'all' || g.category === this.active()),
  );
  protected readonly lightboxIndex = signal<number | null>(null);

  constructor() {
    inject(SeoService).set({
      title: 'Home Interior Design Ideas Gallery | SBS PROJECTS',
      description:
        'Living room, bedroom, modular kitchen and office interior ideas for inspiration from SBS PROJECTS, Ahmedabad. Tap any photo to view it full screen.',
      path: '/gallery/',
      breadcrumbs: [{ name: 'Gallery', path: '/gallery/' }],
    });
  }
}
