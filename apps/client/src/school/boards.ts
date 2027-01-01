import type { SchoolRules } from '@fishly/content';
import { SIGN_SIDE, SKY_SIDE, type Sky, type Star } from '@fishly/shared';

/**
 * The boards of the castle school in pixels: a sign of nine points, the kettle on its fire and a
 * night of stars. Each is drawn into a list of inks, a letter to a pixel, so that nothing of it is
 * ever smooth.
 */
export const BOARD = 96;
export type Ink = number;
export const INKS = [
  0x161c38, 0x222c58, 0x3c4c8c, 0x8ca0e0, 0xffffff, 0xffd870, 0xe88c3c, 0x9cf4e4, 0xe85c4c,
  0x5c4458, 0xb4824c, 0x7cc46c,
] as const;
const [BACK, SOFT, DIM, PALE, WHITE, GOLD, FIRE, GLOW, RED, IRON, COPPER, GREEN] = INKS.map(
  (_, i) => i,
) as [Ink, Ink, Ink, Ink, Ink, Ink, Ink, Ink, Ink, Ink, Ink, Ink];

export interface Drawing {
  readonly side: number;
  readonly inks: Uint8Array;
}
const blank = (): Drawing => ({ side: BOARD, inks: new Uint8Array(BOARD * BOARD).fill(BACK) });

function dot({ side, inks }: Drawing, x: number, y: number, ink: Ink): void {
  if (x >= 0 && y >= 0 && x < side && y < side) inks[y * side + x] = ink;
}
function box(on: Drawing, x: number, y: number, wide: number, high: number, ink: Ink): void {
  for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) dot(on, x + i, y + j, ink);
}
/** A line of whole pixels, two wide. */
function line(on: Drawing, from: Star, to: Star, ink: Ink): void {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(from[0] + (dx * i) / steps);
    const y = Math.round(from[1] + (dy * i) / steps);
    box(on, x, y, 2, 2, ink);
  }
}
/** A plus of light, larger for whatever is chosen. */
function spark(on: Drawing, [x, y]: Star, reach: number, ink: Ink): void {
  box(on, x - reach, y, reach * 2 + 2, 2, ink);
  box(on, x, y - reach, 2, reach * 2 + 2, ink);
}

// ------------------------------------------------------------------ signs

/** Where a point of the sign lies on the board. */
export const signSpot = (point: number): Star => [
  19 + (point % SIGN_SIDE) * 28,
  19 + Math.floor(point / SIGN_SIDE) * 28,
];

/** `path`: what is drawn so far, or what is shown. `isShown` is while the board shows it. */
export function signBoard(path: readonly number[], isShown: boolean): Drawing {
  const on = blank();
  box(on, 4, 4, BOARD - 8, BOARD - 8, SOFT);
  path.forEach((point, i) => {
    const next = path[i + 1];
    if (next !== undefined) line(on, signSpot(point), signSpot(next), isShown ? GOLD : GLOW);
  });
  for (let point = 0; point < SIGN_SIDE * SIGN_SIDE; point++) {
    const [x, y] = signSpot(point);
    const isOn = path.includes(point);
    box(on, x - 3, y - 3, 8, 8, isOn ? (isShown ? GOLD : GLOW) : DIM);
    box(on, x - 1, y - 1, 4, 4, isOn ? WHITE : PALE);
  }
  const first = path[0];
  if (first !== undefined) {
    // The first point has a frame: a sign has a beginning.
    const [x, y] = signSpot(first);
    for (const [dx, dy, wide, high] of [
      [-6, -6, 14, 2],
      [-6, 6, 14, 2],
      [-6, -6, 2, 14],
      [6, -6, 2, 14],
    ] as const) {
      box(on, x + dx, y + dy, wide, high, WHITE);
    }
  }
  return on;
}

// ------------------------------------------------------------------ the kettle

/** The gauge beside the kettle: how high up a heat is drawn on it. */
const GAUGE = { x: 76, y: 10, wide: 10, high: 76 } as const;
const onGauge = (heat: number): number =>
  GAUGE.y + GAUGE.high - Math.round(Math.min(1, Math.max(0, heat)) * GAUGE.high);

