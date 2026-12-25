import { BLUE, CREAM, DARK, GOLD, MUTED, NAVY, ORANGE, SHADE, VIOLET } from '../ui/palette';
import { blank, fill, overlay, type Sprite, stamp } from '../ui/pixelArt';
import type { BossArt } from './BossHud';
import { drawPhases } from './drawLine';

/** What everybody pulls against: a bell on legs. */
const BELL = [
  '...#...',
  '..###..',
  '.#####.',
  '.#####.',
  '.#####.',
  '#######',
  '.#.#.#.',
  '#..#..#',
] as const;

/** A bell that walks, one that sits on the floor with a voice in it, and a crab with nothing on. */
const PHASES = [
  [
    '....#....',
    '..#####..',
    '..#####..',
    '..#####..',
    '.#######.',
    '#########',
    '.#..#..#.',
    '#...#...#',
    '#...#...#',
  ],
  [
    '#...#...#',
    '.#.....#.',
    '....#....',
    '..#####..',
    '..#.#.#..',
    '..#.#.#..',
    '..#.#.#..',
    '.#######.',
    '#########',
  ],
  [
    '##.....##',
    '##.....##',
    '.#.....#.',
    '.#######.',
    '#########',
    '#.#####.#',
    '#..###..#',
    '.#.....#.',
    '#.......#',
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

const SINGS = ['.###.', '#####', '#.#.#', '##.##', '.###.', '#####'] as const;
const SILENT = ['.###.', '#####', '#.#.#', '#####', '.###.', '#####'] as const;

/** Stone singers in a row, who shut their mouths one after another, over a thin bar. */
export function drawSingers(share: number): Sprite {
  const [count, each] = [7, 7];
  const width = count * each + 1;
  const sprite = blank(width, 13);
  for (let i = 0; i < count; i++) {
    const isSilent = share * count >= i + 1 - 1e-6;
    overlay(sprite, shape(isSilent ? SILENT : SINGS, isSilent ? MUTED : CREAM), 1 + i * each, 0);
  }
  fill(sprite, 0, 8, width, 5, DARK);
  fill(sprite, 1, 9, width - 2, 3, NAVY);
  const done = Math.min(1, share);
  fill(sprite, 1, 9, Math.round(done * (width - 2)), 3, done >= 1 ? GOLD : BLUE);
  return sprite;
}

export const BELL_ART: BossArt = {
  pulled: BELL,
  strength: (width, phase, strength, tired) =>
    drawPhases(width, phase, strength, tired, {
      icons: PHASES,
      done: DONE,
      colours: [GOLD, BLUE, VIOLET],
      shows: SHADE,
    }),
  stir: drawSingers,
};

/** For the book: its three faces, or their outlines alone until it has a house that fits. */
export function drawHouses(met: boolean): Sprite {
  const each = 12;
  const sprite = blank(PHASES.length * each + 1, 13);
  PHASES.forEach((rows, i) => {
    fill(sprite, 1 + i * each, 1, 11, 11, DARK);
    fill(sprite, 2 + i * each, 2, 9, 9, met ? NAVY : DARK);
    const colour = met ? (i === 2 ? ORANGE : GOLD) : NAVY;
    overlay(sprite, shape(rows, colour), 2 + i * each, 2);
  });
  return sprite;
}
