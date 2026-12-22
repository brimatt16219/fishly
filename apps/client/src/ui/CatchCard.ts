import { VARIANTS } from '@fishly/content';
import { type FishVariant, variantWords } from '@fishly/shared';
import { PORTRAIT_HEIGHT, PORTRAIT_WIDTH } from '../fish/FishPortraits';

/** Seconds one sparkle lasts, from a dot to a small cross and back. */
const SPARKLE_SECONDS = 0.8;
const SPARKLES = 3;
/** Motes rising off a fish that glows: how many at once, how long and how far each goes. */
const MOTES = 5;
const MOTE_SECONDS = 1.6;
const MOTE_RISE = 18;
/** Largest whole-number scale for the portrait. */
const MAX_SCALE = 3;

/**
 * The card shown when a fish is caught: its portrait, its name, its rarity,
 * what is special about it, and what the server said about the catch.
 */
export class CatchCard {
  private readonly canvas = document.createElement('canvas');
  private readonly context: CanvasRenderingContext2D;
  private readonly title = document.createElement('div');
  private readonly tag = document.createElement('div');
  private readonly details = document.createElement('div');
  private readonly stamp = document.createElement('div');
  private readonly special = document.createElement('div');
  private shiny = false;
  /** Colours of the motes drifting off it, if it glows. */
  private motes: readonly number[] | undefined;

  constructor(private readonly element: HTMLElement) {
    this.canvas.width = PORTRAIT_WIDTH;
    this.canvas.height = PORTRAIT_HEIGHT;
    const context = this.canvas.getContext('2d');
    if (!context) throw new Error('This browser cannot draw the catch card');
    this.context = context;
    this.title.className = 'catch-name';
    this.tag.className = 'catch-tag';
    this.special.className = 'catch-special';
    this.details.className = 'catch-details';
    this.stamp.className = 'catch-stamp';
    this.stamp.hidden = true;
    element.append(this.canvas, this.stamp, this.special, this.title, this.tag, this.details);
    window.addEventListener('resize', () => this.fit());
    this.fit();
    this.hide();
  }

  get visible(): boolean {
    return !this.element.hidden;
  }

  /** The stamp on the card, if any. */
  get stamped(): string {
    return this.stamp.hidden ? '' : (this.stamp.textContent ?? '');
  }

  /**
   * `details` are further lines, such as the weight and what the fish is
   * worth. `stamp` lands on the card in steps, for a fish new to the book.
   * `motes` are the colours of the light drifting off it, for one that glows.
   */
  show(
    name: string,
    rarity: string,
    variant: FishVariant,
    details: readonly string[] = [],
    stamp?: string,
    motes?: readonly number[],
  ): void {
    this.stamp.hidden = !stamp;
    this.stamp.textContent = stamp ?? '';
    this.shiny = variant.shiny === true;
    this.motes = motes;
    // Said in words and with a mark, not by colour alone.
    const words = variantWords(variant, VARIANTS).join(' ');
    this.special.textContent = words ? `✦ ${words} ✦` : '';
    this.title.textContent = name;
    this.details.textContent = details.join('\n');
    this.tag.textContent = rarity;
    this.context.clearRect(0, 0, PORTRAIT_WIDTH, PORTRAIT_HEIGHT);
    this.element.hidden = false;
    // Rises into place in steps; started again for each fish.
    this.element.classList.remove('arriving');
    void this.element.offsetWidth;
    this.element.classList.add('arriving');
  }

  hide(): void {
    this.element.hidden = true;
  }

  /** Puts a new portrait on the card. A Shiny fish twinkles, and motes rise off a glowing one. */
  paint(image: ImageData, seconds: number): void {
    if (this.motes) addMotes(image, seconds, this.motes);
    if (this.shiny) addSparkles(image, seconds);
    this.context.putImageData(image, 0, 0);
  }

  /** Scales the portrait by a whole number so its pixels stay square. */
  private fit(): void {
    const scale = Math.max(
      1,
      Math.min(MAX_SCALE, Math.floor((window.innerWidth * 0.86) / PORTRAIT_WIDTH)),
    );
    this.canvas.style.width = `${PORTRAIT_WIDTH * scale}px`;
    this.canvas.style.height = `${PORTRAIT_HEIGHT * scale}px`;
  }
}

/** Draws a few sparkles that each sit on the fish for a moment, then move. */
function addSparkles(image: ImageData, seconds: number): void {
  const { data, width, height } = image;
  const set = (x: number, y: number): void => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const at = (y * width + x) * 4;
    data[at] = 255;
    data[at + 1] = 255;
    data[at + 2] = 240;
    data[at + 3] = 255;
  };
  for (let i = 0; i < SPARKLES; i++) {
    const clock = seconds / SPARKLE_SECONDS + i / SPARKLES;
    const turn = Math.floor(clock);
    const age = clock - turn;
    // Try a few repeatable random spots and keep the first that is on the fish.
    for (let attempt = 0; attempt < 12; attempt++) {
      const x = Math.floor(scatter(turn, i, attempt * 2) * width);
      const y = Math.floor(scatter(turn, i, attempt * 2 + 1) * height);
      if ((data[(y * width + x) * 4 + 3] ?? 0) === 0) continue;
      if (age < 0.75) set(x, y);
      if (age > 0.2 && age < 0.55) {
        set(x - 1, y);
        set(x + 1, y);
        set(x, y - 1);
        set(x, y + 1);
      }
      break;
    }
  }
}

/** Draws motes that leave the fish, rise a pixel at a time, cool through `colors` and go out. */
function addMotes(image: ImageData, seconds: number, colors: readonly number[]): void {
  const { data, width, height } = image;
  // Where the fish is, before any mote is drawn on it.
  const onFish = (x: number, y: number): boolean => (data[(y * width + x) * 4 + 3] ?? 0) > 0;
  const placed: { x: number; y: number; color: number }[] = [];
  for (let i = 0; i < MOTES; i++) {
    const clock = seconds / MOTE_SECONDS + i / MOTES;
    const turn = Math.floor(clock);
    const age = clock - turn;
    for (let attempt = 0; attempt < 12; attempt++) {
      const x = Math.floor(scatter(turn, i + 20, attempt * 2) * width);
      const y = Math.floor(scatter(turn, i + 20, attempt * 2 + 1) * height);
      if (!onFish(x, y)) continue;
      const sway = Math.round(Math.sin(age * 7 + i * 2));
      const color = colors[Math.min(colors.length - 1, Math.floor(age * colors.length))];
      if (color !== undefined)
        placed.push({ x: x + sway, y: y - Math.floor(age * MOTE_RISE), color });
      break;
    }
  }
  for (const { x, y, color } of placed) {
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    data.set([(color >> 16) & 255, (color >> 8) & 255, color & 255, 255], (y * width + x) * 4);
  }
}

/** A repeatable number from 0 to 1 for three whole numbers. */
function scatter(a: number, b: number, c: number): number {
  let value =
    Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 2246822519);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}
