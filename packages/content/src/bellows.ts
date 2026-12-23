import type { BreathRules } from './bellowsTypes.ts';
import { emberjaw } from './caldera.ts';
import { BELLOWS, CHEST, inChest } from './places/bellows.ts';

/** The hatch behind the forge of Emberjaw, as that island's file writes it, and where one stands who comes out. */
export const BELLOWS_HATCH = { ...emberjaw(-4.1, 3.3), reach: 1.9 } as const;

/** How the giant of Emberjaw breathes, and the way in and out of his chest. */
export const BREATH: BreathRules = {
  hidden: 'the-bellows',
  needs: { by: 'page', area: 'emberjaw-caldera', share: 0.5 },
  locked:
    'The hatch hums, and is too hot to hold. Ysolt opens it for whoever has half of the page of the Caldera.',
  // Facing out over the lake.
  entrance: { ...inChest(-13.7, 7.6), facing: Math.PI * 0.75 },
  door: { ...inChest(-14.9, 7.6), reach: 1.8 },
  out: emberjaw(-4.1, 4.8),
  blown: 'He breathes out. A hot gust sets you back at the door.',
  every: 3,
  first: 1,
  sinks: 0.2,
  rises: 1.5,
  climbs: 0.2,
  warns: 0.25,
  level: { low: CHEST.low, high: CHEST.high },
  way: 'chest-ledges',
  area: BELLOWS.area,
  turns: [
    { habitat: 'banked-fire', low: 'banked-fire', high: 'risen-fire' },
    { habitat: 'heart-fire', low: 'banked-fire', high: 'heart-fire' },
  ],
};
