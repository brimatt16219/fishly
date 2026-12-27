import type { OwnMoveId } from '@fishly/content';

/**
 * What the later ways to fight say of a step, besides where the marker is.
 *
 * A fish's path is one number a step. Those of the first eight ways end below 16
 * (`fishPath.ts`): the place, and the marks of a leap, a strike and a hold. A later way adds
 * sixteen times the number of its sign, and above that a second share, in 1,024ths, which
 * means something else for each sign. Whole numbers and powers of two, so every browser
 * reads what the server wrote.
 */
export const SIGNS = [
  'none',
  /** It slides, and the second share is where the slide ends. */
  'slides',
  'frosts',
  /** It is about to go out of sight, and is out of sight. */
  'digs',
  'hidden',
  /** It blinks at the second share, and will be there. */
  'blinks',
  /** Streaks before a gust, and the gust. The second share: 0 to the left, 1 to the right. */
  'gustComes',
  'gusts',
  /** Two markers, each the second share away from the place. */
  'pair',
  /** How big it is, from 0 to 1. */
  'swells',
  'shoulders',
  /** There is another at the second share, which is not the fish. */
  'twin',
  /** 1 while it listens. */
  'listens',
  /** The second share is the note that comes next. */
  'sings',
  /** 0 before the bow, 1 in it. */
  'bows',
  'shies',
  'slips',
  // The moves of the Mythics. The second share is how much of the move is done: 0 just before it.
  'lamp-round',
  'sunbeam',
  'tolling',
  'loose-thread',
  'cloud-over',
  'sun-out',
  'answering',
  'nodding-off',
  'downpour',
  'candle-down',
  'first-light',
  'heaving',
  'wing-dust',
  'new-moon',
  'settling-up',
  'fins-up',
  'going-up',
] as const satisfies readonly (string | OwnMoveId)[];
export type SignId = (typeof SIGNS)[number];

/** The first of the Mythics' own. */
const FIRST_OWN = SIGNS.indexOf('lamp-round');

const SIGN = 16;
const KINDS = 64;
const SHARES = 1024;

export interface FightSign {
  id: SignId;
  /** Whether it is a Mythic's own move. */
  isOwn: boolean;
  /** The second share, from 0 to 1. */
  share: number;
}

const NO_SIGN: FightSign = { id: 'none', isOwn: false, share: 0 };

/** What to add to a step for a sign. */
export function signed(id: SignId, share = 0): number {
  const whole = Math.round(Math.min(1, Math.max(0, share)) * SHARES);
  return SIGN * (SIGNS.indexOf(id) + KINDS * whole);
}

/** A step without its sign. */
export const unsigned = (step: number): number =>
  step >= SIGN ? step - Math.floor(step / SIGN) * SIGN : step;

export function signOf(step: number): FightSign {
  if (step < SIGN) return NO_SIGN;
  const all = Math.floor(step / SIGN);
  const kind = all % KINDS;
  const id = SIGNS[kind];
  if (!id) return NO_SIGN;
  return { id, isOwn: kind >= FIRST_OWN, share: Math.floor(all / KINDS) / SHARES };
}

/** About where a fish is that nobody sees: the bump, and no nearer. */
export const roughly = (place: number): number => (Math.floor(place * 10) + 0.5) / 10;
