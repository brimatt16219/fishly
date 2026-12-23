import { createRandom } from '../util/random';

/**
 * The clouds that Skyglass Flats mirrors, as one picture that repeats: drawn here
 * pixel by pixel, so that each stays crisp however it drifts. They lie as water
 * shows them, upside down: flat along the top and piled up below.
 */

/** Pixels along each side of the picture. It meets itself at every edge. */
export const CLOUDS_SIZE = 512;

/** The shades of a cloud: its lit side, its middle, and the flat side in the shade. */
export type CloudShade = 0 | 1 | 2;

export interface CloudPixels {
  /** For each pixel, how clear a sky it still shows in, from 0, none, to 255, all but the clearest. */
  there: Uint8Array;
  shade: Uint8Array;
}

interface Puff {
  x: number;
  y: number;
  radius: number;
}

/** The cloudiest skies have the last of these too, and the clearest only the first. */
const CLOUDS = 46;

/** Paints them all. The same every time. */
export function paintClouds(size = CLOUDS_SIZE): CloudPixels {
  const there = new Uint8Array(size * size);
  const shade = new Uint8Array(size * size);
  const random = createRandom(23);
  for (let i = 0; i < CLOUDS; i++) {
    const wide = 18 + random() ** 1.6 * 74;
    const x = random() * size;
    // Spread over the picture, so that none piles up on another, and in no rows.
    const y = ((i * 0.618) % 1) * size + (random() - 0.5) * 14;
    const puffs: Puff[] = [];
    const count = 4 + Math.floor(wide / 9);
    for (let k = 0; k < count; k++) {
      const along = (k + 0.5) / count - 0.5;
      // Tallest somewhere near the middle, and never even.
      const tall = Math.sqrt(1 - (along * 1.9) ** 2) * (0.6 + random() * 0.5);
      const radius = Math.max(2.5, wide * 0.2 * tall);
      puffs.push({ x: x + along * wide * 1.15, y: y + radius * 0.55, radius });
    }
    const level = Math.round(255 * (1 - i / CLOUDS));
    paintOne(puffs, y, level, size, there, shade);
  }
  return { there, shade };
}

function paintOne(
  puffs: readonly Puff[],
  top: number,
  level: number,
  size: number,
  there: Uint8Array,
  shade: Uint8Array,
): void {
  const reach = Math.max(...puffs.map(({ radius }) => radius)) * 2 + 2;
  const from = Math.floor(Math.min(...puffs.map(({ x, radius }) => x - radius)));
  const to = Math.ceil(Math.max(...puffs.map(({ x, radius }) => x + radius)));
  for (let py = Math.floor(top); py < top + reach; py++) {
    for (let px = from; px <= to; px++) {
      const over = puffs.filter(({ x, y, radius }) => Math.hypot(px - x, py - y) <= radius);
      if (over.length === 0) continue;
      // Lit where a puff faces down the picture, which is up in the sky.
      const facing = Math.max(...over.map(({ y, radius }) => (py - y) / radius));
      const tone: CloudShade = facing > 0.35 ? 0 : facing > -0.25 ? 1 : 2;
      const at = (((py % size) + size) % size) * size + (((px % size) + size) % size);
      if (level <= (there[at] ?? 0)) continue;
      there[at] = level;
      shade[at] = tone;
    }
  }
}
