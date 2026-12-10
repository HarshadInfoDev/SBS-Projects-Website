import { MEDIA } from './media.config';
import { FilterOption, Project, ProjectCategory } from './models';

/**
 * Portfolio. These are SAMPLE entries — replace name, type, year and area for each
 * real project, and set its photo in media.config.ts (proj1 … proj9, or add new keys).
 * `featured: true` shows the project on the homepage (first one is the large card).
 */
export const PROJECTS: Project[] = [
  { id: 'p1', name: '[Project name]', type: '3BHK apartment', category: 'residential', location: 'Ahmedabad', year: '[Year]', area: '[Area] sq ft', featured: true,
    image: MEDIA.proj1 },
  { id: 'p2', name: '[Project name]', type: 'Corporate office', category: 'commercial', location: 'Ahmedabad', year: '[Year]', area: '[Area] sq ft', featured: true,
    image: MEDIA.proj2 },
  { id: 'p3', name: '[Project name]', type: 'L-shaped modular kitchen', category: 'kitchen', location: 'Ahmedabad', year: '[Year]', area: '[Area] sq ft', featured: true,
    image: MEDIA.proj3 },
  { id: 'p4', name: '[Project name]', type: 'Master bedroom suite', category: 'bedroom', location: 'Ahmedabad', year: '[Year]', area: '[Area] sq ft',
    image: MEDIA.proj4 },
  { id: 'p5', name: '[Project name]', type: 'Bungalow interior', category: 'residential', location: 'Ahmedabad', year: '[Year]', area: '[Area] sq ft',
    image: MEDIA.proj5 },
  { id: 'p6', name: '[Project name]', type: 'Retail showroom', category: 'commercial', location: 'Ahmedabad', year: '[Year]', area: '[Area] sq ft',
    image: MEDIA.proj6 },
  { id: 'p7', name: '[Project name]', type: 'Island kitchen', category: 'kitchen', location: 'Ahmedabad', year: '[Year]', area: '[Area] sq ft',
    image: MEDIA.proj7 },
  { id: 'p8', name: '[Project name]', type: "Kids' bedroom", category: 'bedroom', location: 'Ahmedabad', year: '[Year]', area: '[Area] sq ft',
    image: MEDIA.proj8 },
  { id: 'p9', name: '[Project name]', type: 'Living & dining', category: 'residential', location: 'Ahmedabad', year: '[Year]', area: '[Area] sq ft',
    image: MEDIA.proj9 },
];

export const PROJECT_FILTERS: FilterOption<ProjectCategory>[] = [
  { id: 'all', label: 'All' },
  { id: 'residential', label: 'Residential' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'bedroom', label: 'Bedroom' },
];

export const PROJECT_CATEGORY_LABEL: Record<ProjectCategory, string> = {
  residential: 'Residential',
  commercial: 'Commercial',
  kitchen: 'Kitchen',
  bedroom: 'Bedroom',
};
