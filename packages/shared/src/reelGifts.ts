import type { GearGives } from '@fishly/content';

/*
 * Three gifts of a rod that change what lies on the reel (task 5.46). Like all of the reel they
 * only add, multiply, divide, compare and round, and like all help they ask for a hand:
 * whoever does nothing gets none of them. None of them can make a fight harder.
 *
 * - breathes: the bar is wider than its own width, narrows while it holds the fish and
 *   swells again while the fish is off it. Never narrower than its own width.
 * - glints: something bright lies on the track for a moment, and the bar over it brings the
 *   catch on.
 * - peg: a post in the track. A fish that darts past it runs into it and stands dazed.
 */

/** What gear gives, in seconds. */
export type GiftHelp = Pick<GearGives, 'breathes' | 'glints' | 'peg'>;

/** The same worked out per step. */
export interface GiftSteps {
  /** How many times its own width at its widest, and how much of that goes and comes in a step. */
  breathes?: { wide: number; narrows: number; swells: number };
  /** Steps from one to the next, how long each lies there, and what it brings. */
  glints?: { every: number; stays: number; brings: number };
  /** Where it stands, steps that a fish stands dazed, how often in a fight, and the least step that is a dart. */
  peg?: { at: number; stops: number; times: number; dart: number };
}

export interface GiftsKept {
  /** How swollen the bar is, from 0 to 1. */
  breath: number;
  /** The last glint that is done with, counted from 1, and the step one was taken at. */
  glint: number;
  tookAt: number;
  /** Times that a fish has run into the peg, the step of the last, and where it was a step ago. */
  bumps: number;
  bumpedAt: number;
  last?: number;
}

export const startGifts = (): GiftsKept => ({
  breath: 1,
  glint: 0,
  tookAt: Number.NEGATIVE_INFINITY,
  bumps: 0,
  bumpedAt: Number.NEGATIVE_INFINITY,
});

/** `fill` is what a step on the fish brings without help. */
export function giftSteps(help: GiftHelp, rate: number, fill: number): GiftSteps | undefined {
  const { breathes, glints, peg } = help;
  if (!breathes && !glints && !peg) return undefined;
  return {
    ...(breathes && {
      breathes: {
        wide: breathes.wide,
        narrows: 1 / (breathes.narrows * rate),
        swells: 1 / (breathes.swells * rate),
      },
    }),
    ...(glints && {
      glints: {
        every: Math.round(glints.every * rate),
        stays: Math.round(glints.stays * rate),
        brings: fill * rate * glints.seconds,
      },
    }),
    ...(peg && {
      peg: {
        at: peg.at,
        stops: Math.round(peg.stops * rate),
        times: peg.times,
        dart: peg.dart / rate,
      },
    }),
  };
}

/** How many times its own width the bar is. */
export const breathOf = (gifts: GiftSteps | undefined, kept: GiftsKept | undefined): number =>
  gifts?.breathes && kept ? 1 + (gifts.breathes.wide - 1) * kept.breath : 1;

/** Each lies far from the one before, and all over the middle of the track. */
const STRIDE = 0.618034;
const glintPlace = (n: number): number => 0.12 + 0.76 * (n * STRIDE - Math.floor(n * STRIDE));

/** The glint that lies on the track on a step, and the share of its time that is left. */
export function glintAt(
  gifts: GiftSteps | undefined,
  kept: GiftsKept | undefined,
  step: number,
): { n: number; at: number; left: number } | undefined {
  if (!gifts?.glints || !kept) return undefined;
  const { every, stays } = gifts.glints;
  const n = Math.floor(step / every);
  const age = step - n * every;
  if (n < 1 || n <= kept.glint || age >= stays) return undefined;
  return { n, at: glintPlace(n), left: 1 - age / stays };
}

/** What they do on a step: what is added to the catch, and for how many steps the fish stands. */
export function playGifts(
  gifts: GiftSteps,
  kept: GiftsKept,
  now: {
    step: number;
    bar: number;
    half: number;
    place: number;
    inside: boolean;
    helped: boolean;
    /** It is in the air, or lies still as it is: nothing stops it. */
    isAway: boolean;
  },
): { brings: number; stops: number } {
  const { step, bar, half, place, inside, helped, isAway } = now;
  const { breathes, peg } = gifts;
  const given = { brings: 0, stops: 0 };
  if (breathes) {
    // Without a hand on it, it only goes down.
    const by = inside || !helped ? -breathes.narrows : breathes.swells;
    kept.breath = Math.min(1, Math.max(0, kept.breath + by));
  }
  const glint = glintAt(gifts, kept, step);
  if (gifts.glints && glint && helped && Math.abs(glint.at - bar) <= half) {
    kept.glint = glint.n;
    kept.tookAt = step;
    given.brings = gifts.glints.brings;
  }
  if (peg) {
    const from = kept.last;
    kept.last = isAway ? undefined : place;
    if (from !== undefined && !isAway && helped && kept.bumps < peg.times) {
      const passed = (from < peg.at && place >= peg.at) || (from > peg.at && place <= peg.at);
      if (passed && Math.abs(place - from) >= peg.dart) {
        kept.bumps++;
        kept.bumpedAt = step;
        given.stops = peg.stops;
      }
    }
  }
  return given;
}
