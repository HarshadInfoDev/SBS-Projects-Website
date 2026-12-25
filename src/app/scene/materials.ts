/** Surface finishes of the 3D home. Generated from MATERIALS in tools/scene/home.py. */
export interface Finish {
  color: string;
  map: string | null;
  rough: number;
  metal: number;
  bump: number;
}

export const MATERIALS: Record<string, Finish> = {
  teak: { color: '#ffffff', map: 'teak', rough: 0.46, metal: 0, bump: 0.5 },
  teakDark: { color: '#a98a74', map: 'teak', rough: 0.5, metal: 0, bump: 0.5 },
  limestone: { color: '#ffffff', map: 'limestone', rough: 0.26, metal: 0, bump: 0.35 },
  paving: { color: '#d9cfbf', map: 'limestone', rough: 0.8, metal: 0, bump: 0.6 },
  marble: { color: '#ffffff', map: 'marble', rough: 0.14, metal: 0, bump: 0 },
  kota: { color: '#ffffff', map: 'kota', rough: 0.3, metal: 0, bump: 0 },
  plaster: { color: '#efe8dc', map: 'plaster', rough: 0.92, metal: 0, bump: 0.35 },
  ceiling: { color: '#f4efe7', map: null, rough: 0.95, metal: 0, bump: 0 },
  plasterGreen: { color: '#7d877c', map: 'plaster', rough: 0.86, metal: 0, bump: 0.6 },
  lacquer: { color: '#e7ddcd', map: null, rough: 0.42, metal: 0, bump: 0 },
  boucle: { color: '#e6dccb', map: 'boucle', rough: 0.98, metal: 0, bump: 1.0 },
  linen: { color: '#f1ebe1', map: 'linen', rough: 0.95, metal: 0, bump: 0.6 },
  linenRust: { color: '#83503b', map: 'linen', rough: 0.95, metal: 0, bump: 0.8 },
  linenGreen: { color: '#6d776a', map: 'linen', rough: 0.95, metal: 0, bump: 0.8 },
  linenSand: { color: '#c6b498', map: 'linen', rough: 0.95, metal: 0, bump: 0.8 },
  rug: { color: '#ffffff', map: 'rug', rough: 1.0, metal: 0, bump: 1.0 },
  leather: { color: '#7c4a33', map: 'leather', rough: 0.48, metal: 0, bump: 0.6 },
  leatherDark: { color: '#4a3226', map: 'leather', rough: 0.5, metal: 0, bump: 0.6 },
  brass: { color: '#d0a765', map: null, rough: 0.27, metal: 1, bump: 0 },
  bronze: { color: '#2c2723', map: null, rough: 0.42, metal: 0.6, bump: 0 },
  steel: { color: '#9b9a96', map: null, rough: 0.3, metal: 1, bump: 0 },
  blackGlass: { color: '#0f0f0f', map: null, rough: 0.08, metal: 0, bump: 0 },
  ceramic: { color: '#d9cdba', map: null, rough: 0.6, metal: 0, bump: 0 },
  ceramicDark: { color: '#35312d', map: null, rough: 0.55, metal: 0, bump: 0 },
  terracotta: { color: '#a9694a', map: null, rough: 0.85, metal: 0, bump: 0 },
  soil: { color: '#3a2d23', map: null, rough: 1.0, metal: 0, bump: 0 },
  leaf: { color: '#5b6b42', map: null, rough: 0.6, metal: 0, bump: 0 },
  leafDark: { color: '#3f5236', map: null, rough: 0.55, metal: 0, bump: 0 },
  bark: { color: '#6b5747', map: null, rough: 0.95, metal: 0, bump: 0 },
  paper: { color: '#f4efe5', map: null, rough: 0.95, metal: 0, bump: 0 },
  bookA: { color: '#c9b89c', map: null, rough: 0.9, metal: 0, bump: 0 },
  bookB: { color: '#7a3f2a', map: null, rough: 0.9, metal: 0, bump: 0 },
  bookC: { color: '#56645a', map: null, rough: 0.9, metal: 0, bump: 0 },
  bookD: { color: '#2e2b28', map: null, rough: 0.9, metal: 0, bump: 0 },
  sheer: { color: '#f6f1e8', map: 'linen', rough: 0.95, metal: 0, bump: 0 },
  glass: { color: '#e9efec', map: null, rough: 0.03, metal: 0, bump: 0 },
  glow: { color: '#ffdba6', map: null, rough: 1.0, metal: 0, bump: 0 },
  cove: { color: '#ffe6c4', map: null, rough: 1.0, metal: 0, bump: 0 },
};
