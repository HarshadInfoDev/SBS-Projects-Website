import { MEDIA } from './media.config';
import { Service } from './models';

/** Services — titles and items are SBS PROJECTS' own wording. */
export const SERVICES: Service[] = [
  {
    id: 'interior-design',
    number: '01',
    title: 'Interior Design',
    subtitle: 'Residential & commercial interiors',
    items: ['Space planning', 'False ceiling', 'Wall design', 'Lighting'],
    description:
      'Thoughtful interiors for homes, offices and retail spaces — planned for daily use and finished with a modern, timeless look.',
    image: MEDIA.svcInterior,
  },
  {
    id: 'furniture',
    number: '02',
    title: 'Furniture',
    subtitle: 'Modular & custom furniture',
    items: ['Wardrobes', 'Storage', 'TV units', 'Kitchen & bespoke work'],
    description:
      'Furniture produced at our Gota factory and fitted on site — modular systems and one-off bespoke pieces made to measure.',
    image: MEDIA.svcFurniture,
  },
  {
    id: 'turnkey-projects',
    number: '03',
    title: 'Turnkey Projects',
    subtitle: 'Complete interior execution',
    items: ['Material coordination', 'Civil', 'Electrical', 'Carpentry'],
    description:
      'We take full responsibility for the project, coordinating every trade and material so you deal with one team only.',
    image: MEDIA.svcTurnkey,
  },
  {
    id: 'project-execution',
    number: '04',
    title: 'Project Execution',
    subtitle: 'Site coordination & finishing',
    items: ['Detailing', 'Installation', 'Final handover'],
    description:
      'Careful site supervision through the last mile — the details that decide how a finished space feels.',
    image: MEDIA.svcExecution,
  },
];
