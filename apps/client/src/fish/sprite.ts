/**
 * Turns a small picture of a 3D model into a pixel-art sprite: every pixel is
 * either fully there or not, and a one-pixel dark outline runs round it.
 */

/**
 * A pixel less solid than this, but still part of the model, is of a see-through
 * fish: whatever is behind the sprite shows through it, evenly.
 */
const SOLID_FROM = 230;
const SEEN_THROUGH = 168;

/** The renderer hands back linear light; screens want the sRGB curve. */
const TO_SCREEN = new Uint8ClampedArray(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  TO_SCREEN[i] = Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055));
}

export type Rgb = readonly [red: number, green: number, blue: number];

/**
 * @param source RGBA bytes in linear light, `width * height * 4` long.
 * @param bottomUp True if the first row of `source` is the bottom of the picture.
 * @returns RGBA bytes ready for a canvas, top row first.
 */
export function finishSprite(
  source: ArrayLike<number>,
  width: number,
  height: number,
  bottomUp: boolean,
  outline: Rgb,
): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(width * height * 4);
  const solid = new Uint8Array(width * height);

  for (let y = 0; y < height; y++) {
    const sourceRow = bottomUp ? height - 1 - y : y;
    for (let x = 0; x < width; x++) {
      const from = (sourceRow * width + x) * 4;
      const solidness = source[from + 3] ?? 0;
      if (solidness < 128) continue;
      const to = (y * width + x) * 4;
      out[to] = TO_SCREEN[source[from] ?? 0] ?? 0;
      out[to + 1] = TO_SCREEN[source[from + 1] ?? 0] ?? 0;
      out[to + 2] = TO_SCREEN[source[from + 2] ?? 0] ?? 0;
      out[to + 3] = solidness < SOLID_FROM ? SEEN_THROUGH : 255;
      solid[y * width + x] = 1;
    }
  }

  // Any empty pixel that touches the model becomes outline.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      if (solid[index]) continue;
      const touches =
        (x > 0 && solid[index - 1]) ||
        (x < width - 1 && solid[index + 1]) ||
        (y > 0 && solid[index - width]) ||
        (y < height - 1 && solid[index + width]);
      if (!touches) continue;
      const to = index * 4;
      out[to] = outline[0];
      out[to + 1] = outline[1];
      out[to + 2] = outline[2];
      out[to + 3] = 255;
    }
  }
  return out;
}

/**
 * A sprite as a silhouette: its shape alone, filled with `body`, with a
 * one-pixel rim of `rim` wherever it meets empty space. For the book, which
 * shows the shape of a fish not yet caught but nothing of its colours.
 */
export function silhouette(
  sprite: ArrayLike<number>,
  width: number,
  height: number,
  body: Rgb,
  rim: Rgb,
): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(width * height * 4);
  const solid = (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < width && y < height && (sprite[(y * width + x) * 4 + 3] ?? 0) > 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!solid(x, y)) continue;
      const edge = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1);
      const color = edge ? rim : body;
      const to = (y * width + x) * 4;
      out[to] = color[0];
      out[to + 1] = color[1];
      out[to + 2] = color[2];
      out[to + 3] = 255;
    }
  }
  return out;
}
