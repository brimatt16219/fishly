import type { GuideRules } from './types.ts';

/**
 * The guided first catch: Old Bascombe walks a new player through one cast,
 * one sale, and saving up for the second rod. The room keeps which step each
 * player is on and moves them on when it sees the step done; the page shows
 * the goal line, a marker over where to go, and what Bascombe says at each
 * step. Every line must be true of the game as it is.
 *
 * In a goal, `{coins}` is replaced by the coins still needed and `{rod}` by the
 * rod's name.
 */
export const GUIDE: GuideRules = {
  guide: 'bascombe',
  rod: 'quayside-rod',
  steps: [
    {
      id: 'meet',
      doneBy: 'talk',
      goal: 'Talk to Old Bascombe on the pier',
      marker: 'guide',
      lines: [
        'New to Lanternquay? Welcome! Everybody starts with a driftwood rod, and so do you.',
        'Hold to charge your cast and let go to throw it off the end of the pier.',
        'Wait for the bobber to go right under, then press. Hold and let go to keep the bar over the fish.',
      ],
    },
    {
      id: 'catch',
      doneBy: 'landed',
      goal: 'Cast off the pier and land a fish',
      lines: [
        'Hold to charge your cast and let go to throw it off the end of the pier.',
        'Wait for the bobber to go right under, then press. Pressing early pulls the line in.',
        'When a fish is on, hold and let go to keep the bar over it until it tires.',
      ],
    },
    {
      id: 'sell',
      doneBy: 'sold',
      goal: 'Sell your fish at the fish stall',
      marker: 'merchant',
      lines: [
        'A fine first catch! Take it to the fish stall on the green, just up from the pier.',
        'Your bag holds 30 fish. Sell them there for coins.',
      ],
    },
    {
      id: 'save',
      doneBy: 'bought',
      goal: 'Earn {coins} more coins for the {rod}',
      ready: 'Buy the {rod} at the tackle shop',
      marker: 'rodShop',
      lines: [
        'The Quayside Rod at the tackle shop brings bites on sooner and holds bigger fish than driftwood.',
        'Keep fishing and selling until you have the coins, then go up to the tackle shop, on the rise beside the quay.',
      ],
    },
  ],
};
