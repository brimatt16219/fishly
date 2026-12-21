import type { NoticeRules } from './types.ts';

/**
 * What the notice board in the market square says, and the doors that stay
 * shut until what is behind them is built. Every tip must be true of the
 * game as it is: change a tip when the rule it describes changes.
 */
export const NOTICES: NoticeRules = {
  // In front of the board on the west edge of the square, which faces east.
  boards: [{ area: 'lanternquay', x: 18.6, z: -11.2, reach: 2.5 }],
  tips: [
    "Hold to charge a cast and let go to throw it. A full second's hold throws furthest.",
    'Wait for the bobber to go right under. Pressing early, or walking off, pulls the line in.',
    'When a fish is on, hold and let go to keep the bar over it until it is landed.',
    'Some fish bite more at dawn or dusk, some by day and some by night.',
    'Your bag holds 30 fish. Sell them at the fish stall on the green by the old quay.',
    'Mark a fish as a favourite in your bag and it is never sold or let go by mistake.',
    'Better rods are sold at the tackle shop on the rise behind the old quay.',
    'Change your clothes at the wardrobe here in the square.',
  ],
  doors: [
    {
      area: 'lanternquay',
      x: 24.5,
      z: -13.4,
      reach: 2,
      name: 'Aquarium',
      note: 'The aquarium hall is shut while its tanks are made ready. It opens with the aquarium.',
    },
  ],
};
