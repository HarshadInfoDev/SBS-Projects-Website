/**
 * The camera's route through the home, as one continuous walk.
 * Positions are in metres on the plan (x = east, y = north, z = up), the same numbers used in tools/scene.
 */
export interface Key {
  /** Position along the walk, 0 (first frame) to 1 (roof off). */
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
  /** Horizontal field of view at 16:10, in degrees. */
  fov: number;
  /** Exposure: eyes adjust between bright and lamp-lit rooms. */
  ev: number;
  /** Where to look instead on a tall phone screen. */
  tall?: { pos?: [number, number, number]; look?: [number, number, number]; vfov?: number };
}

export interface Chapter {
  id: 'intro' | 'living' | 'kitchen' | 'bedroom' | 'study' | 'plan';
  /** The text is fully visible between these points of the walk. */
  from: number;
  to: number;
}

export const CHAPTERS: Chapter[] = [
  { id: 'intro', from: 0, to: 0.05 },
  { id: 'living', from: 0.15, to: 0.235 },
  { id: 'kitchen', from: 0.355, to: 0.445 },
  { id: 'bedroom', from: 0.56, to: 0.635 },
  { id: 'study', from: 0.74, to: 0.81 },
  { id: 'plan', from: 0.945, to: 1 },
];

export const KEYS: Key[] = [
  { t: 0, pos: [0.35, 1.9, 1.4], look: [5.4, 4.9, 1.3], fov: 76, ev: 1, tall: { pos: [0.4, 1.0, 1.4], look: [3.7, 5.0, 1.3], vfov: 74 } },
  { t: 0.055, pos: [0.75, 2.1, 1.4], look: [5.6, 4.6, 1.28], fov: 75, ev: 1, tall: { pos: [0.7, 1.3, 1.4], look: [4.0, 5.0, 1.28], vfov: 74 } },
  { t: 0.15, pos: [2.3, 3.75, 1.5], look: [5.3, 0.4, 0.95], fov: 66, ev: 0.95, tall: { look: [5.2, 0.5, 0.95] } },
  { t: 0.235, pos: [3.0, 3.6, 1.46], look: [6.0, 0.5, 1.0], fov: 66, ev: 0.95 },
  { t: 0.3, pos: [5.4, 2.7, 1.45], look: [10.5, 2.55, 1.15], fov: 70, ev: 0.98 },
  { t: 0.355, pos: [7.4, 1.35, 1.46], look: [12.0, 3.35, 1.12], fov: 74, ev: 1, tall: { look: [11.0, 3.2, 1.0] } },
  { t: 0.445, pos: [7.75, 2.4, 1.5], look: [12.0, 3.9, 1.1], fov: 72, ev: 1, tall: { look: [11.3, 3.6, 1.0] } },
  { t: 0.495, pos: [8.05, 4.3, 1.48], look: [8.6, 8.5, 1.25], fov: 70, ev: 1.04 },
  { t: 0.525, pos: [8.2, 5.7, 1.46], look: [9.9, 10.0, 1.1], fov: 72, ev: 1.08 },
  { t: 0.56, pos: [7.6, 6.75, 1.42], look: [11.0, 10.4, 0.92], fov: 74, ev: 1.1, tall: { look: [10.0, 10.4, 0.8] } },
  { t: 0.635, pos: [8.3, 7.3, 1.42], look: [11.4, 10.2, 0.9], fov: 72, ev: 1.1, tall: { look: [10.4, 10.3, 0.75] } },
  // step into the room while turning, so the doorway to the study comes into view instead of a bare wall
  { t: 0.668, pos: [9.7, 7.45, 1.44], look: [8.4, 10.9, 1.0], fov: 74, ev: 1.14 },
  { t: 0.695, pos: [9.1, 7.05, 1.46], look: [4.0, 7.2, 1.2], fov: 72, ev: 1.35 },
  { t: 0.74, pos: [6.45, 6.55, 1.47], look: [1.9, 10.0, 1.08], fov: 72, ev: 1.7, tall: { look: [2.7, 10.2, 1.0] } },
  { t: 0.81, pos: [5.9, 6.75, 1.5], look: [1.6, 9.6, 1.1], fov: 72, ev: 1.7, tall: { look: [2.4, 10.0, 1.0] } },
  { t: 0.875, pos: [6.7, 4.2, 9], look: [5.6, 7.4, 0], fov: 62, ev: 1.35 },
  { t: 0.945, pos: [8.6, -17.8, 36.5], look: [6.9, 4.1, 0], fov: 38, ev: 1.12 },
  { t: 1, pos: [7.4, -18.3, 37], look: [6.9, 4.1, 0], fov: 38, ev: 1.12 },
];

export interface Hotspot {
  id: string;
  chapter: Chapter['id'];
  at: [number, number, number];
}
