import type { RodMoment, RodMomentKind } from '@fishly/content';

/**
 * What a rod does in a fight that one can see (`RodMoment` in packages/content): waves that
 * cross the track, things that fall on it, lamps that light along it, a charge to fire, a lid
 * that slams down, a hand that snatches. Played by the page and by the room's replay alike, so
 * only adding, multiplying, dividing, comparing and rounding, and no chance that is not in the
 * steps themselves: nothing here tells the page anything about the fish.
 *
 * Whoever does nothing gains nothing. Each asks for a hand on the reel (`helped`), and each but
 * a thing to be caught, and the shove of a wave, for the bar on the fish.
 */

/** The numbers of each, worked out per step. `brings` is what it adds to the catch. */
export type MomentStep =
  | { kind: 'wave'; every: number; crosses: number; brings: number; carries: number }
  | { kind: 'charge'; holds: number; brings: number; burns: number }
  | {
      kind: 'falls';
      every: number;
      drops: number;
      stays: number;
      brings: number;
      near: number;
      far: number;
    }
  | { kind: 'lamps'; count: number; each: number; brings: number; stops: number }
  | { kind: 'slam'; holds: number; rests: number; brings: number; stops: number }
  | { kind: 'hand'; holds: number; brings: number; stops: number };

const NEVER = Number.NEGATIVE_INFINITY;

/** What a fight remembers of one of them. */
export interface MomentKept {
  /** How often it has done what it does. For what comes at set times, the last of them that is done with. */
  done: number;
  /** The step of the last time, and that of the last thing on the way there: a lamp lit, a fish shoved. */
  at: number;
  near: number;
  /** Steps on the fish towards the next. */
  held: number;
  /** Where on the track the thing is that falls now. */
  spot: number;
}

export interface MomentsKept {
  each: MomentKept[];
  /** The fish goes at half its speed until this step. */
  burnsUntil: number;
  /** How far the marker is from where its path has it, and how far it is still to be carried. */
  shift: number;
  shove: number;
}

export const startMoments = (moments: readonly MomentStep[]): MomentsKept => ({
  each: moments.map(() => ({ done: 0, at: NEVER, near: NEVER, held: 0, spot: 0.5 })),
  burnsUntil: NEVER,
  shift: 0,
  shove: 0,
});

/** `fill` is what a step on the fish brings without help. */
export function momentSteps(
  moments: readonly RodMoment[],
  rate: number,
  fill: number,
): MomentStep[] {
  const steps = (seconds: number): number => Math.round(seconds * rate);
  const inSteps = (one: RodMoment): MomentStep => {
    const brings = fill * rate * one.seconds;
    switch (one.kind) {
      case 'wave':
        return {
          kind: 'wave',
          every: steps(one.every),
          crosses: steps(one.crosses),
          brings,
          carries: one.carries,
        };
      case 'charge':
        return { kind: 'charge', holds: steps(one.holds), brings, burns: steps(one.burns) };
      case 'falls':
        return {
          kind: 'falls',
          every: steps(one.every),
          drops: steps(one.drops),
          stays: steps(one.stays),
          brings,
          near: one.near,
          far: one.far,
        };
      case 'lamps':
        return {
          kind: 'lamps',
          count: one.count,
          each: steps(one.each),
          brings,
          stops: steps(one.stops),
        };
      case 'slam':
        return {
          kind: 'slam',
          holds: steps(one.holds),
          rests: steps(one.rests),
          brings,
          stops: steps(one.stops),
        };
      case 'hand':
        return { kind: 'hand', holds: steps(one.holds), brings, stops: steps(one.stops) };
    }
  };
  return moments.map(inSteps);
}

type Of<K extends RodMomentKind> = Extract<MomentStep, { kind: K }>;

/** The front that crosses the track on a step: where it is, and which way it runs, 1 to the right. */
export function waveOn(
  { every, crosses }: Of<'wave'>,
  step: number,
): { n: number; at: number; way: 1 | -1 } | undefined {
  const n = Math.floor(step / every);
  const age = step - n * every;
  if (n < 1 || age > crosses) return undefined;
  const share = age / crosses;
  return n % 2 === 1 ? { n, at: share, way: 1 } : { n, at: 1 - share, way: -1 };
}

/** What falls or lies on the track on a step: how high it still is, 1 to 0, and what is left of its time there. */
export function fallOn(
  { every, drops, stays }: Of<'falls'>,
  kept: Pick<MomentKept, 'done' | 'spot'>,
  step: number,
): { n: number; at: number; high: number; left: number } | undefined {
  const n = Math.floor(step / every);
  const age = step - n * every;
  if (n < 1 || n <= kept.done || age >= drops + stays) return undefined;
  const lies = age - drops;
  return {
    n,
    at: kept.spot,
    high: lies >= 0 ? 0 : 1 - age / drops,
    left: lies < 0 ? 1 : 1 - lies / stays,
  };
}

export const lampsLit = ({ count, each }: Of<'lamps'>, { held }: Pick<MomentKept, 'held'>) =>
  Math.min(count, Math.floor(held / each));

/** How near a charge, a lid or a hand is to its moment, from 0 to 1. */
export const readyOf = (
  { holds }: Of<'charge' | 'slam' | 'hand'>,
  { held }: Pick<MomentKept, 'held'>,
): number => Math.min(1, held / holds);

