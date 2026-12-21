import { PORTRAIT_HEIGHT, PORTRAIT_WIDTH } from '../fish/FishPortraits';

/** Seconds one sparkle lasts, from a dot to a small cross and back. */
const SPARKLE_SECONDS = 0.8;
const SPARKLES = 3;
/** Largest whole-number scale for the portrait. */
const MAX_SCALE = 3;

/**
 * The card shown when a fish is caught: its portrait, its name, its rarity,
 * whether it is Shiny, and what the server said about the catch. Its text is
 * a stand-in until the interface is drawn in the pixel font (task 1.14).
 */
export class CatchCard {
  private readonly canvas = document.createElement('canvas');
  private readonly context: CanvasRenderingContext2D;
  private readonly title = document.createElement('div');
  private readonly tag = document.createElement('div');
  private readonly details = document.createElement('div');
  private readonly stamp = document.createElement('div');
  private shiny = false;

  constructor(private readonly element: HTMLElement) {
    this.canvas.width = PORTRAIT_WIDTH;
    this.canvas.height = PORTRAIT_HEIGHT;
    const context = this.canvas.getContext('2d');
    if (!context) throw new Error('This browser cannot draw the catch card');
    this.context = context;
    this.title.className = 'catch-name';
    this.tag.className = 'catch-tag';
    this.details.className = 'catch-details';
    this.stamp.className = 'catch-stamp';
    this.stamp.hidden = true;
    element.append(this.canvas, this.stamp, this.title, this.tag, this.details);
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
   */
  show(
    name: string,
    rarity: string,
    shiny: boolean,
    details: readonly string[] = [],
    stamp?: string,
  ): void {
    this.stamp.hidden = !stamp;
    this.stamp.textContent = stamp ?? '';
    this.shiny = shiny;
    this.title.textContent = name;
    this.details.textContent = details.join('\n');
    // Said in words and with a mark, not by colour alone.
    this.tag.textContent = shiny ? `✦ Shiny ${rarity} ✦` : rarity;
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

  /** Puts a new portrait on the card. A Shiny fish twinkles. */
  paint(image: ImageData, seconds: number): void {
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

/** A repeatable number from 0 to 1 for three whole numbers. */
function scatter(a: number, b: number, c: number): number {
  let value =
    Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 2246822519);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}
