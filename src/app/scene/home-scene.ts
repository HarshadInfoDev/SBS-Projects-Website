import {
  BufferGeometry,
  Color,
  CubeCamera,
  CustomToneMapping,
  DoubleSide,
  Float32BufferAttribute,
  FrontSide,
  HalfFloatType,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Plane,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  ShaderChunk,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLCubeRenderTarget,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { MATERIALS } from './materials';
import { KEYS, Key } from './path';

type Room = 'living' | 'kitchen' | 'bedroom' | 'study' | 'ext';

/** Room volumes (plan metres) used to place reflections correctly. */
const ROOM_BOX: Record<Room, { min: Vector3; max: Vector3; eye: Vector3 }> = {
  living: box(0, 0, 7, 5.6, 3.2, 2.6),
  kitchen: box(7.2, 0, 12.6, 5.6, 8.6, 2.4),
  bedroom: box(7.2, 5.8, 12.6, 11, 10, 7.7),
  study: box(0, 5.8, 7, 11, 4.4, 8.9),
  ext: box(-1.6, -4.2, 15.4, 12.4, 6, -2),
};

/** Wall footprints, near/far, and openings [from, to, sill, head]: drawn as solid cuts once the roof lifts. */
const WALLS: ['x' | 'y', number, number, number, number, [number, number, number, number][]][] = [
  ['x', -0.2, 12.8, -0.2, 0, [[0.5, 4.2, 0, 2.6], [4.5, 6.7, 0, 0.01], [8.2, 11.6, 0, 2.6]]],
  ['x', -0.2, 12.8, 11, 11.2, []],
  ['y', 0, 11, -0.2, 0, [[6.5, 9.2, 0.45, 2.6]]],
  ['y', 0, 11, 12.6, 12.8, [[0.7, 2.1, 1.05, 2.4], [6.9, 10.1, 0, 2.6]]],
  ['y', 0, 11, 7, 7.2, [[1.1, 3.9, 0, 2.6], [6.2, 7.3, 0, 2.4]]],
  ['x', 0, 12.6, 5.6, 5.8, [[7.7, 8.8, 0, 2.4]]],
];
/** Tall joinery that the section also cuts through. */
const JOINERY: [number, number, number, number][] = [
  [9.0, 4.98, 11.95, 5.6],
  [9.2, 5.8, 12.05, 6.42],
  [0.35, 10.64, 6.65, 11],
];
const CUT_HEIGHT = 1.75;
/** The finished plan as the last camera key sees it: size in metres with its garden, and the lens. */
const PLAN = {
  width: 18.4,
  depth: 16.6,
  distance: Math.hypot(...KEYS[KEYS.length - 1].pos.map((v, i) => v - KEYS[KEYS.length - 1].look[i])),
  fov: KEYS[KEYS.length - 1].fov,
  tallVfov: (360 / Math.PI) * Math.atan(Math.tan((KEYS[KEYS.length - 1].fov * Math.PI) / 360) / 1.6),
};
const LIGHTMAP_MAX: Record<string, number> = { floor: 4, furnA: 4, furnB: 4, walls: 4, ext: 7.6 };
const VERTEX_LIGHT_MAX = 6;

/** Plan metres (x east, y north, z up) to Three.js (y up). */
function v3(x: number, y: number, z: number): Vector3 {
  return new Vector3(x, z, -y);
}
function box(x0: number, y0: number, x1: number, y1: number, ex: number, ey: number) {
  return { min: new Vector3(x0, 0, -y1), max: new Vector3(x1, 3, -y0), eye: v3(ex, ey, 1.35) };
}
const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export interface SceneOptions {
  /** Folder that holds home.glb, lightmaps and tex/. */
  assets: string;
  small: boolean;
}

export class HomeScene {
  readonly renderer: WebGLRenderer;
  readonly camera = new PerspectiveCamera(50, 1, 0.05, 90);
  private readonly scene = new Scene();
  private readonly clip = new Plane(new Vector3(0, -1, 0), 10);
  private readonly loader = new TextureLoader();
  private readonly byName = new Map<string, MeshStandardMaterial[]>();
  private readonly tints = new Map<string, { mats: MeshStandardMaterial[]; to: Color }>();
  private readonly cuts: { mesh: Mesh; min: number; max: number }[] = [];
  private readonly sky = new Color('#eceeea');
  private readonly page = new Color('#f7f3ec');
  private route = buildRoute(false);
  private width = 1;
  private height = 1;
  private target = 0;
  private current = 0;
  private readonly pointer = new Vector2();
  private readonly drift = new Vector2();
  private dirty = true;
  /** Part of the view the finished plan may use, in CSS pixels, so it never sits under its text. */
  private planArea: { x: number; y: number; w: number; h: number } | null = null;

  constructor(canvas: HTMLCanvasElement, private readonly opts: SceneOptions) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.localClippingEnabled = true;
    this.renderer.toneMapping = CustomToneMapping;
    patchToneMapping();
  }

  async load(): Promise<void> {
    const { assets, small } = this.opts;
    const suffix = small ? '-m' : '';
    const lightmap = async (name: string): Promise<Texture> => {
      const t = await this.loader.loadAsync(`${assets}lm-${name}${suffix}.webp`);
      t.flipY = false;
      t.channel = 1;
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };
    const names = Object.keys(LIGHTMAP_MAX);
    const [gltf, ...maps] = await Promise.all([
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${assets}home.glb`),
      ...names.map(lightmap),
    ]);
    const lightmaps = new Map(names.map((n, i) => [n, maps[i]]));
    const textures = await this.loadTextures();
    const made = new Map<string, Material>();

    const meshes: Mesh[] = [];
    gltf.scene.traverse((o) => {
      if ((o as Mesh).isMesh) meshes.push(o as Mesh);
    });
    for (const mesh of meshes) {
      const [mode, atlas, room] = tagOf(mesh);
      const name = (mesh.material as Material).name;
      const key = `${mode}|${atlas}|${room}|${name}`;
      let mat = made.get(key);
      if (!mat) {
        mat = this.makeMaterial(name, mode, room as Room, textures, lightmaps.get(atlas), LIGHTMAP_MAX[atlas]);
        made.set(key, mat);
      }
      mesh.material = mat;
      if (name === 'glass' || name === 'sheer') mesh.renderOrder = name === 'glass' ? 2 : 1;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
    }
    this.scene.add(gltf.scene);
    this.addCuts();
    this.captureReflections(meshes);
    this.dirty = true;
  }

  private async loadTextures(): Promise<Map<string, Texture>> {
    const wanted = new Set<string>();
    for (const m of Object.values(MATERIALS)) {
      if (!m.map) continue;
      wanted.add(m.map);
      if (m.bump && !this.opts.small) wanted.add(`${m.map}_n`);
    }
    const aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const entries = await Promise.all(
      [...wanted].map(async (n) => {
        const t = await this.loader.loadAsync(`${this.opts.assets}tex/${n}.webp`);
        t.wrapS = t.wrapT = RepeatWrapping;
        t.flipY = false;
        // uv0 is stored divided by 24 so it can be compressed (see bake.py)
        t.repeat.set(24, 24);
        t.anisotropy = aniso;
        if (!n.endsWith('_n')) t.colorSpace = SRGBColorSpace;
        return [n, t] as const;
      }),
    );
    return new Map(entries);
  }

  private makeMaterial(name: string, mode: string, room: Room, tex: Map<string, Texture>, lm: Texture | undefined, lmMax: number): Material {
    const d = MATERIALS[name];
    const clippingPlanes = room === 'ext' ? null : [this.clip];
    if (name === 'glow' || name === 'cove') {
      return new MeshBasicMaterial({ color: new Color(d.color).multiplyScalar(name === 'glow' ? 7 : 5), clippingPlanes });
    }
    const mat = new MeshStandardMaterial({
      color: d.color,
      roughness: d.rough,
      metalness: d.metal,
      map: d.map ? (tex.get(d.map) ?? null) : null,
      normalMap: d.map && d.bump ? (tex.get(`${d.map}_n`) ?? null) : null,
      side: name.startsWith('leaf') || name === 'sheer' || name === 'glass' ? DoubleSide : FrontSide,
      clippingPlanes,
    });
    mat.normalScale.set(d.bump, d.bump);
    if (name === 'glass') {
      mat.transparent = true;
      mat.opacity = 0.1;
      mat.depthWrite = false;
    }
    if (name === 'sheer') {
      mat.transparent = true;
      mat.opacity = 0.86;
    }
    if (mode === 'L' && lm) {
      mat.lightMap = lm;
      mat.lightMapIntensity = lmMax * Math.PI;
    } else {
      mat.vertexColors = true;
    }
    patchMaterial(mat, ROOM_BOX[room], mode === 'V');
    const list = this.byName.get(`${room}/${name}`) ?? [];
    list.push(mat);
    this.byName.set(`${room}/${name}`, list);
    return mat;
  }

  /** One small reflection probe per room, captured from the finished scene itself. */
  private captureReflections(meshes: Mesh[]): void {
    const pmrem = new PMREMGenerator(this.renderer);
    const keep = this.renderer.toneMapping;
    this.renderer.toneMapping = 0;
    this.scene.background = this.sky.clone().multiplyScalar(1.6);
    const envs = new Map<string, Texture>();
    for (const room of Object.keys(ROOM_BOX) as Room[]) {
      const rt = new WebGLCubeRenderTarget(this.opts.small ? 128 : 256, { type: HalfFloatType });
      const cam = new CubeCamera(0.05, 40, rt);
      cam.position.copy(ROOM_BOX[room].eye);
      this.scene.add(cam);
      cam.update(this.renderer, this.scene);
      this.scene.remove(cam);
      envs.set(room, pmrem.fromCubemap(rt.texture).texture);
      rt.dispose();
    }
    for (const mesh of meshes) {
      const mat = mesh.material as MeshStandardMaterial;
      if (!mat.isMeshStandardMaterial) continue;
      mat.envMap = envs.get(tagOf(mesh)[2]) ?? null;
      mat.needsUpdate = true;
    }
    pmrem.dispose();
    this.renderer.toneMapping = keep;
    this.scene.background = null;
  }

  /** Solid charcoal caps where the section plane passes through walls, as on an architect's plan. */
  private addCuts(): void {
    const quads = (list: [number, number, number, number][], colour: string, min: number, max: number) => {
      const pos: number[] = [];
      for (const [x0, y0, x1, y1] of list) {
        pos.push(x0, 0, -y0, x1, 0, -y0, x1, 0, -y1, x0, 0, -y0, x1, 0, -y1, x0, 0, -y1);
      }
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(pos, 3));
      const mesh = new Mesh(g, new MeshBasicMaterial({ color: colour, toneMapped: false }));
      mesh.visible = false;
      this.scene.add(mesh);
      this.cuts.push({ mesh, min, max });
    };
    const levels = [0, 2.4, 2.6, 2.86];
    for (let i = 0; i < levels.length - 1; i++) {
      const mid = (levels[i] + levels[i + 1]) / 2;
      const h = i === 0 ? CUT_HEIGHT : mid;
      const rects: [number, number, number, number][] = [];
      for (const [axis, a0, a1, near, far, ops] of WALLS) {
        const open = ops.filter((o) => o[2] < h && o[3] > h).sort((p, q) => p[0] - q[0]);
        let a = a0;
        for (const o of [...open, [a1, a1, 0, 0]]) {
          if (o[0] > a) rects.push(axis === 'x' ? [a, near, o[0], far] : [near, a, far, o[0]]);
          a = o[1];
        }
      }
      quads(rects, '#1e1d1b', levels[i], levels[i + 1]);
    }
    quads(JOINERY, '#6b4a33', 0, 2.6);
  }

  /** Scroll position along the walk, 0..1. */
  setProgress(p: number, immediate = false): void {
    this.target = Math.min(1, Math.max(0, p));
    if (immediate) this.current = this.target;
    this.dirty = true;
  }

  /** Pointer position, -1..1 on both axes. */
  setPointer(x: number, y: number): void {
    this.pointer.set(x, y);
  }

  setPlanArea(area: { x: number; y: number; w: number; h: number }): void {
    this.planArea = area;
    this.dirty = true;
  }

  setTint(room: Room, material: string, colour: string): void {
    this.tints.set(`${room}/${material}`, { mats: this.byName.get(`${room}/${material}`) ?? [], to: new Color(colour) });
    this.dirty = true;
  }

  resize(width: number, height: number, ratio: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(this.width, this.height, false);
    this.route = buildRoute(this.width / this.height < 0.8);
    this.dirty = true;
  }

  /** Advances the walk and draws a frame if anything moved. Returns true while still moving. */
  tick(dt: number): boolean {
    const k = 1 - Math.exp(-dt * 5.5);
    const gap = this.target - this.current;
    this.current += gap * k;
    if (Math.abs(gap) < 0.00002) this.current = this.target;
    const dx = this.pointer.x - this.drift.x;
    const dy = this.pointer.y - this.drift.y;
    this.drift.x += dx * (1 - Math.exp(-dt * 2.6));
    this.drift.y += dy * (1 - Math.exp(-dt * 2.6));
    let moving = gap !== 0 || Math.abs(dx) + Math.abs(dy) > 0.002;
    for (const [key, t] of this.tints) {
      let far = 0;
      for (const m of t.mats) {
        m.color.lerp(t.to, 1 - Math.exp(-dt * 4));
        far = Math.max(far, Math.abs(m.color.r - t.to.r) + Math.abs(m.color.g - t.to.g) + Math.abs(m.color.b - t.to.b));
      }
      if (far < 0.002) this.tints.delete(key);
      else moving = true;
    }
    if (moving || this.dirty) this.draw();
    this.dirty = false;
    return moving;
  }

  draw(): void {
    const t = this.current;
    const s = sample(this.route, t);
    const lift = smooth(0.815, 0.93, t);
    const calm = 1 - lift * 0.75;
    const yaw = s.yaw - this.drift.x * 0.032 * calm;
    const pitch = s.pitch - this.drift.y * 0.02 * calm;
    const cam = this.camera;
    const aspect = this.width / this.height;
    // sideways parallax: the eye shifts a few centimetres with the pointer
    cam.position.set(
      s.x + Math.cos(s.yaw) * this.drift.x * 0.09 * calm,
      s.z - this.drift.y * 0.04 * calm,
      -(s.y - Math.sin(s.yaw) * this.drift.x * 0.09 * calm),
    );
    if (lift > 0) {
      // step back until the whole plan fits the space its text leaves free
      const centre = v3(6.9, 4.1, 0);
      const area = this.planArea ?? { x: 0, y: 0, w: this.width, h: this.height };
      const seen = 2 * Math.tan(rad(verticalFov(PLAN.fov, this.route.tall ? PLAN.tallVfov : 0, aspect) / 2)) * PLAN.distance;
      const fit = Math.max(PLAN.width / ((seen * area.w) / this.height), PLAN.depth / ((seen * area.h) / this.height), 0.9);
      cam.position.sub(centre).multiplyScalar(1 + (fit - 1) * lift).add(centre);
    }
    cam.lookAt(
      cam.position.x + Math.sin(yaw) * Math.cos(pitch),
      cam.position.y + Math.sin(pitch),
      cam.position.z - Math.cos(yaw) * Math.cos(pitch),
    );
    cam.aspect = aspect;
    cam.fov = verticalFov(s.fov, s.vfov, aspect);
    // Keep the subject clear of the text: rooms sit above the title block on phones, and the finished plan
    // is centred in the space beside or below its text.
    const room = this.route.tall ? smooth(0.06, 0.13, t) * (1 - lift) * 0.15 * this.height : 0;
    const a = this.planArea;
    const sx = a ? (this.width / 2 - (a.x + a.w / 2)) * lift : 0;
    const sy = a ? (this.height / 2 - (a.y + a.h / 2)) * lift : 0;
    cam.setViewOffset(this.width, this.height, sx, room + sy, this.width, this.height);
    cam.near = lift > 0.5 ? 1 : 0.05;
    cam.far = lift > 0 ? 260 : 90;
    cam.updateProjectionMatrix();

    this.renderer.toneMappingExposure = s.ev * 1.46;
    const cut = lift === 0 ? 10 : 2.98 - (2.98 - CUT_HEIGHT) * smooth(0.815, 0.885, t);
    this.clip.constant = cut;
    for (const c of this.cuts) {
      c.mesh.visible = lift > 0 && cut > c.min && cut <= c.max;
      c.mesh.position.y = cut - 0.002;
    }
    this.renderer.setClearColor(this.sky.clone().lerp(this.page, smooth(0.815, 0.87, t)));
    this.renderer.render(this.scene, cam);
  }

  /** Screen position (0..1) of a point on the plan, or null when it is behind the viewer. */
  project(at: [number, number, number]): { x: number; y: number } | null {
    const p = v3(...at).project(this.camera);
    if (p.z > 1 || p.z < -1) return null;
    return { x: p.x / 2 + 0.5, y: 0.5 - p.y / 2 };
  }

  get progress(): number {
    return this.current;
  }

  dispose(): void {
    this.scene.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      m.geometry.dispose();
      const mat = m.material as MeshStandardMaterial;
      mat.map?.dispose();
      mat.normalMap?.dispose();
      mat.lightMap?.dispose();
      mat.envMap?.dispose();
      mat.dispose();
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss(); // browsers allow only a few live 3D contexts
  }
}

/** Mesh names carry "<mode>_<atlas>_<room>", set by tools/scene/bake.py. */
function tagOf(mesh: Mesh): [string, string, string] {
  for (let o: Object3D | null = mesh; o; o = o.parent) {
    const m = /^([LV])_([A-Za-z]+)_([a-z]+)/.exec(o.name);
    if (m) return [m[1], m[2], m[3]];
  }
  return ['V', 'v', 'ext'];
}

// ---------- camera route ----------
interface Pose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  fov: number;
  vfov: number;
  ev: number;
}
interface Route {
  tall: boolean;
  t: number[];
  p: number[][];
  m: number[][];
}

function buildRoute(tall: boolean): Route {
  const rows = KEYS.map((k: Key) => {
    const pos = (tall && k.tall?.pos) || k.pos;
    const look = (tall && k.tall?.look) || k.look;
    const dx = look[0] - pos[0];
    const dy = look[1] - pos[1];
    const plan = k.t > 0.85;
    return [
      ...pos,
      Math.atan2(dx, dy),
      Math.atan2(look[2] - pos[2], Math.hypot(dx, dy)),
      k.fov,
      tall ? (k.tall?.vfov ?? (plan ? 2 * deg(Math.atan(Math.tan(rad(k.fov / 2)) / 1.6)) : 80)) : 0,
      k.ev,
    ];
  });
  for (let i = 1; i < rows.length; i++) {
    while (rows[i][3] - rows[i - 1][3] > Math.PI) rows[i][3] -= 2 * Math.PI;
    while (rows[i][3] - rows[i - 1][3] < -Math.PI) rows[i][3] += 2 * Math.PI;
  }
  const t = KEYS.map((k) => k.t);
  // Monotone cubic tangents: no overshoot into walls, no wobble at the holds.
  const m = rows.map((r, i) =>
    r.map((_, c) => {
      if (i === 0 || i === rows.length - 1) return 0;
      const a = (rows[i][c] - rows[i - 1][c]) / (t[i] - t[i - 1]);
      const b = (rows[i + 1][c] - rows[i][c]) / (t[i + 1] - t[i]);
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    }),
  );
  return { tall, t, p: rows, m };
}

function sample(r: Route, t: number): Pose {
  let i = 0;
  while (i < r.t.length - 2 && t > r.t[i + 1]) i++;
  const h = r.t[i + 1] - r.t[i];
  const u = Math.min(1, Math.max(0, (t - r.t[i]) / h));
  const u2 = u * u;
  const u3 = u2 * u;
  const v = r.p[i].map(
    (a, c) =>
      a * (2 * u3 - 3 * u2 + 1) + r.m[i][c] * h * (u3 - 2 * u2 + u) + r.p[i + 1][c] * (3 * u2 - 2 * u3) + r.m[i + 1][c] * h * (u3 - u2),
  );
  return { x: v[0], y: v[1], z: v[2], yaw: v[3], pitch: v[4], fov: v[5], vfov: v[6], ev: v[7] };
}

const rad = (d: number): number => (d * Math.PI) / 180;
const deg = (r: number): number => (r * 180) / Math.PI;

/** Matches how a 16:10 still is cropped by object-fit: cover, so the first frame lines up with its poster. */
function verticalFov(hfov: number, tallVfov: number, aspect: number): number {
  if (tallVfov) return tallVfov;
  const half = Math.tan(rad(hfov / 2));
  return deg(2 * Math.atan(half / Math.max(1.6, aspect)));
}

// ---------- shader patches ----------
function patchToneMapping(): void {
  // AgX with a gentle contrast lift, to match the path-traced stills.
  ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(
    'vec3 CustomToneMapping( vec3 color ) { return color; }',
    `vec3 CustomToneMapping( vec3 color ) {
      vec3 c = AgXToneMapping( color );
      vec3 g = pow( max( c, vec3( 0.0 ) ), vec3( 1.0 / 2.2 ) );
      g = mix( g, g * g * ( 3.0 - 2.0 * g ), 0.32 );
      return pow( g, vec3( 2.2 ) );
    }`,
  );
}

/**
 * Baked light, done properly:
 * - diffuse light comes only from the bake (lightmap or per-vertex), never from the reflection probe;
 * - fabric and stone relief still catches light, via a cheap directional term on the normal map;
 * - reflections are corrected for the room's box, and fade in dark corners.
 */
function patchMaterial(mat: MeshStandardMaterial, room: { min: Vector3; max: Vector3; eye: Vector3 }, vertexLight: boolean): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms['roomMin'] = { value: room.min };
    shader.uniforms['roomMax'] = { value: room.max };
    shader.uniforms['roomEye'] = { value: room.eye };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRoomPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRoomPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    const env = ShaderChunk.envmap_physical_pars_fragment.replace(
      'reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );',
      `reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
      vec3 hitMax = ( roomMax - vRoomPos ) / reflectVec;
      vec3 hitMin = ( roomMin - vRoomPos ) / reflectVec;
      vec3 hit = max( hitMax, hitMin );
      float reach = max( 0.05, min( min( hit.x, hit.y ), hit.z ) );
      reflectVec = normalize( mix( vRoomPos + reflectVec * reach - roomEye, reflectVec, roughness * roughness ) );`,
    );
    const light = ShaderChunk.lights_fragment_maps
      .replace('irradiance += getIBLIrradiance( geometryNormal );', '')
      .replace(
        '#ifdef USE_LIGHTMAP',
        `float relief = clamp( ( dot( geometryNormal, reliefDir ) + 1.1 ) / max( 0.2, dot( nonPerturbedNormal, reliefDir ) + 1.1 ), 0.35, 1.7 );
        ${vertexLight ? `irradiance += vColor.rgb * vColor.rgb * ${(VERTEX_LIGHT_MAX * Math.PI).toFixed(4)};` : ''}
        #ifdef USE_LIGHTMAP`,
      )
      .replace('irradiance += lightMapIrradiance;', 'irradiance += lightMapIrradiance * relief;')
      .replace('radiance += iblRadiance;', 'radiance += iblRadiance * clamp( dot( irradiance, vec3( 0.33 ) ) * 0.9 + 0.12, 0.12, 1.0 );');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRoomPos;\nuniform vec3 roomMin;\nuniform vec3 roomMax;\nuniform vec3 roomEye;')
      .replace('#include <envmap_physical_pars_fragment>', env)
      .replace('#include <color_fragment>', '')
      .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nvec3 reliefDir = normalize( ( viewMatrix * vec4( 0.35, 0.55, 0.75, 0.0 ) ).xyz );')
      .replace('#include <lights_fragment_maps>', light);
  };
  mat.customProgramCacheKey = () => `baked-${vertexLight}`;
}

