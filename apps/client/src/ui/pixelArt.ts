/**
 * Small pictures for the interface, built in code as grids of colour numbers
 * and painted with every interface pixel a whole number of screen pixels.
 */

/** A grid of colour numbers. 0 is empty. */
export interface Sprite {
  width: number;
  height: number;
  cells: Uint8Array;
}

export function blank(width: number, height: number): Sprite {
  return { width, height, cells: new Uint8Array(width * height) };
}

function cellAt(sprite: Sprite, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= sprite.width || y >= sprite.height) return 0;
  return sprite.cells[y * sprite.width + x] ?? 0;
}

/** Fills a box with one colour. Parts outside the sprite are ignored. */
export function fill(
  target: Sprite,
  left: number,
  top: number,
  width: number,
  height: number,
  colour: number,
): Sprite {
  const x0 = Math.max(0, left);
  const x1 = Math.min(target.width, left + width);
  for (let y = Math.max(0, top); y < Math.min(target.height, top + height); y++) {
    if (x1 > x0) target.cells.fill(colour, y * target.width + x0, y * target.width + x1);
  }
  return target;
}

/** A filled circle `size` pixels across, with a one-pixel rim in another colour. */
export function disc(size: number, fill: number, edge: number): Sprite {
  const sprite = blank(size, size);
  const centre = (size - 1) / 2;
  const inside = (x: number, y: number): boolean =>
    x >= 0 &&
    y >= 0 &&
    x < size &&
    y < size &&
    (x - centre) ** 2 + (y - centre) ** 2 < (size / 2) ** 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!inside(x, y)) continue;
      const onRim =
        !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      sprite.cells[y * size + x] = onRim ? edge : fill;
    }
  }
  return sprite;
}

/** Lays one sprite over another. Empty cells of the top one leave the bottom showing. */
export function overlay(target: Sprite, top: Sprite, left: number, upper: number): Sprite {
  for (let y = 0; y < top.height; y++) {
    for (let x = 0; x < top.width; x++) {
      const colour = cellAt(top, x, y);
      const tx = x + left;
      const ty = y + upper;
      if (colour === 0 || tx < 0 || ty < 0 || tx >= target.width || ty >= target.height) continue;
      target.cells[ty * target.width + tx] = colour;
    }
  }
  return target;
}

/**
 * Draws a shape given as rows of text, where `#` is a filled pixel, in the
 * middle of a sprite. `flip` mirrors it left to right.
 */
export function stamp(
  target: Sprite,
  rows: readonly string[],
  colour: number,
  flip = false,
): Sprite {
  const height = rows.length;
  const width = Math.max(0, ...rows.map((row) => row.length));
  const shape = blank(width, height);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '#') shape.cells[y * width + (flip ? width - 1 - x : x)] = colour;
    }
  });
  return overlay(
    target,
    shape,
    Math.floor((target.width - width) / 2),
    Math.floor((target.height - height) / 2),
  );
}

/**
 * Paints a sprite onto a canvas. Each interface pixel becomes a square of
 * `pixel` screen pixels, and the canvas is laid out at exactly that size, so
 * the browser never stretches it.
 */
export function paint(
  canvas: HTMLCanvasElement,
  sprite: Sprite,
  palette: readonly string[],
  pixel: number,
  devicePixelRatio: number,
): void {
  canvas.width = sprite.width * pixel;
  canvas.height = sprite.height * pixel;
  canvas.style.width = `${canvas.width / devicePixelRatio}px`;
  canvas.style.height = `${canvas.height / devicePixelRatio}px`;
  // Kept in the processor's memory: small as they are they gain nothing from the graphics card, and
  // reading one back from there waits until all else is drawn, seconds long while the world is loading.
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  // Neighbours of one colour in a row are painted as a single strip.
  for (let y = 0; y < sprite.height; y++) {
    let x = 0;
    while (x < sprite.width) {
      const cell = cellAt(sprite, x, y);
      let end = x + 1;
      while (end < sprite.width && cellAt(sprite, end, y) === cell) end++;
      const colour = palette[cell];
      if (colour) {
        context.fillStyle = colour;
        context.fillRect(x * pixel, y * pixel, (end - x) * pixel, pixel);
      }
      x = end;
    }
  }
}
