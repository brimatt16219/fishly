import { FEN_NETS, FEN_OPEN, FEN_TRAPS } from './fenGear.ts';
import type { NetRules, TrapRules } from './gearTypes.ts';

/** Traps lie in the water and wait. A kind is made once at the workbench and is then the player's for good. */
export const TRAPS: TrapRules = {
  places: [10, 14, 22, 26],
  ahead: 2.5,
  // A metre more than `ahead`: whoever stands at the end of a dock can come no nearer.
  reach: 3.5,
  apart: 1.5,
  xp: 0.5,
  mostBait: 20,
  only: { area: 'pot-luck', chance: 0.2 },
  kinds: [
    {
      id: 'wicker-pot',
      name: 'Wicker Pot',
      description: 'Woven by hand. Yours, by the look of it.',
      minutes: 10,
      holds: 2,
      heaviest: 10,
    },
    {
      id: 'slatted-pot',
      name: 'Slatted Pot',
      description: 'Oak and copper, with a door that shuts by itself.',
      minutes: 10,
      holds: 3,
      heaviest: 100,
    },
    ...(FEN_OPEN ? FEN_TRAPS : []),
  ],
};

/** A net hangs over the stern of whatever boat its owner sails. One haul for each shoal. */
export const NETS: NetRules = {
  metres: 3,
  takes: ['common', 'uncommon'],
  xp: 0.5,
  kinds: [
    {
      id: 'hand-net',
      name: 'Hand Net',
      description: 'Sailcloth and patience. It holds four.',
      holds: 4,
    },
    {
      id: 'drift-net',
      name: 'Drift Net',
      description: 'It opens behind the boat like a yawn. It holds six.',
      holds: 6,
    },
    ...(FEN_OPEN ? FEN_NETS : []),
  ],
};
