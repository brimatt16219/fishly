import {
  BLUE,
  CREAM,
  DARK,
  GOLD,
  GREEN,
  LIFT,
  MUTED,
  NAVY,
  ORANGE,
  SHADE,
  VIOLET,
} from '../ui/palette';
import { blank, fill, overlay, type Sprite, stamp } from '../ui/pixelArt';
import type { BossArt } from './BossHud';
import { drawPhases } from './drawLine';

/** What everybody pulls against: a fish seen from the front, that would rather not. */
const FISH = [
  '...#...',
  '..###..',
  '.#####.',
  '##.#.##',
  '#######',
  '##...##',
  '.#####.',
  '..#.#..',
] as const;

/** A float that dips, a fish that comes up, one line in many hands, and a hook. */
const PHASES = [
  [
    '....#....',
    '....#....',
    '...###...',
    '..#####..',
    '..#...#..',
    '..#####..',
    '...###...',
    '##.....##',
    '..#####..',
  ],
  [
    '....#....',
    '...###...',
    '..#####..',
    '..#.#.#..',
    '..#####..',
    '...###...',
    '...###...',
    '....#....',
    '..##.##..',
  ],
  [
    '.........',
    '.#..#..#.',
    '##.##.##.',
    '#########',
    '.#..#..#.',
    '.#..#..#.',
    '##.##.##.',
    '#..#..#..',
    '.........',
  ],
  [
    '.....###.',
    '.....#.#.',
    '.....###.',
    '......#..',
    '.#....#..',
    '###...#..',
    '.#....#..',
    '.##..##..',
    '..####...',
  ],
] as const;
const DONE = [
  '.........',
  '.......##',
  '......##.',
  '#....##..',
  '##..##...',
  '.####....',
  '..##.....',
  '.........',
  '.........',
] as const;

const shape = (rows: readonly string[], colour: number): Sprite =>
  stamp(blank(rows[0]?.length ?? 0, rows.length), rows, colour);

/** A rod that dips lower and lower over a thin bar, for how near the next bite is. */
export function drawDips(share: number): Sprite {
  const width = 50;
  const sprite = blank(width, 19);
  const done = Math.min(1, Math.max(0, share));
  // The rod is one line that bends; from its tip hangs the float.
  let tip = 0;
  for (let x = 0; x < 34; x++) {
    const y = Math.round(9 - x * 0.24 + done * (x / 34) ** 2 * 11);
    fill(sprite, 2 + x, Math.min(10, y), 2, 2, CREAM);
    tip = Math.min(10, y);
  }
  fill(sprite, 2, 8, 7, 4, ORANGE);
  fill(sprite, 36, tip + 1, 1, 11 - tip, MUTED);
  fill(sprite, 35, 10, 3, 3, done >= 1 ? GOLD : ORANGE);
  fill(sprite, 0, 14, width, 5, DARK);
  fill(sprite, 1, 15, width - 2, 3, NAVY);
  fill(sprite, 1, 15, Math.round(done * (width - 2)), 3, done >= 1 ? GOLD : BLUE);
  return sprite;
}

/** His eye, shut, and then open a little further with each step. */
const LIDS = [
  ['.........', '.........', '#.......#', '.##...##.', '...###...'],
  ['.........', '..#####..', '##.###.##', '.##...##.', '...###...'],
  ['..#####..', '##.....##', '#..###..#', '##.###.##', '..#####..'],
] as const;

/** How near he is to waking: an eye, and a bar that fills as it gets louder. */
export function drawWaking(width: number, share: number): Sprite {
  const sprite = blank(width, 9);
  const lid = share < 0.34 ? 0 : share < 0.7 ? 1 : 2;
  const colour = [CREAM, GOLD, ORANGE][lid] ?? CREAM;
  fill(sprite, 0, 0, 13, 9, DARK);
  fill(sprite, 1, 1, 11, 7, NAVY);
  overlay(sprite, shape(LIDS[lid] ?? LIDS[0], colour), 2, 2);
  fill(sprite, 14, 1, width - 14, 7, DARK);
  fill(sprite, 15, 2, width - 16, 5, SHADE);
  fill(sprite, 15, 2, Math.round(Math.min(1, share) * (width - 16)), 5, colour);
  // Up to here nobody has to mind.
  for (const at of [0.34, 0.7]) fill(sprite, 15 + Math.round(at * (width - 16)), 2, 1, 5, DARK);
  return sprite;
}

export const STILL_ART: BossArt = {
  pulled: FISH,
  strength: (width, phase, strength, tired) =>
    drawPhases(width, phase, strength, tired, {
      icons: PHASES,
      done: DONE,
      colours: [BLUE, VIOLET, LIFT, GREEN],
      shows: SHADE,
    }),
  stir: drawDips,
  minds: drawWaking,
};

/** For the book: the four parts of a night, or their outlines alone until it is off the hook. */
export function drawNight(met: boolean): Sprite {
  const each = 12;
  const sprite = blank(PHASES.length * each + 1, 13);
  PHASES.forEach((rows, i) => {
    fill(sprite, 1 + i * each, 1, 11, 11, DARK);
    fill(sprite, 2 + i * each, 2, 9, 9, met ? NAVY : DARK);
    overlay(sprite, shape(rows, met ? (i === 3 ? GOLD : CREAM) : NAVY), 2 + i * each, 2);
  });
  return sprite;
}
