import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  NgZone,
  OnDestroy,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Finish, HOTSPOTS, HotspotText, ROOM_CHAPTERS, RoomChapter } from '../../../data/walkthrough.data';
import type { HomeScene } from '../../../scene/home-scene';
import { CHAPTERS, Chapter } from '../../../scene/path';

type RoomId = RoomChapter['id'];

/** Where one room's text hands over to the next, along the walk (0..1). */
const HANDOVER: [number, RoomId | null][] = [
  [0.1, null],
  [0.29, 'living'],
  [0.5, 'kitchen'],
  [0.69, 'bedroom'],
  [0.835, 'study'],
  [2, null],
];

/**
 * The homepage opening: scroll to walk through a 3D home, room by room, until the roof lifts off.
 * - The first frame is a normal image, so the page is complete before any 3D loads.
 * - Three.js and the model load afterwards, and fade in over the matching image.
 * - Without WebGL, on data saver or if anything fails, the same walk uses still images.
 * - With reduced motion or without scripts the rooms are laid out as an ordinary page (see the stylesheet).
 */
@Component({
  selector: 'app-walkthrough',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './walkthrough.html',
  styleUrl: './walkthrough.scss',
  host: { '(document:keydown.escape)': 'openSpot.set(null)' },
})
export class Walkthrough implements OnDestroy {
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly zone = inject(NgZone);
  private readonly doc = inject(DOCUMENT);

  protected readonly rooms = ROOM_CHAPTERS;
  protected readonly spots = HOTSPOTS;

  protected readonly live = signal(false);
  protected readonly stills = signal(false);
  protected readonly pinned = signal(false);
  protected readonly atStart = signal(true);
  protected readonly atPlan = signal(false);
  protected readonly room = signal<RoomId | null>(null);
  protected readonly openSpot = signal<HotspotText | null>(null);
  protected readonly chosen = signal<Partial<Record<RoomId, string>>>({});

  private scene?: HomeScene;
  private failed = false;
  private destroyed = false;
  private frame = 0;
  private last = 0;
  private target = 0;
  private shown = 0;
  private inView = true;
  private ratio = 1;
  private readonly quality = { warmup: 20, times: [] as number[], steps: 0, basePace: 0, baseRatio: 1, settled: false };
  private readonly cleanup: (() => void)[] = [];

