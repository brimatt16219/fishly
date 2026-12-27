import { blank, fill, type Sprite } from '../ui/pixelArt';
import { PAPER } from './trayPicture';

/** The two kinds of map that go together on Captain Maybury's table, and how their corners are drawn. */

const [SHEET, WORN, INK, SEA, LAND, RED] = [1, 2, 3, 4, 5, 6] as const;
type At = readonly [number, number];

/** What is drawn on a map, in its own pixels. */
interface Drawing {
  /** Heaps of round islands, by their middles and how wide they are. */
  isles: readonly (readonly [number, number, number])[];
  /** The way there, in dashes, from one leg to the next, to a cross. */
  way: readonly At[];
  cross: At;
  /** Which way is up: an arrow, in a corner that has room for one. */
  up: At;
}

export interface MapSheet extends Drawing {
  /** Interface pixels along a corner of it, and how many of them lie side by side. */
  side: number;
  columns: number;
  /** What each place on the table is called, along the top first. As many as the map has corners. */
  places: readonly string[];
  colors: readonly string[];
}

export const PLAIN_SHEET: MapSheet = {
  side: 40,
  columns: 2,
  places: ['top left', 'top right', 'bottom left', 'bottom right'],
  colors: PAPER,
  isles: [
    [20, 18, 13],
    [31, 26, 9],
    [61, 20, 10],
    [16, 58, 9],
    [57, 57, 15],
    [68, 48, 8],
  ],
  way: [
    [24, 22],
    [38, 34],
    [30, 46],
    [40, 52],
    [54, 60],
  ],
  cross: [56, 62],
  up: [70, 4],
};

/**
 * The map to Enough: gold leaf, and bent like a carpenter's square, which gives it a fifth
 * corner. There is one island on it, and the haze about that is drawn as sea.
 */
export const GOLD_SHEET: MapSheet = {
  side: 32,
  columns: 3,
  places: ['top left', 'top middle', 'top right', 'bottom left', 'bottom middle'],
  colors: ['', '#f2c14e', '#d8a63a', '#5f3f28', '#ffe9a8', '#b87c30', '#3a5ca8'],
  isles: [
    [77, 15, 9],
    [70, 20, 7],
    [84, 20, 6],
  ],
  way: [
    [12, 54],
    [22, 44],
    [40, 52],
    [46, 34],
    [34, 20],
    [52, 12],
    [68, 16],
  ],
  cross: [77, 16],
  up: [8, 6],
};

/** The whole map, which is the same for everybody: only its cross knows where it leads, and that is on the chart. */
export function wholeMap({ side, columns, places, isles, way, cross, up }: MapSheet): Sprite {
  const [width, height] = [side * columns, side * Math.ceil(places.length / columns)];
  const map = blank(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const on = (more: number): boolean =>
        isles.some(([ix, iy, wide]) => (x - ix) ** 2 + (y - iy) ** 2 < (wide + more) ** 2 / 1.4);
      const isWorn = (x * 7 + y * 13) % 41 === 0;
      fill(map, x, y, 1, 1, on(0) ? LAND : on(1.6) ? INK : on(5) ? SEA : isWorn ? WORN : SHEET);
    }
  }
  let count = 0;
  for (let i = 1; i < way.length; i++) {
    const [[x0, y0], [x1, y1]] = [way[i - 1] ?? cross, way[i] ?? cross];
    const many = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k < many; k++) {
      if (count++ % 5 > 2) continue;
      const [x, y] = [x0 + ((x1 - x0) * k) / many, y0 + ((y1 - y0) * k) / many];
      fill(map, Math.round(x), Math.round(y), 2, 2, INK);
    }
  }
  const [crossX, crossY] = cross;
  for (let i = -4; i <= 4; i++) {
    fill(map, crossX + i, crossY + i, 2, 2, RED);
    fill(map, crossX + i, crossY - i, 2, 2, RED);
  }
  const [upX, upY] = up;
  for (let i = 0; i < 5; i++) fill(map, upX - i, upY + i, 1 + i * 2, 1, INK);
  fill(map, upX - 1, upY + 5, 3, 7, INK);
  return map;
}

/** One corner of it, turned by so many quarters: pixel by pixel, so that none falls between two. */
export function cornerPicture(
  map: Sprite,
  { side, columns }: MapSheet,
  corner: number,
  turns: number,
): Sprite {
  const piece = blank(side, side);
  const [left, top] = [(corner % columns) * side, Math.floor(corner / columns) * side];
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      let [fx, fy] = [x, y];
      for (let i = 0; i < turns; i++) [fx, fy] = [fy, side - 1 - fx];
      piece.cells[y * side + x] = map.cells[(top + fy) * map.width + left + fx] ?? 0;
    }
  }
  return piece;
}
