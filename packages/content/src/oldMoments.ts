import type { RodMoment } from './momentTypes.ts';
import type { Rod } from './types.ts';

/**
 * What 24 of the older rods do in a fight that one can see (task 5.145), decided by the owner on
 * 2027-01-01; the numbers are proposed. All of them work by themselves while the bar is on the fish:
 * none asks for a second button, for aim or for timing. Each brings its rod 3 to 11% more coins
 * an hour than without (the table is in the design bible, "The old rods"), never less. Moonrake,
 * Clamorne and Rose Window have the least, so that newer rods which cost more stay ahead of them.
 */
export const OLD_MOMENTS: Readonly<Record<string, readonly RodMoment[]>> = {
  'buttress-rod': [{ kind: 'closes', look: 'blocks', holds: 4, to: 0.26, seconds: 2 }],
  'stairwright-rod': [{ kind: 'stairs', look: 'stairway', count: 5, bears: 2, seconds: 0.3 }],
  'wishribbon-rod': [
    { kind: 'ribbons', look: 'wish', every: 2.6, crosses: 1.8, seconds: 1, stops: 0.8 },
  ],
  'spillway-rod': [{ kind: 'pours', look: 'spate', lasts: 3, seconds: 0.28 }],
  'pothook-rod': [
    { kind: 'works', look: 'ladle', holds: 2.6, seconds: 0.4, stops: 0.3, slows: 0.5 },
  ],
  'reefheart-rod': [
    { kind: 'lamps', look: 'coral', count: 6, each: 0.5, seconds: 0.5, stops: 0.6 },
  ],
  'bogoak-rod': [{ kind: 'stains', look: 'bogwater', grows: 5, seconds: 0.6 }],
  'strayfire-rod': [{ kind: 'wisps', look: 'strays', most: 5, seconds: 0.032 }],
  'ferrypole-rod': [
    { kind: 'poles', look: 'ferry', every: 2.4, pushes: 0.16, takes: 0.25, seconds: 0.6 },
  ],
  'toothpick-rod': [{ kind: 'pricks', look: 'pins', rests: 1.5, seconds: 0.6, stops: 0.5 }],
  'tenth-lamp-rod': [{ kind: 'foresees', look: 'lamplight', from: 0.6, ahead: 0.6, seconds: 0.22 }],
  'ithmere-rod': [{ kind: 'masks', look: 'faces', each: 1.2, quick: 0.25, seconds: 0.4 }],
  'quickmatch-rod': [{ kind: 'echo', look: 'trail', lags: 0.8, seconds: 0.03 }],
  'moonrake-rod': [{ kind: 'works', look: 'rake', holds: 2.4, seconds: 0.15, stops: 0.6 }],
  'cradlerail-rod': [{ kind: 'works', look: 'cradle', holds: 2, seconds: 0.6, stops: 1.5 }],
  'hundredheat-rod': [
    { kind: 'works', look: 'whiteheat', holds: 2.2, seconds: 0.6, stops: 0.4, slows: 1 },
  ],
  'orrowen-rod': [{ kind: 'works', look: 'hush', holds: 3, seconds: 0.1, stops: 0.4 }],
  'slowfrost-rod': [
    { kind: 'closes', look: 'icing', holds: 2.6, to: 0.26, seconds: 0, stops: 1.4, frosts: 0.1 },
  ],
  'weatherback-rod': [
    {
      kind: 'strikes',
      look: 'weather',
      holds: 1.1,
      count: 3,
      slips: 0.7,
      seconds: 0.13,
      stops: 1,
    },
  ],
  'crown-prong-rod': [{ kind: 'works', look: 'crown', holds: 2, seconds: 0.45, stops: 0.8 }],
  'clamorne-rod': [
    { kind: 'stabs', look: 'bell', holds: 1.6, count: 2, apart: 0.5, seconds: 0.08, stops: 0.8 },
  ],
  'rose-window-rod': [
    { kind: 'lamps', look: 'panes', count: 8, each: 0.3, seconds: 0.3, stops: 0.8 },
  ],
  'still-on-line-rod': [{ kind: 'eclipse', look: 'deep', holds: 1.4, lasts: 1.8, seconds: 0.45 }],
  'night-light-rod': [
    {
      kind: 'aurora',
      look: 'sleepers',
      holds: 0.8,
      count: 3,
      slips: 0.7,
      lasts: 3,
      seconds: 0.12,
      stops: 0.8,
    },
  ],
};

/** A rod with its moment, if it is one of those. What it gave before it keeps. */
export function withOldMoment(rod: Rod): Rod {
  const moments = OLD_MOMENTS[rod.id];
  return moments ? { ...rod, gives: { ...rod.gives, moments } } : rod;
}