  constructor() {
    afterNextRender(() => {
      const w = window;
      if (w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.pinned.set(true);
      this.zone.runOutsideAngular(() => {
        const listen = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void) => {
          w.addEventListener(type, fn, { passive: true });
          this.cleanup.push(() => w.removeEventListener(type, fn));
        };
        listen('scroll', () => this.onScroll());
        listen('resize', () => this.onResize());
        if (w.matchMedia('(hover: hover)').matches) {
          listen('pointermove', (e) => {
            this.scene?.setPointer((e.clientX / w.innerWidth) * 2 - 1, (e.clientY / w.innerHeight) * 2 - 1);
            this.wake();
          });
        }
        const io = new IntersectionObserver(([e]) => {
          this.inView = e.isIntersecting;
          if (this.inView) this.wake();
        });
        io.observe(this.root().nativeElement);
        this.cleanup.push(() => io.disconnect());
        this.onScroll();
        this.shown = this.target;
        this.updateText(this.shown);
        // The 3D files wait until the page itself has finished loading.
        const start = () => {
          const t = w.setTimeout(() => void this.startScene(), 60);
          this.cleanup.push(() => w.clearTimeout(t));
        };
        if (this.doc.readyState === 'complete') start();
        else listen('load', start);
      });
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.frame) cancelAnimationFrame(this.frame);
    this.cleanup.forEach((f) => f());
    this.scene?.dispose();
    this.scene = undefined;
    this.failed = true;
  }

  private async startScene(): Promise<void> {
    if (!canRun3D()) return this.fallBack();
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    let scene: HomeScene | undefined;
    try {
      const { HomeScene } = await import('../../../scene/home-scene');
      if (this.failed) return;
      scene = new HomeScene(this.canvas().nativeElement, { assets: new URL('scene/', this.doc.baseURI).href, small });
      this.canvas().nativeElement.addEventListener('webglcontextlost', () => this.fallBack(), { once: true });
      await scene.load();
      if (this.failed) return scene.dispose();
      this.scene = scene;
      this.ratio = Math.min(window.devicePixelRatio || 1, 2);
      this.onResize();
      this.onScroll();
      scene.setProgress(this.target, true);
      this.shown = this.target;
      scene.draw();
      this.live.set(true);
      void this.doc.fonts?.ready.then(() => this.fitPlan());
      this.updateText(this.shown);
      this.wake();
    } catch {
      if (!this.scene) scene?.dispose();
      this.fallBack();
    }
  }

  /** Same walk, told with still images. */
  private fallBack(): void {
    if (this.destroyed) return;
    if (this.scene) {
      this.scene.dispose();
      this.scene = undefined;
    }
    this.failed = true;
    this.live.set(false);
    this.stills.set(true);
    this.wake();
  }

  private onResize(): void {
    const c = this.canvas().nativeElement;
    this.scene?.resize(c.clientWidth, c.clientHeight, this.ratio);
    this.fitPlan();
    this.onScroll();
  }

  /** Tells the 3D view which part of the window the closing text leaves free for the plan. */
  private fitPlan(): void {
    const root = this.root().nativeElement;
    const text = root.querySelector('.plan')?.getBoundingClientRect();
    const stage = root.querySelector('.walk__stage')?.getBoundingClientRect();
    if (!this.scene || !text || !stage) return;
    const style = getComputedStyle(this.doc.documentElement);
    const top = parseFloat(style.getPropertyValue('--header-h')) || 80;
    const bottom = window.innerWidth <= 640 ? 56 : 0; // the phone contact bar
    const below = text.width > stage.width * 0.7;
    const x = below ? 8 : text.right - stage.left + 16;
    const y = below ? text.bottom - stage.top + 12 : top;
    this.scene.setPlanArea({ x, y, w: Math.max(120, stage.width - x - 8), h: Math.max(120, stage.height - y - bottom - 8) });
  }

  private onScroll(): void {
    const r = this.root().nativeElement.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    this.target = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    this.scene?.setProgress(this.target);
    // Until the 3D view is ready, stills cover anyone who scrolls ahead of it.
    if (!this.live() && !this.stills() && this.target > 0.08) this.stills.set(true);
    this.wake();
  }

  private wake(): void {
    if (this.frame || !this.inView) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame((t) => this.step(t));
  }

  private step(now: number): void {
    this.frame = 0;
    const raw = (now - this.last) / 1000;
    const dt = Math.min(0.1, Math.max(0.001, raw));
    this.last = now;
    let moving: boolean;
    if (this.scene) {
      moving = this.scene.tick(dt);
      this.shown = this.scene.progress;
      this.placeSpots();
      if (moving) this.adaptQuality(raw);
    } else {
      this.shown += (this.target - this.shown) * (1 - Math.exp(-dt * 8));
      if (Math.abs(this.target - this.shown) < 0.0005) this.shown = this.target;
      moving = this.shown !== this.target;
    }
    this.updateText(this.shown);
    if (moving && this.inView) this.frame = requestAnimationFrame((t) => this.step(t));
  }

  /**
   * Lowers the resolution on devices that cannot keep a smooth rate, and only while that helps.
   * Screens capped at 30 frames a second (iPhone Low Power Mode, battery savers) gain nothing from it,
   * so after two steps without improvement the sharp image comes back for good.
   */
  private adaptQuality(dt: number): void {
    if (dt > 0.25 || this.quality.settled) return;
    const q = this.quality;
    if (q.warmup-- > 0) return; // the first frames also prepare the graphics card and say nothing about speed
    q.times.push(dt);
    if (q.times.length < 41) return;
    const pace = q.times.sort((a, b) => a - b)[20]; // the middle value: one stutter must not decide
    q.times = [];
    if (q.steps && pace < q.basePace * 0.88) q.steps = 0; // that helped: keep it
    if (pace < 0.024) return;
    if (!q.steps) {
      q.basePace = pace;
      q.baseRatio = this.ratio;
    }
    if (q.steps < 2 && this.ratio > 0.8) {
      q.steps++;
      this.ratio = Math.max(0.8, this.ratio * 0.78);
    } else {
      q.settled = true;
      if (!q.steps) return;
      this.ratio = q.baseRatio;
    }
    this.onResize();
  }

  private updateText(p: number): void {
    this.atStart.set(p < 0.075);
    // The live camera needs time to rise; stills cut straight from the study to the plan.
    this.atPlan.set(p > (this.live() ? 0.915 : 0.835));
    const room = HANDOVER.find(([end]) => p < end)?.[1] ?? null;
    if (room !== this.room()) {
      this.room.set(room);
      this.openSpot.set(null);
    }
  }

  private placeSpots(): void {
    const p = this.shown;
    const stage = this.canvas().nativeElement;
    const block = this.root().nativeElement.querySelector<HTMLElement>('.block');
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    // Points never sit half under the title block or the header.
    const blockTop = block ? block.offsetTop - 24 : h;
    const blockRight = block ? block.offsetWidth + 24 : 0;
    for (const s of this.spots) {
      const el = this.root().nativeElement.querySelector<HTMLElement>(`[data-spot="${s.id}"]`);
      const c = CHAPTERS.find((x) => x.id === s.chapter);
      if (!el || !c) continue;
      const near = p > c.from - 0.02 && p < c.to + 0.02;
      const at = near ? this.scene?.project(s.at) : null;
      const on =
        !!at && at.x * w > 24 && at.x * w < w - 24 && at.y * h > 104 && at.y * h < h - 30 && !(at.x * w < blockRight && at.y * h > blockTop);
      el.classList.toggle('is-near', on);
      if (on) el.style.transform = `translate(${(at.x * w).toFixed(1)}px, ${(at.y * h).toFixed(1)}px)`;
    }
  }

  protected toggleSpot(s: HotspotText): void {
    this.openSpot.update((o) => (o?.id === s.id ? null : s));
  }

  protected choose(room: RoomChapter, f: Finish): void {
    if (!room.finishes) return;
    this.scene?.setTint(room.id, room.finishes.material, f.colour);
    this.chosen.update((c) => ({ ...c, [room.id]: f.label }));
    this.wake();
  }

  protected goTo(id: Chapter['id']): void {
    const c = CHAPTERS.find((x) => x.id === id);
    if (!c) return;
    const r = this.root().nativeElement.getBoundingClientRect();
    const mid = id === 'plan' ? 0.985 : c.from + (c.to - c.from) * 0.4;
    window.scrollTo({ top: window.scrollY + r.top + mid * (r.height - window.innerHeight), behavior: 'smooth' });
  }
}

/** Live 3D needs hardware WebGL 2 and a connection that is not on data saver. `?3d=on` or `?3d=off` overrides, for testing. */
function canRun3D(): boolean {
  const force = new URLSearchParams(location.search).get('3d');
  if (force === 'off') return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (force !== 'on' && (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 2)) return false;
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: force !== 'on' });
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!gl;
}