export function kettleBoard(
  { band }: SchoolRules['kettle']['pours'][number],
  heat: number,
  { lit, seconds }: { lit: boolean; seconds: number },
): Drawing {
  const on = blank();
  box(on, 0, 84, BOARD, 12, IRON);
  const beat = Math.floor(seconds * 6);
  if (lit) {
    for (let i = 0; i < 7; i++) {
      const high = 6 + ((beat * 5 + i * 7) % 8);
      box(on, 16 + i * 6, 84 - high, 4, high, i % 2 ? GOLD : FIRE);
    }
  } else box(on, 16, 81, 40, 3, IRON);
  // The kettle, on a chain, with what is in it over its rim.
  box(on, 35, 0, 2, 22, IRON);
  box(on, 18, 38, 36, 26, COPPER);
  box(on, 14, 42, 44, 16, COPPER);
  box(on, 16, 34, 40, 4, IRON);
  box(on, 18, 42, 4, 14, GOLD);
  const isRight = heat >= band[0] && heat <= band[1];
  const brew = heat > band[1] ? RED : isRight ? GREEN : GLOW;
  box(on, 20, 31, 32, 4, brew);
  for (let i = 0; i < Math.round(heat * 9); i++) {
    const y = 29 - ((beat * 2 + i * 9) % 24);
    box(on, 20 + ((i * 11) % 30), y, 3, 3, brew);
  }
  box(on, GAUGE.x - 2, GAUGE.y - 2, GAUGE.wide + 4, GAUGE.high + 4, IRON);
  box(on, GAUGE.x, GAUGE.y, GAUGE.wide, GAUGE.high, SOFT);
  box(on, GAUGE.x, onGauge(band[1]), GAUGE.wide, onGauge(band[0]) - onGauge(band[1]), GREEN);
  const level = onGauge(heat);
  box(on, GAUGE.x + 3, level, 4, GAUGE.y + GAUGE.high - level, FIRE);
  box(on, GAUGE.x - 4, level - 1, GAUGE.wide + 8, 2, WHITE);
  return on;
}

// ------------------------------------------------------------------ the stars

const STEP = 7;
/** Where a star lies on the board. */
export const starSpot = ([x, y]: Star): Star => [5 + x * STEP, 5 + y * STEP];

export function skyBoard({ stars }: Sky, path: readonly number[], seconds: number): Drawing {
  const on = blank();
  path.forEach((star, i) => {
    const [from, to] = [stars[star], stars[path[i + 1] ?? -1]];
    if (from && to) line(on, starSpot(from), starSpot(to), GLOW);
  });
  stars.forEach((star, i) => {
    const isOn = path.includes(i);
    const twinkles = (Math.floor(seconds * 2) + i * 3) % 7 === 0;
    spark(on, starSpot(star), isOn ? 3 : twinkles ? 1 : 2, isOn ? GOLD : WHITE);
  });
  return on;
}

/** The picture as the book has it, with its lines. */
export function pictureBoard({ picture }: Sky): Drawing {
  const on = blank();
  box(on, 0, 0, BOARD, BOARD, SOFT);
  picture.forEach((star, i) => {
    const next = picture[i + 1];
    if (next) line(on, starSpot(star), starSpot(next), PALE);
  });
  for (const star of picture) spark(on, starSpot(star), 2, GOLD);
  return on;
}

/** What of a board lies nearest to a spot on it, within a thumb's reach. */
export function nearestOn(
  spots: readonly Star[],
  x: number,
  y: number,
  reach: number,
): number | undefined {
  let best: number | undefined;
  let least = reach;
  spots.forEach((spot, i) => {
    const away = Math.hypot(spot[0] + 1 - x, spot[1] + 1 - y);
    if (away > least) return;
    least = away;
    best = i;
  });
  return best;
}

/** Puts a drawing onto a canvas in whole pixels. */
export function showBoard(canvas: HTMLCanvasElement, { side, inks }: Drawing, scale: number): void {
  if (canvas.width !== side) {
    canvas.width = side;
    canvas.height = side;
  }
  canvas.style.width = `${side * scale}px`;
  canvas.style.height = `${side * scale}px`;
  const image = new ImageData(side, side);
  inks.forEach((ink, i) => {
    const color = INKS[ink] ?? 0;
    image.data.set([color >> 16, (color >> 8) & 255, color & 255, 255], i * 4);
  });
  canvas.getContext('2d', { willReadFrequently: true })?.putImageData(image, 0, 0);
}
