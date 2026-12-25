import { MEDIA, RENDERS } from './media.config';
import { FilterOption, GalleryCategory, GalleryItem } from './models';

/** Gallery images, our own 3D visualisations first. `size` 3 = tall tile, 2 = wide tile. */
export const GALLERY: GalleryItem[] = [
  { id: 'r1', title: 'Living room with a teak jaali', category: 'living', size: 2, image: RENDERS.livingRoom },
  { id: 'r2', title: 'Jaali light on limestone', category: 'details', size: 3, image: RENDERS.livingJaali },
  { id: 'r3', title: 'Marble island and Kota stone', category: 'kitchen', size: 2, image: RENDERS.kitchen },
  { id: 'r4', title: 'Fluted teak under marble', category: 'kitchen', size: 3, image: RENDERS.kitchenIsland },
  { id: 'r5', title: 'Teak panels behind the bed', category: 'bedroom', size: 2, image: RENDERS.bedroom },
  { id: 'r6', title: 'Full-height wardrobe', category: 'bedroom', size: 3, image: RENDERS.bedroomWardrobe },
  { id: 'r7', title: 'Study with teak shelving', category: 'office', size: 2, image: RENDERS.study },
  { id: 'r8', title: 'Shelving, wall to wall', category: 'details', size: 3, image: RENDERS.studyJoinery },
  { id: 'r9', title: 'Oat bouclé sofa', category: 'living', size: 3, image: RENDERS.livingSofa },
  { id: 'r10', title: 'Bedside pendant', category: 'bedroom', size: 3, image: RENDERS.bedroomBedside },
  { id: 'g1', title: 'Living room', category: 'living', size: 3, image: MEDIA.gal1 },
  { id: 'g2', title: 'Modular kitchen', category: 'kitchen', size: 2, image: MEDIA.gal2 },
  { id: 'g3', title: 'Master bedroom', category: 'bedroom', size: 3, image: MEDIA.gal3 },
  { id: 'g4', title: 'Office cabin', category: 'office', size: 2, image: MEDIA.gal4 },
  { id: 'g5', title: 'Wall panel detail', category: 'details', size: 2, image: MEDIA.gal5 },
  { id: 'g6', title: 'Foyer', category: 'living', size: 3, image: MEDIA.gal6 },
  { id: 'g7', title: 'Island kitchen', category: 'kitchen', size: 3, image: MEDIA.gal7 },
  { id: 'g8', title: "Kids' room", category: 'bedroom', size: 2, image: MEDIA.gal8 },
  { id: 'g9', title: 'Reception', category: 'office', size: 3, image: MEDIA.gal9 },
  { id: 'g10', title: 'Wardrobe detail', category: 'details', size: 2, image: MEDIA.gal10 },
  { id: 'g11', title: 'Dining area', category: 'living', size: 2, image: MEDIA.gal11 },
  { id: 'g12', title: 'Lighting detail', category: 'details', size: 3, image: MEDIA.gal12 },
];

export const GALLERY_FILTERS: FilterOption<GalleryCategory>[] = [
  { id: 'all', label: 'All' },
  { id: 'living', label: 'Living' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'office', label: 'Office' },
  { id: 'details', label: 'Details' },
];
