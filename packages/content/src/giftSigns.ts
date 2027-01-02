import type { AuraInk, GearAuraShape } from './gearAuras.ts';
import type { GearGives } from './gearTypes.ts';

/*
 * The small sign of a quiet gift (task 5.145): a mark over the tip of the rod and a soft sound, at
 * the moment when the gift does its work. One that only multiplies has no such moment, and shows at
 * the cast, the bite or the catch instead. `fishing/giftSigns.ts` on the page says when each is due,
 * out of what the page knows already: no sign says anything of the fish before it is landed.
 */

export const SIGN_TIMES = [
  /** The float comes to lie. */
  'cast',
  /** A bite, of whatever it may be. */
  'bite',
  /** The fight begins. */
  'hooked',
  /** In the fight, as it happens. */
  'fight',
  /** The line parts, and is spliced. */
  'parted',
  /** The fish is out of the water, and everybody sees what it is. */
  'landed',
] as const;
export type SignTime = (typeof SIGN_TIMES)[number];

/** What sounds with it: a small bell, a tap on wood or a breath of air. */
export type SignVoice = 'bell' | 'tap' | 'air';

export interface GiftSign {
  at: SignTime;
  shape: GearAuraShape;
  ink: AuraInk;
  voice: SignVoice;
}

const WHITE = 0xffffff;
const GOLD: AuraInk = [0xffd84a, WHITE];
const WARM: AuraInk = [0xf08a3c, 0xffe0a0];
const SEA: AuraInk = [0x6fd3d6, WHITE];
const ICE: AuraInk = [WHITE, 0x8fc4de];
const LEAF: AuraInk = [0x9ad8a0, 0xe8fff4];
const ROSE: AuraInk = [0xf08aa8, 0xffc2d4];
const DUSK: AuraInk = [0xcfdcf6, 0x8fa4e8];

const sign = (at: SignTime, shape: GearAuraShape, ink: AuraInk, voice: SignVoice): GiftSign => ({
  at,
  shape,
  ink,
  voice,
});

/**
 * By gift. Where several are due at once the first in this list shows, so that there is never more
 * than one: the rarer ones stand before those that are always there.
 */
export const GIFT_SIGNS: Readonly<Partial<Record<keyof GearGives, GiftSign>>> = {
  // At the cast: what is in the water with the line, or ready in the rod.
  encore: sign('cast', 'notes', GOLD, 'bell'),
  shoal: sign('cast', 'wideRipple', SEA, 'air'),
  company: sign('cast', 'lamp', WARM, 'bell'),
  risk: sign('cast', 'flame', WARM, 'air'),
  when: sign('cast', 'streak', SEA, 'air'),
  byWeather: sign('cast', 'steam', ICE, 'air'),
  lends: sign('cast', 'crescent', DUSK, 'bell'),
  hearth: sign('cast', 'flame', WARM, 'air'),
  inCold: sign('cast', 'ember', WARM, 'air'),
  chill: sign('cast', 'bigFlake', ICE, 'air'),
  streak: sign('cast', 'streak', GOLD, 'air'),
  sprouts: sign('cast', 'bud', LEAF, 'tap'),
  forms: sign('cast', 'mask', DUSK, 'tap'),
  seasons: sign('cast', 'petal', ROSE, 'air'),
  pieces: sign('cast', 'paneTurned', WARM, 'tap'),
  heads: sign('cast', 'petal', WARM, 'air'),
  rings: sign('cast', 'bubble', GOLD, 'bell'),
  borrows: sign('cast', 'eye', GOLD, 'tap'),
  waters: sign('cast', 'wideRipple', DUSK, 'air'),
  plumb: sign('cast', 'drop', DUSK, 'tap'),
  keepsHole: sign('cast', 'crystal', ICE, 'tap'),
  asked: sign('cast', 'letter', GOLD, 'tap'),
  bait: sign('cast', 'moth', DUSK, 'air'),
  byBait: sign('cast', 'moth', WARM, 'air'),
  cast: sign('cast', 'streak', ICE, 'air'),
  // At the bite, whatever bites.
  outOfHours: sign('bite', 'crescent', DUSK, 'bell'),
  hook: sign('bite', 'drop', SEA, 'tap'),
  plays: sign('bite', 'note', GOLD, 'bell'),
  // As the fight begins.
  falls: sign('hooked', 'bigStar', WARM, 'bell'),
  nap: sign('hooked', 'sleep', DUSK, 'air'),
  reel: sign('hooked', 'plus', GOLD, 'bell'),
  // In the fight. Those that come more than once are heard again each time.
  hearts: sign('fight', 'bud', ROSE, 'bell'),
  spares: sign('fight', 'petal', LEAF, 'air'),
  frost: sign('fight', 'lamp', GOLD, 'bell'),
  beat: sign('fight', 'sleep', DUSK, 'bell'),
  strike: sign('fight', 'bigStar', SEA, 'tap'),
  hold: sign('fight', 'bone', ICE, 'tap'),
  peg: sign('fight', 'plus', WARM, 'tap'),
  glints: sign('fight', 'star', GOLD, 'bell'),
  ends: sign('fight', 'pair', GOLD, 'tap'),
  swaps: sign('fight', 'footLeft', ICE, 'tap'),
  breathes: sign('fight', 'bubble', SEA, 'air'),
  splice: sign('parted', 'wisp', WARM, 'tap'),
  // At the catch, when the fish is there for all to see.
  home: sign('landed', 'crystal', GOLD, 'bell'),
  chord: sign('landed', 'notes', GOLD, 'bell'),
  blessed: sign('landed', 'bigStar', GOLD, 'bell'),
  shiny: sign('landed', 'star', ICE, 'bell'),
  coats: sign('landed', 'pane', ROSE, 'bell'),
  helper: sign('landed', 'streak', ICE, 'air'),
  again: sign('landed', 'paneTurned', SEA, 'bell'),
  follows: sign('landed', 'paneTurned', LEAF, 'bell'),
  returns: sign('landed', 'note', ROSE, 'air'),
  knock: sign('landed', 'moon', GOLD, 'tap'),
  giants: sign('landed', 'moon', WARM, 'tap'),
  tinies: sign('landed', 'dot', ROSE, 'tap'),
  parts: sign('landed', 'coin', GOLD, 'bell'),
  cup: sign('landed', 'bubble', GOLD, 'bell'),
  refrain: sign('landed', 'note', WARM, 'bell'),
  seventh: sign('landed', 'plus', GOLD, 'bell'),
  mastery: sign('landed', 'bigStar', DUSK, 'bell'),
  leaves: sign('landed', 'lamp', GOLD, 'air'),
  hauls: sign('landed', 'coin', WARM, 'tap'),
  heavier: sign('landed', 'drop', WARM, 'tap'),
  xp: sign('landed', 'star', LEAF, 'bell'),
};

/** Gifts that have had a small scene of their own all along (`MomentShow`), and need no sign. */
export const OWN_SCENES: readonly (keyof GearGives)[] = [
  'asks',
  'dreams',
  'drinks',
  'copies',
  'gifts',
  'finds',
  'perfect',
  'moments',
];
