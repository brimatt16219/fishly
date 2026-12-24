import { BLUE, CREAM, DARK, GOLD, GREEN, MUTED, NAVY, ORANGE, SHADE } from '../ui/palette';
import { blank, fill, overlay, type Sprite, stamp } from '../ui/pixelArt';
import type { BossArt } from './BossHud';
import { drawPhases } from './drawLine';

/** What everybody pulls against: a small head under antlers. */
const HEAD = [
  '#.#.#.#',
  '#.#.#.#',
  '.##.##.',
  '..###..',
  '.#####.',
  '..###..',
  '..###..',
  '...#...',
] as const;

/** A pane with a crack in it, a tree of antler, and floes on black water. */
const PHASES = [
  [
    '#########',
    '#...#...#',
    '#..#....#',
    '#..##...#',
    '#....#..#',
    '#...##..#',
    '#..#..#.#',
    '#.#....##',
    '#########',
  ],
  [
    '#...#...#',
    '#.#.#.#.#',
    '.##.#.##.',
    '..#####..',
    '....#....',
    '.#..#..#.',
    '..#####..',
    '....#....',
    '..#####..',
  ],
  [
    '.###..##.',
    '####.####',
    '.##...##.',
    '.........',
    '.....##..',
    '##..####.',
    '###..##..',
    '.........',
    '..###..##',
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

/** Its antlers from the front, and the tips that light one after another as something wakes. */
const ANTLERS = [
  '..#.....#...........#.....#..',
  '..#..#..#..#.....#..#..#..#..',
  '..#..#..#..#.....#..#..#..#..',
  '...#.#..#..#.....#..#..#.#...',
  '#...##..#.##.....##.#..##...#',
  '.#...###.##.......##.###...#.',
  '..###..###.........###..###..',
  '.....###.............###.....',
  '........###.......###........',
  '...........#######...........',
] as const;
const TIPS: readonly (readonly [number, number])[] = [
  [11, 1],
  [17, 1],
  [8, 0],
  [20, 0],
  [5, 1],
  [23, 1],
  [2, 0],
  [26, 0],
  [0, 4],
  [28, 4],
];

const shape = (rows: readonly string[], colour: number): Sprite =>
  stamp(blank(rows[0]?.length ?? 0, rows.length), rows, colour);

/** The antlers under the lake: a tip lights for every tenth of the meter, over a thin bar. */
function drawAntlers(share: number): Sprite {
  const width = 31;
  const sprite = blank(width, 18);
  overlay(sprite, shape(ANTLERS, share >= 1 ? CREAM : MUTED), 1, 1);
  TIPS.forEach(([x, y], i) => {
    if (share * TIPS.length < i + 1 - 1e-6) return;
    fill(sprite, x + 1, y, 1, 3, GOLD);
    fill(sprite, x, y + 1, 3, 1, GOLD);
  });
  fill(sprite, 0, 13, width, 5, DARK);
  fill(sprite, 1, 14, width - 2, 3, NAVY);
  fill(sprite, 1, 14, Math.round(Math.min(1, share) * (width - 2)), 3, share >= 1 ? GOLD : ORANGE);
  return sprite;
}

export const HART_ART: BossArt = {
  pulled: HEAD,
  strength: (width, phase, strength, tired) =>
    drawPhases(width, phase, strength, tired, {
      icons: PHASES,
      done: DONE,
      colours: [BLUE, GREEN, GOLD],
      shows: SHADE,
    }),
  stir: drawAntlers,
};

/** For the book: its three floors, or their outlines alone until it has bowed. */
export function drawFloors(met: boolean): Sprite {
  const each = 12;
  const sprite = blank(PHASES.length * each + 1, 13);
  PHASES.forEach((rows, i) => {
    fill(sprite, 1 + i * each, 1, 11, 11, DARK);
    fill(sprite, 2 + i * each, 2, 9, 9, met ? NAVY : DARK);
    if (met) overlay(sprite, shape(rows, i === 2 ? GOLD : CREAM), 2 + i * each, 2);
    else overlay(sprite, shape(rows, NAVY), 2 + i * each, 2);
  });
  return sprite;
}
