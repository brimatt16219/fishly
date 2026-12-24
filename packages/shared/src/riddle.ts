import { type BookRules, type TellsOf, TIMES_OF_DAY, WEATHERS } from '@fishly/content';
import type { Content, FishSecret } from '@fishly/content/secret';
import { LIKINGS } from './likings.ts';

export { LIKINGS as RIDDLE_KINDS } from './likings.ts';

/** Whether the book says plainly what a species likes in one of its ways, after so many catches. */
export const tellsNow = ({ tells }: BookRules, of: TellsOf, catches: number): boolean =>
  catches >= tells[of];

const ALL: Readonly<Record<(typeof LIKINGS)[number], readonly string[]>> = {
  time: TIMES_OF_DAY,
  weather: WEATHERS,
  season: ['spring', 'summer', 'autumn', 'winter'],
};

/** The key that a choice of several has words of its own under. */
export const riddleKey = (liking: (typeof LIKINGS)[number], wish: readonly string[]): string =>
  ALL[liking].filter((one) => wish.includes(one)).join('+');

/**
 * What a fish likes, as a riddle: the book has it from the first catch, and says the same
 * plainly later on, a little at a time. Server only.
 */
export function riddleOf({ riddles }: Content, { prefers }: Pick<FishSecret, 'prefers'>): string {
  const phrases = LIKINGS.flatMap((liking) => {
    const wish = prefers[liking];
    if (!wish) return [];
    const words: Readonly<Record<string, string>> = riddles[liking];
    const key = riddleKey(liking, wish);
    return [
      words[key] ??
        key
          .split('+')
          .map((one) => words[one] ?? one)
          .join(', or '),
    ];
  });
  return phrases.length === 0 ? riddles.none : `It comes ${phrases.join(', ')}.`;
}
