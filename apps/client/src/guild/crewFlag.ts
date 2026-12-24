import { CREW_RULES, type Crew } from '@fishly/content';
import { blank, fill, type Sprite, stamp } from '../ui/pixelArt';
import { CREST_MARKS } from './crestPictures';
import { crestColors, crestOf, paletteOf } from './crests';

/** What is on the flag at a boat's stern: two colours, and seven rows of seven. */
export interface FlagDesign {
  field: number;
  mark: number;
  rows: readonly string[];
}

/** Before the id of a crew of Lashings, in the word the room sends for a boat's flag. */
const CREW = 'crew:';

/** The design that a word of the room's stands for: a crew's, a guild's crest, or plain cream. */
export function flagDesign(text: string): FlagDesign {
  const crew =
    text.startsWith(CREW) && CREW_RULES.crews.find(({ id }) => id === text.slice(CREW.length));
  if (crew) return crew.flag;
  const known = crestOf(text);
  return { ...crestColors(text), rows: known ? (CREST_MARKS[known.symbol] ?? []) : [] };
}

/** A crew's flag for the interface, with a dark line round it, and what its numbers are painted in. */
export function crewFlag({ flag }: Pick<Crew, 'flag'>): [Sprite, string[]] {
  const sprite = blank(13, 11);
  fill(sprite, 0, 0, 13, 11, 1);
  fill(sprite, 1, 1, 11, 9, 2);
  return [stamp(sprite, flag.rows, 3), paletteOf(flag)];
}
