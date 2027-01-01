import type { Placement } from '../types.ts';

/** The makes of a landing, as `tools/models/landings.py` builds them, besides the plain one of planks. */
export type LandingMake =
  | 'stone'
  | 'slate'
  | 'marble'
  | 'log'
  | 'salt'
  | 'iron'
  | 'lamp'
  | 'stripe'
  | 'marsh'
  | 'turf'
  | 'snow';

/**
 * What the landing of each place is made of. Every make is as wide, as long and
 * as high as the plain one, so no walkway or mooring depends on it. A place that
 * is not here keeps the plain one: Lanternquay, whose own it is, and the places
 * that the quay's carpenters built.
 */
export const LANDINGS: Readonly<Record<string, LandingMake>> = {
  dullstone: 'stone',
  'burnishaw/pint': 'stripe',
  'nodaway/west': 'log',
  candlemouth: 'lamp',
  'owlight/mounds': 'log',
  plughole: 'marble',
  'duskquill/cove': 'stripe',
  'duskquill/down': 'stone',
  'hollowkeel/row': 'salt',
  'hollowkeel/bar': 'salt',
  'hollowkeel/drizzle': 'marsh',
  'hollowkeel/light': 'lamp',
  'open-palm': 'salt',
  'cinderbloom-beds': 'slate',
  'longwhile/autumn': 'iron',
  'nodaway/hush': 'turf',
  'nodaway/toll': 'stone',
  'burnishaw/half': 'log',
  'burnishaw/south': 'iron',
  'burnishaw/patience': 'iron',
  'simmerdown/street': 'lamp',
  'simmerdown/sands': 'iron',
  'simmerdown/back': 'iron',
  'simmerdown/forts': 'log',
  'simmerdown/knoll': 'salt',
  'duskquill/flats': 'marble',
  'highlorn/gates': 'stone',
  'highlorn/lee': 'slate',
  'longwhile/spring': 'marble',
  'longwhile/summer': 'salt',
  'gracefall/turtle': 'salt',
  'highlorn/crown': 'slate',
  'nodaway/moon': 'marble',
  'nodaway/south': 'lamp',
  overlock: 'iron',
  'duskquill/crag': 'slate',
  'crookgable/evening': 'lamp',
  'crookgable/quay': 'iron',
  'owlight/orchard': 'turf',
  'owlight/moths': 'lamp',
  'owlight/landing': 'lamp',
  glasswrack: 'salt',
  'longwhile/south': 'stone',
  'thunderhearth/south': 'slate',
  'glowering/landing': 'slate',
  'duskquill/arrival': 'lamp',
  'owlight/bog': 'marsh',
  'rosewater/ebb': 'marble',
  'rosewater/front': 'stripe',
  'rosewater/arcade': 'marble',
  'gracefall/front': 'marble',
  'gracefall/west': 'stone',
  copperwood: 'log',
  'slagwater-cut': 'iron',
  'highlorn/bluff': 'stone',
  'rosewater/quarry': 'marble',
  'coral-steps': 'marble',
  'emberjaw-caldera': 'slate',
  'frostspire-reach': 'snow',
};

/** Which bell hangs at a landing of each make. */
const BELLS: Readonly<Record<LandingMake, string>> = {
  stone: 'landing-bell-stone',
  slate: 'landing-bell-stone',
  marble: 'landing-bell-stone',
  log: 'landing-bell-log',
  turf: 'landing-bell-log',
  snow: 'landing-bell-log',
  marsh: 'landing-bell-log',
  iron: 'landing-bell-iron',
  stripe: 'landing-bell-iron',
  lamp: 'landing-bell-lamp',
  salt: 'landing-bell-salt',
};

/** The bells stand in a player's way as the plain one does. */
export const LANDING_BLOCKING: Readonly<Record<string, number>> = Object.fromEntries(
  Object.values(BELLS).map((bell) => [bell, 0.7]),
);

/** The same spot, with the landing of its own place on it if it is one. */
export function ownLanding<Spot extends Pick<Placement, 'model'>>(place: string, spot: Spot): Spot {
  const make = LANDINGS[place];
  if (!make) return spot;
  if (spot.model === 'dock-straight') return { ...spot, model: `landing-${make}-straight` };
  if (spot.model === 'dock-end') return { ...spot, model: `landing-${make}-end` };
  if (spot.model === 'landing-bell') return { ...spot, model: BELLS[make] };
  return spot;
}
