import type { CandleLamp } from '@fishly/content';
import type { CandleProblem } from '@fishly/shared';
import { blank, fill, type Sprite, stamp } from '../ui/pixelArt';

export const CANDLE_PROBLEMS: Readonly<Record<CandleProblem, string>> = {
  trading: 'Finish your trade first.',
  away: 'You are too far off for that.',
  coins: 'You do not have the coins.',
  owned: 'You have that one.',
  none: 'You do not have that lamp.',
  fishing: 'Not while somebody aboard has a line out.',
  lit: 'That one burns already.',
};

/** What is in the glass of each lamp. One tells them apart by it without any colour. */
const MARKS: Readonly<Record<CandleLamp['mark'], readonly string[]>> = {
  round: ['..###..', '.#...#.', '#.....#', '#.....#', '#.....#', '.#...#.', '..###..'],
  drop: ['...#...', '...#...', '..###..', '..###..', '.#####.', '.#####.', '..###..'],
  leaf: ['.....##', '...####', '..####.', '.#####.', '.####..', '.##....', '#......'],
  star: ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '#.....#'],
};

const [BRASS, DARK, GLASS, MARK] = [1, 2, 3, 4];
const WIDE = 17;
const TALL = 23;
const PANE = { x: 2, y: 7, width: 13, height: 12 } as const;

/** A lamp of the chandler's: its ring, its cap, its glass and the mark in it. */
export function lampPicture(mark: CandleLamp['mark']): Sprite {
  const out = blank(WIDE, TALL);
  fill(out, 7, 0, 3, 1, DARK);
  fill(out, 7, 1, 1, 2, DARK);
  fill(out, 9, 1, 1, 2, DARK);
  fill(out, 5, 3, 7, 1, DARK);
  fill(out, 4, 4, 9, 2, BRASS);
  fill(out, 2, 6, 13, 1, DARK);
  fill(out, 1, 7, 15, 12, DARK);
  fill(out, PANE.x, PANE.y, PANE.width, PANE.height, GLASS);
  fill(out, 3, 19, 11, 1, DARK);
  fill(out, 4, 20, 9, 2, BRASS);
  fill(out, 5, 22, 7, 1, DARK);
  const pane = stamp(blank(PANE.width, PANE.height), MARKS[mark], MARK);
  pane.cells.forEach((cell, i) => {
    if (cell === 0) return;
    fill(out, PANE.x + (i % PANE.width), PANE.y + Math.floor(i / PANE.width), 1, 1, cell);
  });
  return out;
}

/** The colours of that picture, by the number of each. */
export const lampColors = ({ color }: Pick<CandleLamp, 'color'>): string[] => [
  '',
  '#d8a040',
  '#10202b',
  `#${color.toString(16).padStart(6, '0')}`,
  '#10202b',
];