/** Whether a press of the second button is of any use on a rod with these. */
export const takesPress = (moments: readonly MomentStep[] | undefined): boolean =>
  moments?.some(({ kind }) => kind === 'charge') ?? false;

/** How often one of a kind has done what it does. */
export function timesDone(
  kind: RodMomentKind,
  moments: readonly MomentStep[] | undefined,
  kept: MomentsKept | undefined,
): number {
  const index = moments?.findIndex((one) => one.kind === kind) ?? -1;
  return kept?.each[index]?.done ?? 0;
}

/** Another place for each thing that falls, spread evenly without chance. */
const STRIDE = 0.618034;
const spread = (n: number): number => n * STRIDE - Math.floor(n * STRIDE);
/** Nothing lies nearer an end of the track, and no marker is pushed nearer one. */
const EDGE = 0.07;
const inTrack = (at: number): number => Math.min(1 - EDGE, Math.max(EDGE, at));

function spotFor({ near, far }: Of<'falls'>, n: number, place: number): number {
  const away = near + (far - near) * spread(n * 3 + 1);
  const side = spread(n) < 0.5 ? -1 : 1;
  const first = place + side * away;
  return first === inTrack(first) ? first : inTrack(place - side * away);
}

/** Seconds that a wave takes to carry a fish as far as it does, as a share of its way across, and to let it go again. */
const CARRIED = 0.2;
const LET_GO = 1.5;

/** Where the marker is, with what a wave has made of its path. */
export const carried = (kept: MomentsKept | undefined, place: number): number =>
  !kept || kept.shift === 0 ? place : Math.min(0.96, Math.max(0.04, place + kept.shift));

export interface MomentNow {
  step: number;
  bar: number;
  half: number;
  /** Where the marker is on this step. */
  place: number;
  inside: boolean;
  helped: boolean;
  inTheAir: boolean;
  /** The second button went down. */
  pressed: boolean;
}

/** Plays one step of all of them: what is added to the catch, and for how many steps the fish stands. */
export function playMoments(
  moments: readonly MomentStep[],
  kept: MomentsKept,
  now: MomentNow,
): { brings: number; stops: number } {
  const given = { brings: 0, stops: 0 };
  moments.forEach((moment, i) => {
    const own = kept.each[i];
    if (!own) return;
    if (!plays(moment, own, kept, now)) return;
    own.at = now.step;
    given.brings += moment.brings;
    if ('stops' in moment) given.stops = Math.max(given.stops, moment.stops);
  });
  const wave = moments.find((one) => one.kind === 'wave');
  if (wave) carry(wave, kept, now);
  // Every other step the fish waits, which is half its speed.
  if (given.stops === 0 && now.step < kept.burnsUntil && now.step % 2 === 1 && !now.inTheAir) {
    given.stops = 1;
  }
  return given;
}

/** Whether one of them does what it does on this step. */
function plays(moment: MomentStep, own: MomentKept, all: MomentsKept, now: MomentNow): boolean {
  const { step, bar, half, place, inside, helped, inTheAir } = now;
  const holds = inside && helped && !inTheAir;
  switch (moment.kind) {
    case 'wave': {
      const front = waveOn(moment, step);
      if (!front || front.n <= own.done) return false;
      if ((place - front.at) * front.way > 0) return false;
      // Under a fish that is out of the water it goes by.
      own.done = front.n;
      if (holds) return true;
      if (helped && !inTheAir) {
        const off = bar - place;
        all.shove = Math.min(moment.carries, Math.max(-moment.carries, off));
        own.near = step;
      }
      return false;
    }
    case 'charge':
      // One that is full waits for the hand, for as long as it likes.
      if (now.pressed && holds && own.held >= moment.holds) {
        own.held = 0;
        own.done++;
        all.burnsUntil = step + moment.burns;
        return true;
      }
      if (holds && own.held < moment.holds && ++own.held === moment.holds) own.near = step;
      return false;
    case 'falls': {
      if (step >= moment.every && step % moment.every === 0) {
        own.spot = spotFor(moment, step / moment.every, place);
      }
      const thing = fallOn(moment, own, step);
      if (!thing || thing.high > 0 || !helped || Math.abs(thing.at - bar) > half) return false;
      own.done = thing.n;
      return true;
    }
    case 'lamps': {
      if (!holds) return false;
      own.held++;
      if (own.held % moment.each !== 0) return false;
      own.near = step;
      if (own.held < moment.count * moment.each) return false;
      own.held = 0;
      own.done++;
      return true;
    }
    case 'slam':
      if (!inside && !inTheAir) own.held = 0;
      if (!holds || step - own.at < moment.rests || ++own.held < moment.holds) return false;
      own.held = 0;
      own.done++;
      return true;
    case 'hand':
      if (!holds || ++own.held < moment.holds) return false;
      own.held = 0;
      own.done++;
      return true;
  }
}

/** Moves the marker as a wave carries it, and lets it back to its own path after. */
function carry(wave: Of<'wave'>, kept: MomentsKept, { inside }: MomentNow): void {
  if (inside) kept.shove = 0;
  if (kept.shove !== 0) {
    const by = wave.carries / Math.max(1, wave.crosses * CARRIED);
    const step = Math.min(by, Math.max(-by, kept.shove));
    kept.shift += step;
    kept.shove -= step;
    return;
  }
  const back = wave.carries / Math.max(1, wave.crosses * LET_GO);
  kept.shift = kept.shift > back ? kept.shift - back : kept.shift < -back ? kept.shift + back : 0;
}
