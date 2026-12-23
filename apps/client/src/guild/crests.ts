import { GUILDS } from '@fishly/content';
import { type Crest, readCrest } from '@fishly/shared';
import { blank, fill, overlay, type Sprite, stamp } from '../ui/pixelArt';
import { CREST_MARKS, CREST_SHAPES, CREST_SYMBOLS, FORK } from './crestPictures';

/** What a thing of a guild's wears on somebody who is in none: cream and navy. */
export const NO_GUILD = { field: 0xf2ece0, mark: 0x2f3a52 };

/** The crest of a guild as it is sent, or nothing for no guild or one that cannot be read. */
export const crestOf = (text: string): Crest | undefined =>
  text === '' ? undefined : readCrest(text, GUILDS);

/** The two colours of a crest, or cream and navy. */
export function crestColors(text: string): { field: number; mark: number } {
  const crest = crestOf(text);
  const { colors } = GUILDS.crest;
  const field = crest && colors[crest.field];
  const mark = crest && colors[crest.mark];
  return field === undefined || mark === undefined ? NO_GUILD : { field, mark };
}

/** The colour numbers of a crest's sprite, for `paletteOf`. */
const [EDGE, FIELD, MARK] = [1, 2, 3];

const EDGE_COLOR = 0x14202c;

/** What each colour number of a crest's sprites is painted in. */
export function paletteOf({ field, mark }: { field: number; mark: number }): string[] {
  const words = (color: number): string => `#${color.toString(16).padStart(6, '0')}`;
  return ['', words(EDGE_COLOR), words(field), words(mark)];
}

/** The crest for the interface: 18 by 18, a dark line round the shape and the symbol on it. */
export function crestSprite({ shape, symbol }: Pick<Crest, 'shape' | 'symbol'>): Sprite {
  const inner = blank(18, 18);
  const rows = CREST_SHAPES[shape] ?? [];
  rows.forEach(([from, to], y) => {
    fill(inner, from + 1, y + 1, to - from + 1, 1, FIELD);
  });
  if (shape === 'pennon') {
    FORK.forEach(([from, to], up) => {
      fill(inner, from + 1, 16 - up, to - from + 1, 1, 0);
    });
  }
  const sprite = blank(18, 18);
  for (let y = 0; y < 18; y++) {
    for (let x = 0; x < 18; x++) {
      const at = (dx: number, dy: number): number =>
        x + dx < 0 || x + dx > 17 || y + dy < 0 || y + dy > 17
          ? 0
          : (inner.cells[(y + dy) * 18 + x + dx] ?? 0);
      if (at(0, 0)) sprite.cells[y * 18 + x] = FIELD;
      else if (at(1, 0) || at(-1, 0) || at(0, 1) || at(0, -1)) sprite.cells[y * 18 + x] = EDGE;
    }
  }
  const art = blank(11, 11);
  stamp(art, CREST_SYMBOLS[symbol] ?? [], MARK);
  // A little higher where a shape narrows to its foot.
  return overlay(sprite, art, 3, shape === 'shield' || shape === 'pennon' ? 2 : 3);
}

/** The mark for the world: 9 by 9, the symbol of 7 by 7 on the first colour, with no line round it. */
export function markSprite({ symbol }: Pick<Crest, 'symbol'>): Sprite {
  return stamp(fill(blank(9, 9), 0, 0, 9, 9, FIELD), CREST_MARKS[symbol] ?? [], MARK);
}
