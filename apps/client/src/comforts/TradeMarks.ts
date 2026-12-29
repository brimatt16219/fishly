import { BENCH, HAZARDS, INNS, SHOPS, TOWNS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { atDoor } from '../map/atDoor';
import { chooseInterfacePixel } from '../render/resolution';
import { drawnWith, GEAR_COLORS } from '../ui/gearIcons';
import { paint } from '../ui/pixelArt';
import { TAB_PICTURES } from '../ui/tabPictures';

/** A coin, for whoever buys fish. */
const COIN = [
  '...yyyy...',
  '..ywwyyo..',
  '.ywyyyyoo.',
  'ywyynnyyoo',
  'ywynyynyoo',
  'yyynyyyyoo',
  'yyynyynyoo',
  'yyyynnyyoo',
  '.yyyyyyoo.',
  '..yyyooo..',
  '...oooo...',
];
const BED = [
  'nn............',
  'nn............',
  'nn.wwww.......',
  'nnwwwwwbbbb...',
  'nnwwwwbbbbbbb.',
  'nnaabbbbbbbbbn',
  'nnbbbbbbbbbbbn',
  'nnnnnnnnnnnnnn',
  'nn..........nn',
  'nn..........nn',
];

interface Spot {
  x: number;
  z: number;
}

/** One picture for each trade, the same wherever it is plied. */
const TRADES: readonly { picture: readonly string[]; spots: readonly Spot[] }[] = [
  { picture: COIN, spots: SHOPS.merchants },
  { picture: TAB_PICTURES.rods, spots: SHOPS.rodShops.filter(({ behind }) => !behind).map(atDoor) },
  { picture: TAB_PICTURES.bait, spots: SHOPS.baitShops },
  { picture: TAB_PICTURES.top, spots: HAZARDS.shops },
  { picture: TAB_PICTURES.parts, spots: BENCH.benches },
  { picture: TAB_PICTURES.post, spots: TOWNS.map(({ mailbox }) => mailbox) },
  { picture: BED, spots: INNS.map(({ bed }) => bed) },
];

/** Shown between these distances, in metres: nearer, the button says it, and farther it is another street. */
const FROM = 4.5;
const TO = 34;
/** How high over the ground a mark hangs. */
const HIGH = 3.1;
/** Two marks nearer than this on the screen, in CSS pixels, are one too many: the nearer stays. */
const APART = 44;

/** Milliseconds that a height is taken as known: ground that rises does so slowly. */
const STAYS = 1500;

/**
 * Marks of the trades (task 5.101): over the nearest buyer of fish, tackle
 * shop, bait stall, bench, mailbox and bed there hangs the picture of what is
 * to be had there. One of each at most, so that a town is not all signs.
 */
export class TradeMarks {
  private readonly marks: { canvas: HTMLCanvasElement; spots: readonly Spot[]; y?: number }[];
  private readonly nearest: { mark: number; at: Spot; away: number }[] = [];
  private readonly point = new THREE.Vector3();
  private ratio = 0;
  /** How high the ground is at a spot, and when that was last felt for. */
  private readonly heights = new Map<Spot, { y: number | undefined; at: number }>();

  constructor(
    names: HTMLElement,
    private readonly ground: (x: number, z: number) => number | undefined,
  ) {
    this.marks = TRADES.map(({ spots }) => {
      const canvas = document.createElement('canvas');
      canvas.className = 'quest-mark';
      canvas.hidden = true;
      canvas.setAttribute('aria-hidden', 'true');
      names.append(canvas);
      return { canvas, spots };
    });
  }

  /** `player` is where they are, or nothing where no mark is wanted. `box` is the picture on the page. */
  update(player: Spot | undefined, camera: THREE.Camera, picture: HTMLCanvasElement): void {
    this.nearest.length = 0;
    if (player) {
      this.marks.forEach(({ spots }, mark) => {
        let best: { mark: number; at: Spot; away: number } | undefined;
        for (const at of spots) {
          const away = Math.hypot(at.x - player.x, at.z - player.z);
          if (away < (best?.away ?? TO)) best = { mark, at, away };
        }
        if (best && best.away >= FROM) this.nearest.push(best);
      });
      this.nearest.sort((a, b) => a.away - b.away);
    }
    if (this.nearest.length > 0) this.repaint();
    const box = this.nearest.length > 0 ? picture.getBoundingClientRect() : undefined;
    const taken: { x: number; y: number }[] = [];
    const shown = new Set<number>();
    this.hasFelt = false;
    for (const { mark, at } of this.nearest) {
      const one = this.marks[mark];
      const y = this.heightAt(at);
      if (!one || !box || y === undefined) continue;
      this.point.set(at.x, y + HIGH, at.z).project(camera);
      if (Math.abs(this.point.x) > 0.96 || Math.abs(this.point.y) > 0.9 || this.point.z > 1)
        continue;
      const left = box.left + (this.point.x * 0.5 + 0.5) * box.width;
      const top = box.top + (0.5 - this.point.y * 0.5) * box.height;
      if (taken.some((other) => Math.hypot(other.x - left, other.y - top) < APART)) continue;
      taken.push({ x: left, y: top });
      shown.add(mark);
      const { ratio } = this;
      const { canvas } = one;
      const x = Math.round(left * ratio - canvas.width / 2) / ratio;
      canvas.style.transform = `translate(${x}px, ${Math.round(top * ratio - canvas.height) / ratio}px)`;
    }
    this.marks.forEach(({ canvas }, mark) => {
      if (canvas.hidden === shown.has(mark)) canvas.hidden = !shown.has(mark);
    });
  }

  private hasFelt = false;

  /** Feeling for the ground from high up costs a millisecond and more: one spot a frame, and seldom. */
  private heightAt(spot: Spot): number | undefined {
    const known = this.heights.get(spot);
    const now = performance.now();
    if (this.hasFelt || (known && now - known.at < STAYS)) return known?.y;
    this.hasFelt = true;
    const y = this.ground(spot.x, spot.z);
    this.heights.set(spot, { y, at: now });
    return y;
  }

  /** Painted for the screen they are on, and again once that is another. */
  private repaint(): void {
    const ratio = window.devicePixelRatio;
    if (ratio === this.ratio) return;
    this.ratio = ratio;
    const pixel = chooseInterfacePixel(ratio);
    TRADES.forEach(({ picture }, mark) => {
      const canvas = this.marks[mark]?.canvas;
      if (canvas) paint(canvas, drawnWith(picture, 'k'), GEAR_COLORS, pixel, ratio);
    });
  }
}
