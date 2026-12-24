import { FISH, RARITIES } from '@fishly/content';
import { blank, paint, type Sprite, stamp } from './pixelArt';

/**
 * How rare a fish is, told by a colour and by the shape of a small mark, so
 * that whoever cannot tell the colours apart sees it too. Only for a fish
 * already caught or told of: nothing here is shown before the reveal.
 */

/** The colours are read from the style sheet too: `--rarity-<id>` in `index.html`. */
export const RARITY_COLORS: Readonly<Record<string, string>> = {
  common: '#c3ccd4',
  uncommon: '#7edb74',
  rare: '#62b6ff',
  epic: '#c792ff',
  legendary: '#ffb13d',
  mythic: '#ff7398',
};

/** One shape more pointed than the last, from a dot to a star with a crown of sparks. */
const MARKS: Readonly<Record<string, readonly string[]>> = {
  common: ['.......', '.......', '..###..', '..###..', '..###..', '.......', '.......'],
  uncommon: ['.......', '...#...', '..###..', '.#####.', '..###..', '...#...', '.......'],
  rare: ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
  epic: ['...#...', '...#...', '.#####.', '..###..', '..###..', '.##.##.', '.#...#.'],
  legendary: ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  mythic: ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'],
};
const SIZE = 7;
/** Screen pixels in each pixel of a mark, in CSS pixels. */
const SCALE = 2;

const RARITY_OF = new Map(FISH.map(({ id, rarity }) => [id, rarity as string]));

/** The rarity of a fish, by its id. */
export const rarityOfFish = (fishId: string): string | undefined => RARITY_OF.get(fishId);

/** The rarity whose name this is. */
export const rarityNamed = (name: string): string | undefined =>
  RARITIES.find((rarity) => rarity.name === name)?.id;

export function markOf(rarity: string): Sprite | undefined {
  const rows = MARKS[rarity];
  return rows && stamp(blank(SIZE, SIZE), rows, 1);
}

/** Gives a line of text the colour of a rarity and its mark in front. */
export function rate<T extends HTMLElement>(line: T, rarity: string | undefined): T {
  const mark = rarity === undefined ? undefined : markOf(rarity);
  line.querySelector(':scope > .rarity-mark')?.remove();
  if (rarity === undefined || !mark) {
    delete line.dataset.rarity;
    return line;
  }
  line.dataset.rarity = rarity;
  const picture = document.createElement('canvas');
  picture.className = 'rarity-mark';
  picture.setAttribute('aria-hidden', 'true');
  const ratio = window.devicePixelRatio;
  paint(
    picture,
    mark,
    ['', RARITY_COLORS[rarity] ?? ''],
    Math.max(1, Math.round(SCALE * ratio)),
    ratio,
  );
  line.prepend(picture);
  return line;
}

/** The same for a line that names a fish. */
export const rateFish = <T extends HTMLElement>(line: T, fishId: string): T =>
  rate(line, rarityOfFish(fishId));

/** The name in a row of a list, coloured by the fish that it names. */
export function rateRow<T extends HTMLElement>(row: T, fishId: string): T {
  const name = row.querySelector<HTMLElement>('.name');
  if (name) rateFish(name, fishId);
  return row;
}
