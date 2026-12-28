import type { Boss } from '@fishly/content';
import type * as THREE from 'three/webgpu';
import { countWords } from '../fen/BellCount';
import { PALETTE } from '../ui/palette';
import { paint, type Sprite } from '../ui/pixelArt';
import { type BarDress, REEL_PALETTE } from '../ui/reelDress';
import type { LinePicture } from './BossLine';
import { drawDressedLine, drawFlames } from './drawLine';

/** Widths in interface pixels: the reel bar's, and that of its strength. */
const LINE_WIDEST = 128;
const STRENGTH_WIDEST = 170;
const MARGIN = 4;
/** CSS pixels that the player's panel and the buttons take at either side of a wide screen. */
const PANELS = 452;

/** Somebody in the fight, for the flames over their head. */
export interface FlameOver {
  id: string;
  /** Over their head, in the world. */
  at: THREE.Vector3;
  flames: number;
}

/** What is a boss's own among the pictures over the fight. */
export interface BossArt {
  /** What everybody pulls against on the bar. */
  pulled: readonly string[];
  /** Its phases in a row, and what is left of the one in front. */
  strength(width: number, phase: number, strength: number, tired: number): Sprite;
  /** The meter that wakes it. */
  stir(share: number): Sprite;
  /** A second bar under its strength, for what only this fight has to mind. */
  minds?(width: number, share: number): Sprite;
}

/** Everything of a boss fight that lies over the picture. All of it is drawn as pixels. */
export class BossHud {
  /** Its name, faces and strength, at the top; and the bar the player fights on, where the reel is. */
  readonly top = document.createElement('div');
  readonly line = document.createElement('canvas');
  /** The meter that wakes it, and the count once it is full, under the player's panel. */
  readonly stir = document.createElement('div');
  readonly heads = document.createElement('div');

  private readonly name = document.createElement('b');
  private readonly strength = document.createElement('canvas');
  private readonly minds = document.createElement('canvas');
  private readonly words = document.createElement('span');
  private readonly eyes = document.createElement('canvas');
  private readonly stirWords = document.createElement('span');
  private readonly flames = new Map<string, { canvas: HTMLCanvasElement; lit: number }>();
  private readonly drawn = new Map<HTMLCanvasElement, string>();
  /** What the rod in hand puts round the bar. */
  dress: BarDress | undefined;
  private pixel = 3;
  private ratio = 1;
  private screenWidth = 0;

  constructor(
    private readonly boss: Boss,
    private readonly art: BossArt,
  ) {
    const { id } = boss;
    this.top.id = `${id}-top`;
    this.top.className = 'fight-top';
    this.top.hidden = true;
    this.top.setAttribute('role', 'status');
    this.words.className = 'says';
    this.minds.hidden = true;
    this.top.append(this.name, this.strength, this.minds, this.words);
    this.line.id = `${id}-line`;
    this.line.className = 'fight-line';
    this.line.hidden = true;
    this.stir.id = `${id}-stir`;
    this.stir.className = 'panel boss-stir';
    this.stir.hidden = true;
    this.stir.append(this.eyes, this.stirWords);
    this.heads.className = 'boss-flames';
  }

  setScreen(width: number, pixel: number, devicePixelRatio: number): void {
    this.screenWidth = width;
    this.pixel = pixel;
    this.ratio = devicePixelRatio;
    this.drawn.clear();
    for (const one of this.flames.values()) one.lit = -1;
  }

  private wide(most: number): number {
    const all = Math.floor((this.screenWidth * this.ratio) / this.pixel);
    return Math.max(60, Math.min(most, all - MARGIN * 2));
  }

  /** What is free at the top of a wide screen between the player's panel and the buttons, in interface pixels. */
  private between(): number {
    if (this.screenWidth < 1000) return STRENGTH_WIDEST;
    const free = this.screenWidth - PANELS * 2;
    return Math.max(110, Math.floor((free * this.ratio) / this.pixel));
  }

  private show(
    canvas: HTMLCanvasElement,
    key: string,
    draw: () => Sprite,
    palette = PALETTE,
  ): void {
    if (this.drawn.get(canvas) === key) return;
    this.drawn.set(canvas, key);
    paint(canvas, draw(), palette, this.pixel, this.ratio);
  }

