import type { NoticeRules } from './types.ts';

/**
 * What the notice board on the market lane says, and the doors that stay
 * shut until what is behind them is built. Every tip must be true of the
 * game as it is: change a tip when the rule it describes changes.
 */
export const NOTICES: NoticeRules = {
  // In front of the board among the stalls on the lane's east side, which faces west.
  boards: [{ area: 'lanternquay', x: 12.6, z: -10.8, reach: 2.5 }],
  tips: [
    "Hold to charge a cast and let go to throw it. A full second's hold throws furthest.",
    'Wait for the bobber to go right under. Pressing early, or walking off, pulls the line in.',
    'When a fish is on, hold and let go to keep the bar over it until it is landed.',
    'A fish that leaps leaves a mark where it will land. Nothing is lost while it is in the air.',
    'Some fish bite more at dawn or dusk, some by day and some by night.',
    'The weather turns at every dawn and dusk. Now and then it turns to something nobody forecast.',
    'Some coats are found only in one kind of weather, or only in one season.',
    'Sell your fish at the fish stall on the green by the old quay. The tackle shop has bigger bags.',
    'Mark a fish as a favourite in your bag and it is never sold or let go by mistake.',
    'Better rods are sold at the tackle shop on the rise behind the old quay, and better still at Coral Steps, out at sea.',
    'Hattie sells boats at the boat dock. Stop anywhere on the water and cast from the deck.',
    'Change your clothes at the wardrobe here among the market stalls.',
  ],
  doors: [
    {
      area: 'lanternquay',
      x: 10.5,
      z: -19.2,
      reach: 2,
      name: 'Aquarium',
      note: 'The aquarium hall is shut while its tanks are made ready. It opens with the aquarium.',
    },
  ],
};
