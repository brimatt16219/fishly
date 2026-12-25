import type { AreaId } from './types.ts';

/**
 * Fish that come to every player once in their life (task 5.122), one in each late area. How
 * likely one is with a cast is secret; that it is certain in the end is not: at the latest it
 * is the next fish after so many caught of that area's page. The book counts them.
 */
export interface OnceRules {
  /** After so many fish of the area it is the next one, whatever the dice say. */
  by: number;
  fish: readonly { fish: string; area: AreaId }[];
}

export const ONCE: OnceRules = {
  by: 250,
  fish: [
    { fish: 'last-years-snow', area: 'frostspire-reach' },
    { fish: 'the-dry-day', area: 'swelter' },
    { fish: 'the-calm-before', area: 'stormcrown-isles' },
    { fish: 'the-missing-note', area: 'sunken-choir' },
    { fish: 'the-way-back-up', area: 'godsdeep' },
  ],
};