  /** The bar the player fights on, or nothing without a line out. `dark`: the Hollow Mask's. */
  showLine(picture: LinePicture | undefined, dark: boolean, seconds = 0): void {
    this.line.hidden = !picture;
    if (!picture) {
      this.drawn.delete(this.line);
      return;
    }
    const width = this.wide(LINE_WIDEST);
    const room = width - 4;
    const { bar, mark, grip, inside, held, attacks, step } = picture;
    const moving = picture.song ? step : attacks.length > 0 ? Math.floor(step / 2) : 0;
    const key = [bar, picture.width, mark, grip].map((share) => Math.round(share * room));
    const { dress } = this;
    this.show(
      this.line,
      [width, ...key, inside, held, dark, moving, dress?.key(seconds)].join(' '),
      () => drawDressedLine(dress, seconds, width, picture, dark, this.art.pulled),
      REEL_PALETTE,
    );
    dress?.hang(this.line, this.pixel, this.ratio);
  }

  /** Its strength at the top of the screen, `top` CSS pixels down. */
  showStrength(
    fight:
      | { phase: number; strength: number; tired: number; left: number; words: string }
      | undefined,
    top: number,
  ): void {
    if (this.top.hidden !== !fight) this.top.hidden = !fight;
    if (!fight) return;
    const { phase, strength, tired, left, words } = fight;
    const place = `${Math.round(top)}px`;
    if (this.top.style.top !== place) this.top.style.top = place;
    const width = Math.min(this.wide(STRENGTH_WIDEST), this.between());
    const steps = (share: number): number => Math.round(share * width);
    this.show(this.strength, [width, phase, steps(strength), steps(tired)].join(' '), () =>
      this.art.strength(width, phase, strength, tired),
    );
    const name = `${this.boss.phases[phase]?.name ?? this.boss.name}  ${countWords(left)}`;
    if (this.name.textContent !== name) this.name.textContent = name;
    if (this.words.textContent !== words) this.words.textContent = words;
    this.words.hidden = words === '';
  }

  /** The second bar, or nothing where there is none. */
  showMinds(share: number | undefined): void {
    const isShown = share !== undefined && this.art.minds !== undefined;
    if (this.minds.hidden === isShown) this.minds.hidden = !isShown;
    if (share === undefined) return;
    const width = Math.min(this.wide(STRENGTH_WIDEST), this.between());
    const shown = Math.round(Math.min(1, share) * 40) / 40;
    const draw = (): Sprite => this.art.minds?.(width, shown) ?? this.art.stir(shown);
    if (isShown) this.show(this.minds, `${width} ${shown}`, draw);
  }

  /** The meter while it sleeps, and the count until it comes up. */
  showStir(stir: { share: number; words: string } | undefined, top: number): void {
    if (this.stir.hidden !== !stir) this.stir.hidden = !stir;
    if (!stir) return;
    const place = `${Math.round(top) + 8}px`;
    if (this.stir.style.top !== place) this.stir.style.top = place;
    const share = Math.floor(stir.share * 100) / 100;
    this.show(this.eyes, `${share}`, () => this.art.stir(share));
    if (this.stirWords.textContent !== stir.words) this.stirWords.textContent = stir.words;
  }

  /** Flames over the heads of everybody in the fight. */
  showFlames(all: readonly FlameOver[], camera: THREE.Camera, picture: DOMRect): void {
    for (const [id, { canvas }] of this.flames) {
      if (all.some((one) => one.id === id)) continue;
      canvas.remove();
      this.flames.delete(id);
    }
    for (const { id, at, flames } of all) {
      let one = this.flames.get(id);
      if (!one) {
        one = { canvas: document.createElement('canvas'), lit: -1 };
        this.flames.set(id, one);
        this.heads.append(one.canvas);
      }
      const { canvas } = one;
      if (one.lit !== flames) {
        one.lit = flames;
        const small = Math.max(1, this.pixel - 1);
        paint(canvas, drawFlames(flames, this.boss.flames), PALETTE, small, this.ratio);
      }
      at.project(camera);
      const out = Math.abs(at.x) > 1.05 || Math.abs(at.y) > 1.1;
      if (canvas.hidden !== out) canvas.hidden = out;
      if (out) continue;
      const snap = (points: number): number => Math.round(points * this.ratio) / this.ratio;
      const x = picture.left + (at.x * 0.5 + 0.5) * picture.width;
      const y = picture.top + (0.5 - at.y * 0.5) * picture.height;
      const wide = canvas.width / this.ratio;
      const tall = canvas.height / this.ratio;
      canvas.style.transform = `translate(${snap(x - wide / 2)}px, ${snap(y - tall)}px)`;
    }
  }
}
