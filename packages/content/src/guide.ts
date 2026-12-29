import type { GuideRules } from './types.ts';

/**
 * The guided first catch: Old Bascombe rows a new character in at dawn and has
 * them catch their first fish from his boat (`opening.ts`). Ashore follow the bag, one
 * sale, the book, the rod to save for and the map, one thing at a time. The room
 * keeps which step each player is on and moves them on when it sees the step done;
 * the page shows the goal line, a marker over where to go, and what Bascombe
 * says at each step. Every line must be true of the game as it is.
 *
 * The first two steps are those of somebody who began before there was a boat, and
 * then of nobody else. The order they are played in is told by `next`: the places in
 * the list are what players are saved with.
 *
 * In a goal, `{coins}` is replaced by the coins still needed and `{rod}` by the
 * rod's name.
 */
export const GUIDE: GuideRules = {
  guide: 'bascombe',
  rod: 'quayside-rod',
  opens: 'cast',
  ashore: { cast: 'catch', land: 'pack' },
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
      next: 'book',
    },
    {
      id: 'save',
      doneBy: 'bought',
      goal: 'Earn {coins} more coins for the {rod}',
      ready: 'Buy the {rod} at the tackle shop',
      marker: 'rodShop',
      next: null,
      lines: [
        'The Quayside Rod at the tackle shop brings bites on sooner and holds bigger fish than driftwood.',
        'Keep fishing and selling until you have the coins, then go up to the tackle shop, on the rise beside the quay.',
      ],
    },
    {
      id: 'cast',
      doneBy: 'landed',
      aboard: true,
      goal: 'Catch your first fish from the boat',
      lines: ['Hold it back, let it go. The sea does the rest, or it does not.'],
    },
    {
      id: 'land',
      doneBy: 'ashore',
      aboard: true,
      goal: 'Old Bascombe is rowing you in',
      lines: ['Sit still. We are nearly there.'],
    },
    {
      id: 'pack',
      doneBy: 'look',
      looks: 'bag',
      goal: 'Open your bag and look at your fish',
      next: 'sell',
      lines: [
        'Your fish is in your bag. Have a look at it. It is the last time that you will have only one.',
      ],
    },
    {
      id: 'book',
      doneBy: 'look',
      looks: 'book',
      goal: 'Open the book: your first fish is in it',
      lines: [
        'Whatever you land is written in the book, and it stays there after the fish is sold.',
        'It says what is still missing, too. It is a very patient book.',
      ],
    },
    {
      id: 'rod',
      doneBy: 'look',
      looks: 'shop',
      goal: 'Look at the {rod} at the tackle shop',
      marker: 'rodShop',
      lines: [
        'That stick will do for sprats. Go and see what you are saving for, at the tackle shop.',
        'Looking is free. They have tried charging for it.',
      ],
    },
    {
      id: 'map',
      doneBy: 'look',
      looks: 'chart',
      goal: 'Open the map and see where you are',
      next: 'save',
      lines: [
        'There is a map. It shows this quay, and a good deal of sea with nothing written on it yet.',
        'Press on a sign on it, and an arrow takes you there.',
      ],
    },
  ],
};
