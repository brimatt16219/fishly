import type { KiteRules } from './emberTypes.ts';
import { BLUFF_TOP, KITEHOOK_AT } from './places/kitehookBluff.ts';

/**
 * Fishing the cloud under Kitehook Bluff. The bait hangs from a kite, so a
 * cast there goes up instead of out: hold, and string runs off the reel and
 * the kite climbs through three layers of air; let go, and it stays. Hold too
 * long and the wind brings it down again, and up. Everything after that, the
 * wait, the bite and the fight, is as anywhere.
 *
 * The page draws it by these numbers and the room decides by them which layer
 * the bait hangs in (`packages/shared/src/kite.ts`).
 */
export const KITE: KiteRules = {
  area: 'ember-isles',
  habitat: 'low-cloud',
  top: BLUFF_TOP.map(([x, z]) => [x + KITEHOOK_AT.x, z + KITEHOOK_AT.z] as const),
  out: 5.4,
  hangs: { least: 0.7, most: 5.2 },
  climbs: 2.2,
  // A strong wind takes the string out faster, and none at all slower. There is always some lift.
  wind: { wind: 0.75, storm: 0.65, fog: 1.25 },
  bands: [
    { habitat: 'low-cloud', from: 0, name: 'Low' },
    { habitat: 'open-air', from: 0.36, name: 'Middle' },
    { habitat: 'high-air', from: 0.72, name: 'High' },
  ],
  own: 'three-heights',
};
