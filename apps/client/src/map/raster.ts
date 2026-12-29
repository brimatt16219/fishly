import type { Sprite } from '../ui/pixelArt';
import type { Pixel } from './view';

/** Shapes drawn into a picture by whole pixels: those whose middle a shape covers are its own. */

/** Fills an outline. `points` are x and y turn about, in pixels of the picture. */
export function fillShape(
  { width, height, cells }: Sprite,
  points: ArrayLike<number>,
  colour: number,
): void {
  const count = points.length;
  let low = Number.POSITIVE_INFINITY;
  let high = Number.NEGATIVE_INFINITY;
  for (let i = 1; i < count; i += 2) {
    const y = points[i] ?? 0;
    if (y < low) low = y;
    if (y > high) high = y;
  }
  const last = Math.min(height - 1, Math.ceil(high - 0.5) - 1);
  const crossings: number[] = [];
  for (let row = Math.max(0, Math.ceil(low - 0.5)); row <= last; row++) {
    const y = row + 0.5;
    crossings.length = 0;
    let [fromX, fromY] = [points[count - 2] ?? 0, points[count - 1] ?? 0];
    for (let i = 0; i < count; i += 2) {
      const [toX, toY] = [points[i] ?? 0, points[i + 1] ?? 0];
      if (fromY <= y !== toY <= y) {
        crossings.push(fromX + ((y - fromY) / (toY - fromY)) * (toX - fromX));
      }
      fromX = toX;
      fromY = toY;
    }
    crossings.sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const from = Math.max(0, Math.ceil((crossings[i] ?? 0) - 0.5));
      const to = Math.min(width, Math.ceil((crossings[i + 1] ?? 0) - 0.5));
      if (to > from) cells.fill(colour, row * width + from, row * width + to);
    }
  }
}

/** Draws a line a pixel wide round an outline. */
export function lineRound(
  { width, height, cells }: Sprite,
  points: ArrayLike<number>,
  colour: number,
): void {
  const count = points.length;
  let [x, y] = [Math.floor(points[count - 2] ?? 0), Math.floor(points[count - 1] ?? 0)];
  for (let i = 0; i < count; i += 2) {
    const [toX, toY] = [Math.floor(points[i] ?? 0), Math.floor(points[i + 1] ?? 0)];
    const [across, down] = [Math.abs(toX - x), Math.abs(toY - y)];
    const [stepX, stepY] = [Math.sign(toX - x), Math.sign(toY - y)];
    let off = across - down;
    for (let left = across + down; left >= 0; left--) {
      if (x >= 0 && y >= 0 && x < width && y < height) cells[y * width + x] = colour;
      if (x === toX && y === toY) break;
      const twice = 2 * off;
      if (twice > -down) {
        off -= down;
        x += stepX;
      }
      if (twice < across) {
        off += across;
        y += stepY;
      }
    }
  }
}

/** A round thing with a rim, such as a tree from above. Too small for a rim it is only its fill. */
export function fillRound(
  { width, height, cells }: Sprite,
  { x, y }: Pixel,
  radius: number,
  fill: number,
  rim: number,
): void {
  const reach = Math.ceil(radius);
  const [midX, midY] = [Math.floor(x), Math.floor(y)];
  const inside = (dx: number, dy: number): boolean => dx * dx + dy * dy < radius * radius;
  for (let dy = -reach; dy <= reach; dy++) {
    const atY = midY + dy;
    if (atY < 0 || atY >= height) continue;
    for (let dx = -reach; dx <= reach; dx++) {
      const atX = midX + dx;
      if (atX < 0 || atX >= width || !inside(dx, dy)) continue;
      const isRim =
        radius > 2 &&
        !(inside(dx - 1, dy) && inside(dx + 1, dy) && inside(dx, dy - 1) && inside(dx, dy + 1));
      cells[atY * width + atX] = isRim ? rim : fill;
    }
  }
}

/** Steps along a side and a corner, by which how far off something is is counted. */
const [SIDE, CORNER] = [10, 14];

/**
 * How far each pixel is from the nearest with any colour, in tenths of a pixel, and never more
 * than `most`. Counted from pixel to pixel in two passes, however much land there is. It has a
 * rim of a pixel round it, so that no step has to ask where the picture ends: the pixel at
 * `x, y` is number `(y + 1) * (width + 2) + x + 1`.
 */
export function farFrom({ width, height, cells }: Sprite, most: number): Uint16Array {
  const wide = width + 2;
  const far = new Uint16Array(wide * (height + 2)).fill(most);
  for (let y = 0; y < height; y++) {
    const [from, to] = [y * width, (y + 1) * wide + 1];
    for (let x = 0; x < width; x++) if (cells[from + x] !== 0) far[to + x] = 0;
  }
  /** Lowers a pixel to what it is by way of the four before it, those above or those below. */
  const lower = (cell: number, by: 1 | -1): void => {
    const now = far[cell] as number;
    if (now === 0) return;
    const line = cell - by * wide;
    const side = Math.min(far[cell - by] as number, far[line] as number) + SIDE;
    const corner = Math.min(far[line - by] as number, far[line + by] as number) + CORNER;
    const least = side < corner ? side : corner;
    if (least < now) far[cell] = least;
  };
  for (let y = 1; y <= height; y++) {
    for (let x = 1; x <= width; x++) lower(y * wide + x, 1);
  }
  for (let y = height; y > 0; y--) {
    for (let x = width; x > 0; x--) lower(y * wide + x, -1);
  }
  return far;
}
