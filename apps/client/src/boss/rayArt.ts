import { BLUE, CREAM, DARK, GOLD, GREEN, MUTED, NAVY, SHADE, VIOLET } from '../ui/palette';
import { blank, fill, overlay, type Sprite, stamp } from '../ui/pixelArt';
import type { BossArt } from './BossHud';
import { drawPhases } from './drawLine';

/** What everybody pulls against: a ray from above. */
const RAY = [
  '..#.#..',
  '..###..',
  '.#####.',
  '#######',
  '#.###.#',
  '...#...',
  '...#...',
  '....#..',
] as const;

/** Long swell, a cloud with a bolt in it, and rain that falls up. */
const PHASES = [
  [
    '.........',
    '.........',
    '.##...##.',
    '#..#.#..#',
    '....#....',
    '.........',
    '.##...##.',
    '#..#.#..#',
    '....#....',
  ],
  [
    '...###...',
    '.######..',
    '#########',
    '#########',
    '....##...',
    '...##....',
    '..#####..',
    '....##...',
    '...#.....',
  ],
  [
    '.#.....#.',
    '###...###',
    '.#..#..#.',
    '.#.###.#.',
    '....#....',
    '.#..#..#.',
    '###...###',
    '.#.....#.',
    '.#.....#.',
  ],
] as const;
const DONE = [
  '.........',
  '.#.....#.',
  '..#...#..',
  '...#.#...',
  '....#....',
  '...#.#...',
  '..#...#..',
  '.#.....#.',
  '.........',
] as const;

const shape = (rows: readonly string[], colour: number): Sprite =>
  stamp(blank(rows[0]?.length ?? 0, rows.length), rows, colour);

/** How high the sea stands in a stretch of it, from storm to dead calm. */
const SWELL = [0, 2, 4, 5, 4, 2] as const;

/** A sea that goes flat, piece by piece, as the storm is fished down, over a thin bar. */
export function drawGlass(share: number): Sprite {
  const width = 38;
  const sprite = blank(width, 15);
  for (let x = 0; x < width; x++) {
    const isCalm = x < Math.min(1, share) * width;
    const up = isCalm ? 0 : (SWELL[x % SWELL.length] ?? 0);
    fill(sprite, x, 7 - up, 1, 2 + up, share >= 1 ? CREAM : isCalm ? BLUE : MUTED);
    if (!isCalm) fill(sprite, x, 7 - up, 1, 1, CREAM);
  }
  fill(sprite, 0, 10, width, 5, DARK);
  fill(sprite, 1, 11, width - 2, 3, NAVY);
  fill(sprite, 1, 11, Math.round(Math.min(1, share) * (width - 2)), 3, share >= 1 ? GOLD : BLUE);
  return sprite;
}

export const RAY_ART: BossArt = {
  pulled: RAY,
  strength: (width, phase, strength, tired) =>
    drawPhases(width, phase, strength, tired, {
      icons: PHASES,
      done: DONE,
      colours: [BLUE, VIOLET, GREEN],
      shows: SHADE,
    }),
  stir: drawGlass,
};

/** For the book: its three weathers, or their outlines alone until it has flown home. */
export function drawWeathers(met: boolean): Sprite {
  const each = 12;
  const sprite = blank(PHASES.length * each + 1, 13);
  PHASES.forEach((rows, i) => {
    fill(sprite, 1 + i * each, 1, 11, 11, DARK);
    fill(sprite, 2 + i * each, 2, 9, 9, met ? NAVY : DARK);
    overlay(sprite, shape(rows, met ? (i === 2 ? GOLD : CREAM) : NAVY), 2 + i * each, 2);
  });
  return sprite;
}
