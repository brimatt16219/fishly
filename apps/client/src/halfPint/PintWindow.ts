import { PALETTE, type Paint } from '../models/palette';
import { seeded } from './state';

/**
 * The inside of the Half-Pint over the picture: one round window and her brass
 * about it, in the picture's own pixels. What lies out of the light is darkened
 * in a few flat steps, never by dots. What drifts in the water, and the rings of
 * the ear, are drawn over that.
 */
const RIM = 9;
const PLATE = 46;
/** Past the light each step of the dark is so many pixels wide, and this much of it lies over the picture. */
const STEP_WIDE = 13;
const STEPS = [0, 0.15, 0.27, 0.38, 0.48] as const;

export interface Drawn {
  /** The picture's size and the window's radius, in its own pixels. */
  width: number;
  height: number;
  radius: number;
  dark: number;
  /** How much darker than elsewhere it is there: 1 for as dark as usual. */
  night: number;
  /** Her own lamp first, and whatever else gives light, from the middle of the window, in pixels. */
  lights: readonly PintGlow[];
}

export interface PintGlow {
  x: number;
  y: number;
  radius: number;
}

type Rgb = readonly [number, number, number];
const split = (hex: number): Rgb => [hex >> 16, (hex >> 8) & 255, hex & 255];
const css = (hex: number): string => `#${hex.toString(16).padStart(6, '0')}`;

/** It is never quite black out there, or one could not find the way. */
const DARKEST = 0.82;
/** Ticks of the flame round the rim of the window. */
const TICKS = 40;

/** How dark a pixel is that lies so far past the edge of the light. */
export const darkAt = (past: number, night = 1): number =>
  past <= 0
    ? 0
    : Math.min(
        DARKEST,
        (STEPS[Math.min(STEPS.length - 1, 1 + Math.floor(past / STEP_WIDE))] ?? 0) * night,
      );

export class PintWindow {
  readonly element = document.createElement('canvas');
  /** What moves over it: flakes and rings. */
  readonly over = document.createElement('canvas');
  private readonly context = this.element.getContext('2d');
  private readonly pen = this.over.getContext('2d');
  private key = '';
  private lit = '';
  private radius = 1;
  private image: ImageData | undefined;
  private readonly flakes: { x: number; y: number; far: number; k: number }[] = [];

  constructor() {
    for (const one of [this.element, this.over]) {
      one.className = 'pint-window';
      one.setAttribute('aria-hidden', 'true');
      one.hidden = true;
    }
  }

  hide(): void {
    this.element.hidden = true;
    this.over.hidden = true;
  }

