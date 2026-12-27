import {
  FAMOUS,
  FISH,
  type LookStylePart,
  RARITIES,
  type TierId,
  tierOf,
  tierOfLook,
} from '@fishly/content';
import { blank, paint, type Sprite, stamp } from './pixelArt';

/**
 * How rare a fish is and how high a thing stands, told by a colour and by the shape of a
 * small mark, so that whoever cannot tell the colours apart sees it too. Wherever a fish or a
 * thing is named, its name goes through one of `rateFish`, `rateThing` and `rateLook`.
 *
 * Of a fish only what is caught or told of is shown: before the reveal there is the bite's
 * own mark (`FishingHud`) and nothing else.
 */

/** The colours are read from the style sheet too: `--rarity-<id>` in `index.html`. */
export const RARITY_COLORS: Readonly<Record<TierId, string>> = {
  trash: '#b09a80',
  common: '#c3ccd4',
  uncommon: '#7edb74',
  rare: '#62b6ff',
  epic: '#c792ff',
  legendary: '#ffb13d',
  mythic: '#ff7398',
  exotic: '#3fe6cf',
  prismatic: '#ffc4f0',
  secret: '#ffffff',
  divine: '#fff08a',
};

/** The bands of a Prismatic mark and name, from the top or the left. */
export const RAINBOW = [
  '#ff8080',
  '#ffa94d',
  '#ffe066',
  '#74dd86',
  '#5fcdf7',
  '#93a7ff',
  '#e08cf5',
] as const;

/** One shape more pointed than the last up to a star with a crown of sparks, and past it signs of their own. */
const MARKS: Readonly<Record<TierId, readonly string[]>> = {
  trash: ['.......', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '.......'],
  common: ['.......', '.......', '..###..', '..###..', '..###..', '.......', '.......'],
  uncommon: ['.......', '...#...', '..###..', '.#####.', '..###..', '...#...', '.......'],
  rare: ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
  epic: ['...#...', '...#...', '.#####.', '..###..', '..###..', '.##.##.', '.#...#.'],
  legendary: ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  mythic: ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'],
  // A hole with something in it.
  exotic: ['..###..', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '..###..'],
  // A prism, in seven colours.
  prismatic: ['...#...', '...#...', '..###..', '..###..', '.#####.', '.#####.', '#######'],
  // A keyhole.
  secret: ['.#####.', '##...##', '##...##', '###.###', '##...##', '##...##', '.#####.'],
  // Wings under a ring of light.
  divine: ['.#####.', '.......', '#..#..#', '##.#.##', '#######', '.#####.', '..###..'],
};
const SIZE = 7;
/** Screen pixels in each pixel of a mark, in CSS pixels. */
const SCALE = 2;

/** A kind of thing with a name to colour. A key thing and the like have no tier, and stay as they are. */
export type ThingKind = Parameters<typeof tierOf>[0];

const isTier = (tier: string): tier is TierId => tier in MARKS;

const RARITY_OF = new Map(FISH.map(({ id, rarity }) => [id, rarity as string]));

/** The rarity of a fish, by its id. */
export const rarityOfFish = (fishId: string): string | undefined => RARITY_OF.get(fishId);

/** The rarity whose name this is. */
export const rarityNamed = (name: string): string | undefined =>
  RARITIES.find((rarity) => rarity.name === name)?.id;

/** The rows of a tier's mark, `#` for a filled pixel. */
export const markRows = (tier: TierId): readonly string[] => MARKS[tier];

/** The mark of a tier, in the colours that `inksOf` gives. */
export function markOf(tier: string): Sprite | undefined {
  if (!isTier(tier)) return undefined;
  const sprite = stamp(blank(SIZE, SIZE), MARKS[tier], 1);
  if (tier !== 'prismatic') return sprite;
  // Each row in the next of its colours.
  sprite.cells.forEach((cell, at) => {
    if (cell) sprite.cells[at] = 1 + Math.floor(at / SIZE);
  });
  return sprite;
}

/** The colours of a tier's mark, for `paint`. */
export const inksOf = (tier: string): readonly string[] =>
  tier === 'prismatic' ? ['', ...RAINBOW] : ['', isTier(tier) ? RARITY_COLORS[tier] : ''];

/** The article before a name. */
export const aOrAn = (name: string): string => (/^[AEIOU]/.test(name) ? 'an' : 'a');

/** What stands between "caught" and the name of a fish: nothing where it has a name of its own. */
export const caughtA = (name: string, coat: string | undefined): string =>
  FAMOUS.some(({ id }) => id === coat) || /^(The|What) /.test(name) ? '' : ` ${aOrAn(name)}`;

/** Gives a line of text the colour of a tier and its mark in front. */
export function rate<T extends HTMLElement>(line: T, tier: string | undefined): T {
  const mark = tier === undefined ? undefined : markOf(tier);
  line.querySelector(':scope > .rarity-mark')?.remove();
  if (tier === undefined || !mark) {
    delete line.dataset.rarity;
    return line;
  }
  line.dataset.rarity = tier;
  const picture = document.createElement('canvas');
  picture.className = 'rarity-mark';
  picture.setAttribute('aria-hidden', 'true');
  const ratio = window.devicePixelRatio;
  paint(picture, mark, inksOf(tier), Math.max(1, Math.round(SCALE * ratio)), ratio);
  line.prepend(picture);
  return line;
}

/** The same for a line that names a fish. */
export const rateFish = <T extends HTMLElement>(line: T, fishId: string): T =>
  rate(line, rarityOfFish(fishId));

/** The same for a line that names a rod, a bait, a part or anything else one can own. */
export const rateThing = <T extends HTMLElement>(line: T, kind: ThingKind, id: string): T =>
  rate(line, tierOf(kind, id));

/** The same for a line that names a style of a part of the player's look. */
export const rateLook = <T extends HTMLElement>(line: T, part: LookStylePart, style: string): T =>
  rate(line, tierOfLook(part, style));

/**
 * What a row, a cell or a card names. Whatever shows names of fish and of things hands this
 * over and need not know of tiers.
 */
export interface Named {
  /** A fish, by its species. */
  fishId?: string | undefined;
  /** A thing one can own. For a style of a look the id is `lookId`. */
  thing?: { kind: ThingKind; id: string } | undefined;
}

/** Gives a name the colour and the mark of what it names, whichever that is, or neither. */
export const rateName = <T extends HTMLElement>(line: T, { fishId, thing }: Named): T =>
  fishId !== undefined ? rateFish(line, fishId) : rate(line, thing && tierOf(thing.kind, thing.id));

/** The name in a row of a list, coloured by the fish that it names. */
export function rateRow<T extends HTMLElement>(row: T, fishId: string): T {
  const name = row.querySelector<HTMLElement>('.name');
  if (name) rateFish(name, fishId);
  return row;
}

/** The same for a row that names a thing. */
export function rateThingRow<T extends HTMLElement>(row: T, kind: ThingKind, id: string): T {
  const name = row.querySelector<HTMLElement>('.name');
  if (name) rateThing(name, kind, id);
  return row;
}
