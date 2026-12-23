import { chooseInterfacePixel } from '../render/resolution';
import { drawnWith, GEAR_COLORS } from './gearIcons';
import { paint, type Sprite } from './pixelArt';

/**
 * The arrows that point the way: a large one over a place to go to, or at the
 * edge of the screen while that place is out of view, and a small one beside
 * the name of an island. The browser never turns them, which would smear their
 * pixels: each is one of eight drawings, whichever is nearest to the way it
 * points. Two are drawn by hand and the other six are those two mirrored.
 */

/** Ways to point, an eighth of a turn apart: 0 is down the screen, 2 to its right, 4 up. */
export const WAYS = 8;

/** Straight down, and down to the right. */
type Drawings = readonly [readonly string[], readonly string[]];

const LARGE: Drawings = [
  [
    '...#####...',
    '...#####...',
    '...#####...',
    '...#####...',
    '###########',
    '###########',
    '.#########.',
    '..#######..',
    '...#####...',
    '....###....',
    '.....#.....',
  ],
  [
    '..#........',
    '.###.......',
    '#####......',
    '.#####....#',
    '..#####..##',
    '...########',
    '....#######',
    '.....######',
    '.....######',
    '....#######',
    '...########',
  ],
];

const SMALL: Drawings = [
  ['..###..', '..###..', '..###..', '#######', '.#####.', '..###..', '...#...'],
  ['.#.....', '###....', '.###..#', '..#####', '...####', '...####', '..#####'],
];

const upsideDown = (rows: readonly string[]): string[] => [...rows].reverse();
const mirrored = (rows: readonly string[]): string[] =>
  rows.map((row) => [...row].reverse().join(''));
/** With its rows for columns, so that what pointed down points right. */
const onItsSide = (rows: readonly string[]): string[] =>
  rows.map((_, x) => rows.map((row) => row[x] ?? '.').join(''));

function drawing([down, downRight]: Drawings, way: number): readonly string[] {
  switch (way) {
    case 0:
      return down;
    case 1:
      return downRight;
    case 2:
      return onItsSide(down);
    case 3:
      return upsideDown(downRight);
    case 4:
      return upsideDown(down);
    case 5:
      return mirrored(upsideDown(downRight));
    case 6:
      return mirrored(onItsSide(down));
    default:
      return mirrored(downRight);
  }
}

/** Gold, bright where it faces up or left and darker where it faces down or right. */
function lit(rows: readonly string[]): string[] {
  const filled = (x: number, y: number): boolean => rows[y]?.[x] === '#';
  return rows.map((row, y) =>
    [...row]
      .map((_, x) => {
        if (!filled(x, y)) return '.';
        if (!filled(x, y + 1) || !filled(x + 1, y)) return 'o';
        return !filled(x, y - 1) || !filled(x - 1, y) ? 'w' : 'y';
      })
      .join(''),
  );
}

export const largeArrow = (way: number): Sprite => drawnWith(lit(drawing(LARGE, way)), 'k');

export const smallArrow = (way: number): Sprite =>
  drawnWith(
    drawing(SMALL, way).map((row) => row.replaceAll('#', 'y')),
    'k',
  );

/** The way nearest to a line across the screen that goes so far right and so far down. */
export function wayOf(right: number, down: number): number {
  const eighths = Math.round((Math.atan2(right, down) / (Math.PI * 2)) * WAYS);
  return (eighths + WAYS) % WAYS;
}

/** One pixel's step along a way: how far right, and how far down. */
export function stepOf(way: number): { right: number; down: number } {
  const turn = (way / WAYS) * Math.PI * 2;
  return { right: Math.round(Math.sin(turn)), down: Math.round(Math.cos(turn)) };
}

/** An arrow on the page. It is painted again only when it points another way or the screen changes. */
export class Arrow {
  readonly canvas = document.createElement('canvas');
  private readonly draw: (way: number) => Sprite;
  private way = -1;
  private ratio = 0;

  constructor(draw: (way: number) => Sprite) {
    this.draw = draw;
    this.canvas.setAttribute('aria-hidden', 'true');
  }

  /** CSS pixels across one of its own pixels. */
  get pixel(): number {
    const ratio = window.devicePixelRatio;
    return chooseInterfacePixel(ratio) / ratio;
  }

  point(way: number): void {
    const ratio = window.devicePixelRatio;
    if (way === this.way && ratio === this.ratio) return;
    this.way = way;
    this.ratio = ratio;
    paint(this.canvas, this.draw(way), GEAR_COLORS, chooseInterfacePixel(ratio), ratio);
  }
}