  draw({ width, height, radius, dark, night, lights: all }: Drawn): void {
    const { element, over, context } = this;
    if (!context) return;
    element.hidden = false;
    over.hidden = false;
    this.radius = radius;
    const key = `${width} ${height} ${radius}`;
    if (key !== this.key) {
      this.key = key;
      this.lit = '';
      for (const one of [element, over]) {
        one.width = width;
        one.height = height;
      }
      this.image = context.createImageData(width, height);
      this.plates(this.image, radius);
      context.putImageData(this.image, 0, 0);
    }
    // Those too far off to brighten any of it are left out.
    const past = STEP_WIDE * STEPS.length;
    const lights = all.filter((one) => Math.hypot(one.x, one.y) < radius + one.radius + past);
    const lit = `${lights.map((one) => `${one.x} ${one.y} ${one.radius}`).join()} ${dark} ${night}`;
    if (lit === this.lit || !this.image) return;
    this.lit = lit;
    const [midX, midY] = [Math.floor(width / 2), Math.floor(height / 2)];
    const [r, g, b] = split(dark);
    const { data } = this.image;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy >= radius * radius) continue;
        const [x, y] = [midX + dx, midY + dy];
        if (x < 0 || y < 0 || x >= width || y >= height) continue;
        const i = (y * width + x) * 4;
        let from = Number.POSITIVE_INFINITY;
        for (const one of lights)
          from = Math.min(from, Math.hypot(dx - one.x, dy - one.y) - one.radius);
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
        data[i + 3] = Math.round(darkAt(from, night) * 255);
      }
    }
    const [left, top] = [Math.max(0, midX - radius), Math.max(0, midY - radius)];
    context.putImageData(this.image, 0, 0, left, top, radius * 2 + 1, radius * 2 + 1);
  }

  /** Lays it exactly over the picture, which is a pixel wider than the screen on every side. */
  lay(scale: number): void {
    const px = scale / devicePixelRatio;
    const { width, height } = this.element;
    const wide = `${width * px}px`;
    const high = `${height * px}px`;
    if (this.element.style.width === wide && this.element.style.height === high) return;
    for (const one of [this.element, this.over])
      Object.assign(one.style, { width: wide, height: high, left: `${-px}px`, top: `${-px}px` });
  }

  /**
   * What drifts by, and what the ear hears. `gone` is how far the picture has
   * slid since the last time, in pixels, and `rings` lie by their angle on it.
   */
  drift(
    { colors, rise, count }: { colors: readonly number[]; rise: number; count: number },
    gone: { x: number; y: number },
    { passed, seconds, perMetre }: { passed: number; seconds: number; perMetre: number },
    rings: readonly { turn: number; rings: number; isWhale: boolean }[],
    /** How much is left of the flame in her lamp, up to 1. */
    flame = 0,
  ): void {
    const { pen, over, radius } = this;
    if (!pen) return;
    const [midX, midY] = [Math.floor(over.width / 2), Math.floor(over.height / 2)];
    pen.clearRect(0, 0, over.width, over.height);
    if (this.flakes.length !== count) {
      const next = seeded(count);
      this.flakes.length = 0;
      for (let k = 0; k < count; k++)
        this.flakes.push({ x: next() * 2 - 1, y: next() * 2 - 1, far: 0.6 + next() * 0.7, k });
    }
    const wrap = (value: number): number => ((((value + 1) % 2) + 2) % 2) - 1;
    for (const flake of this.flakes) {
      const sway = Math.sin(seconds * 0.9 + flake.k) * 0.12 * perMetre * passed;
      const up = rise * perMetre * passed * 0.6;
      flake.x = wrap(flake.x - (gone.x * flake.far - sway) / radius);
      flake.y = wrap(flake.y - (gone.y + up) * (flake.far / radius));
      const [x, y] = [Math.round(flake.x * radius), Math.round(flake.y * radius)];
      if (x * x + y * y > (radius - 3) * (radius - 3)) continue;
      pen.fillStyle = css(colors[flake.k % colors.length] ?? 0xffffff);
      const size = flake.far > 1 ? 2 : 1;
      pen.fillRect(midX + x, midY + y, size, size);
    }
    // The flame burns down round the rim, and blinks when it is nearly out.
    const isLow = flame < 0.25 && Math.floor(seconds * 5) % 2 === 0;
    for (let k = 0; k < Math.ceil(flame * TICKS); k++) {
      const angle = (k / TICKS) * Math.PI * 2 - Math.PI / 2;
      pen.fillStyle = css(PALETTE[isLow ? 'sparkWhite' : 'lampYellow']);
      const far = radius - 5;
      const [x, y] = [Math.round(Math.cos(angle) * far), Math.round(Math.sin(angle) * far)];
      pen.fillRect(midX + x - 1, midY + y - 1, 3, 3);
    }
    const lit = Math.floor(seconds * 3) % 4;
    for (const { turn, rings: many, isWhale } of rings) {
      // Bows at the edge of the window, one inside the other, that beat towards what is there.
      for (let k = 0; k < many; k++) {
        const far = radius - 6 - k * 4;
        const half = (isWhale ? 13 : 8) - k * 2;
        pen.fillStyle = css(PALETTE[k === lit ? 'sparkWhite' : isWhale ? 'windowLit' : 'brass']);
        for (let s = -half; s <= half; s++) {
          const angle = turn + s / far;
          pen.fillRect(
            midX + Math.round(Math.cos(angle) * far),
            midY + Math.round(Math.sin(angle) * far),
            2,
            2,
          );
        }
      }
    }
  }

  private plates({ data, width, height }: ImageData, radius: number): void {
    const [midX, midY] = [Math.floor(width / 2), Math.floor(height / 2)];
    const put = (x: number, y: number, paint: Paint): void => {
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      const [r, g, b] = split(PALETTE[paint]);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    };
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const [dx, dy] = [x - midX, y - midY];
        const far = Math.sqrt(dx * dx + dy * dy);
        if (far < radius) continue;
        if (far < radius + 1.5) put(x, y, 'voidBlack');
        else if (far < radius + RIM) {
          // Bright where the light falls on it, from the upper left.
          const side = (dx + dy) / far;
          put(x, y, side < -0.6 ? 'windowLit' : side > 0.8 ? 'barrel' : 'brass');
        } else if (far < radius + RIM + 1.5) put(x, y, 'eye');
        else {
          const [px, py] = [(dx + PLATE * 40) % PLATE, (dy + PLATE * 40) % PLATE];
          const isSeam = px === 0 || py === 0;
          const isRivet = (px === 4 || px === PLATE - 4) && (py === 4 || py === PLATE - 4);
          // Lighter over the window than under it, a whole plate at a time.
          const isLower = dy >= PLATE;
          put(x, y, isSeam ? 'eye' : isRivet ? 'plankDark' : isLower ? 'wreckTar' : 'post');
        }
      }
    }
    // Rivets, twelve about the window.
    for (let i = 0; i < 12; i++) {
      const turn = (i / 12) * Math.PI * 2;
      const at = radius + RIM / 2 + 1;
      const x = Math.round(midX + Math.sin(turn) * at);
      const y = Math.round(midY + Math.cos(turn) * at);
      put(x + 1, y, 'eye');
      put(x, y + 1, 'eye');
      put(x + 1, y + 1, 'eye');
      put(x, y, 'sparkWhite');
    }
  }
}
