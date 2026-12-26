import { type Crate, LOOK_STYLE_PARTS, LOOKS, type LookStylePart } from '@fishly/content';
import { oddsOf } from '@fishly/shared';

/** What the wardrobe says of a crate of looks: what is in it, and how likely each is, before anybody pays. */

/** The look that a thing out of a crate is. */
export function lookOfThing(
  thing: string,
): { part: LookStylePart; id: string; name: string } | undefined {
  for (const part of LOOK_STYLE_PARTS) {
    for (const { id, name, earn } of LOOKS.styles[part]) {
      if (earn?.by === 'crate' && earn.thing === thing) return { part, id, name };
    }
  }
  return undefined;
}

/** What it is, in a word or two, since a name alone does not say where it goes. */
export const EFFECT_WORDS: Partial<Record<LookStylePart, string>> = {
  trail: 'behind you as you walk',
  rodGlow: 'about your rod',
  wake: 'behind your boat',
};

/** A share as a percentage: whole, or with one place where that would hide something. */
export const oddsWords = (share: number): string => {
  const percent = share * 100;
  return `${percent < 10 && percent > 0 ? percent.toFixed(1) : Math.round(percent)}%`;
};

export interface CrateState {
  /** Everything in it, in the order of the game data. `share`: how likely it is now, or nothing if it is theirs. */
  holds: { thing: string; share?: number }[];
  left: number;
  /** When the best of it comes for certain, in words. Nothing once it is theirs. */
  sure?: string;
}

export function crateState(
  crate: Crate,
  has: (thing: string) => boolean,
  opened: number,
): CrateState {
  const odds = oddsOf(crate, has, opened);
  const best = lookOfThing(crate.best)?.name ?? 'The best';
  const more = Math.max(1, crate.sure - opened);
  return {
    holds: crate.holds.map(({ thing }) => {
      const share = odds.find((one) => one.thing === thing)?.share;
      return { thing, ...(share !== undefined && { share }) };
    }),
    left: odds.length,
    ...(!has(crate.best) && {
      sure:
        more === 1
          ? `The next one has ${best} in it for certain.`
          : `${best} is certain by the ${more}th from now.`
              .replace('2th', '2nd')
              .replace('3th', '3rd'),
    }),
  };
}
