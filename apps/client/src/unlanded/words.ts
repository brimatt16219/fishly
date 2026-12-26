import { AREAS, FISH, RARITIES, UNLANDED } from '@fishly/content';
import { grownBy, type LostView, type UnlandedProblem } from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { CREAM, GOLD, SHADE } from '../ui/palette';
import { blank, fill, type Sprite } from '../ui/pixelArt';

export const UNLANDED_PROBLEMS: Readonly<Record<UnlandedProblem, string>> = {
  away: 'It is told from the chair, or not at all.',
  busy: 'Not with a line in the water.',
  trading: 'Finish your trade first.',
  gone: 'That one is not yours to tell any more.',
  told: 'You have told that one. It is in the water below.',
  words: 'One thing at least, and three at most.',
  none: 'There is no card here.',
};

const DAY = 24 * 60 * 60 * 1000;
export function sinceThen(at: number, now: number): string {
  const days = Math.floor((now - at) / DAY);
  if (days < 1) return 'today';
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

const SPLASHES = ['a small splash', 'a fair splash', 'a great splash'] as const;
const areaName = (id: string): string => AREAS.find((area) => area.id === id)?.name ?? 'The sea';
const rarityName = (id: string): string =>
  RARITIES.find((rarity) => rarity.id === id)?.name ?? 'Great';

/** What a lost fish is called: as its rarity, until it has been landed after all. */
export function nameOf({ rarity, landed }: LostView): string {
  const species = landed && FISH.find(({ id }) => id === landed.fishId);
  return species?.name ?? `${rarityName(rarity)} fish`;
}

/** Where and when. */
export const whereLost = ({ area, at }: LostView, now: number): string =>
  `${areaName(area)}, ${sinceThen(at, now)}`;

/** Where, when, and how it splashed. */
export const whenLost = (fish: LostView, now: number): string =>
  `${whereLost(fish, now)}, with ${SPLASHES[fish.splash - 1]}`;

export const howLost = ({ how }: LostView): string =>
  how === 'slipped' ? 'It slipped the hook.' : 'Nobody struck in time.';

export const phrasesOf = ({ said }: Pick<LostView, 'said'>): string[] =>
  said.flatMap((id) => UNLANDED.phrases.filter((one) => one.id === id).map(({ words }) => words));

/** What a frame says to whoever looks at it. */
export function frameWords(fish: LostView, now: number): string {
  const { landed } = fish;
  if (landed)
    return `${nameOf(fish)}, ${formatWeight(landed.grams)}. It got away, and then it did not.`;
  const said = phrasesOf(fish);
  if (said.length > 0) return `"${said.join('. ')}." It is in the water below.`;
  return `${nameOf(fish)}: ${whenLost(fish, now)}. It has not been told yet.`;
}

/** How large an outline is, of the largest there can be: by its splash, and by what was said. */
export function outlineSize({ splash, said }: Pick<LostView, 'splash' | 'said'>): number {
  const most = grownBy(UNLANDED, UNLANDED.most);
  return ([0.66, 0.82, 1][splash - 1] ?? 1) * (grownBy(UNLANDED, said.length) / most);
}

/** How wide the largest one is, in pixels: with the page to itself, and in a list on a phone. */
export const OUTLINE_WIDE = 47;
export const OUTLINE_SMALL = 27;

/** The chalk line round a fish that nobody can prove. It says how large, and nothing else. */
export function outlinePicture(size: number, isTold: boolean, wide = OUTLINE_WIDE): Sprite {
  const tall = Math.floor(wide / 4) * 2 + 1;
  const out = blank(wide, tall);
  const long = Math.max(12, Math.round((wide - 2) * size));
  const left = Math.floor((wide - long) / 2);
  const middle = (tall - 1) / 2;
  const half = long * 0.21;
  /** Half its height, this far along it from the nose. */
  const tallAt = (along: number): number => {
    if (along < 0 || along > 1) return -1;
    if (along < 0.76) return half * Math.sqrt(Math.max(0, 1 - ((along - 0.36) / 0.42) ** 2));
    return half * (0.24 + (along - 0.76) * 3);
  };
  const isIn = (x: number, y: number): boolean =>
    Math.abs(y - middle) <= tallAt((x - left) / (long - 1));
  for (let y = 0; y < tall; y++) {
    for (let x = 0; x < wide; x++) {
      if (!isIn(x, y)) continue;
      const isEdge = !isIn(x - 1, y) || !isIn(x + 1, y) || !isIn(x, y - 1) || !isIn(x, y + 1);
      if (isEdge) fill(out, x, y, 1, 1, isTold ? GOLD : CREAM);
    }
  }
  fill(out, left + Math.round(long * 0.17), Math.round(middle - half * 0.3), 2, 2, SHADE);
  return out;
}
