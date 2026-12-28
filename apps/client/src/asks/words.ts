import type { AskProblem } from '@fishly/shared';
import { blank, type Sprite } from '../ui/pixelArt';

export const ASK_PROBLEMS: Readonly<Record<AskProblem, string>> = {
  away: 'Stand a little nearer.',
  none: 'Nothing comes of it.',
  had: 'It has had its fun with you. Next time.',
  full: 'It has laughed enough about you for one day.',
  day: 'The window only listens to the night.',
  taken: 'Somebody has picked the sky for tonight.',
  yours: 'You picked the last one. Tonight it is for somebody else.',
  held: 'Something else holds the sky just now.',
  same: 'That is the sky there is.',
  trading: 'Finish your trade first.',
};

/**
 * The six drops, each of a shape of its own, so that nobody has to tell them by their colour.
 * `#` is glass, `o` the light in it, `k` the lead round it.
 */
const SHAPES: Readonly<Record<string, readonly string[]>> = {
  candle: [
    '....k....',
    '...k#k...',
    '...k#k...',
    '..k###k..',
    '..k#o#k..',
    '.k##o##k.',
    '.k##o##k.',
    '..k###k..',
    '...kkk...',
  ],
  coral: [
    '.kk.k.kk.',
    'k##k#k##k',
    'k#ok#k##k',
    '.k##o##k.',
    '..k###k..',
    '..k#o#k..',
    '...k#k...',
    '...k#k...',
    '...kkk...',
  ],
  foxfire: [
    '..kkkkk..',
    '.k#####k.',
    'k##o####k',
    'k#o#####k',
    'k#######k',
    '.kkk#kkk.',
    '...k#k...',
    '...k#k...',
    '...kkk...',
  ],
  rust: [
    'kkkkkkkkk',
    'k#######k',
    'k#oo####k',
    'k#o#####k',
    'k#######k',
    'k#######k',
    'k#######k',
    'k#######k',
    'kkkkkkkkk',
  ],
  ice: [
    '....k....',
    '...k#k...',
    '..k###k..',
    '.k#o###k.',
    'k#o#####k',
    '.k#####k.',
    '..k###k..',
    '...k#k...',
    '....k....',
  ],
  dusk: [
    '..kkkk...',
    '.k##k....',
    'k#o#k....',
    'k#o##k...',
    'k##o##k.k',
    'k######k#',
    '.k#####k.',
    '..kkkkk..',
    '.........',
  ],
};
const LEAD = '#10202b';
const LIGHT = '#fff8e2';

/** The picture of a drop, and the colours for it by number. */
export function dropSprite(id: string, color: number): { sprite: Sprite; colors: string[] } {
  const rows = SHAPES[id] ?? [];
  const sprite = blank(rows[0]?.length ?? 1, Math.max(1, rows.length));
  for (const [y, row] of rows.entries()) {
    for (const [x, letter] of [...row].entries()) {
      sprite.cells[y * sprite.width + x] = '.k#o'.indexOf(letter);
    }
  }
  return { sprite, colors: ['', LEAD, `#${color.toString(16).padStart(6, '0')}`, LIGHT] };
}
