import type { MomentLook, RodMoment, RodMomentKind } from '@fishly/content';

/**
 * What a rod does in a fight that one can see (`RodMoment` in packages/content): waves that
 * cross the track, things that fall on it, a second fish, a tune, lamps that light along it, a charge to fire, a lid
 * that slams down, a hand that snatches. Played by the page and by the room's replay alike, so
 * only adding, multiplying, dividing, comparing and rounding, and no chance that is not in the
 * steps themselves: nothing here tells the page anything about the fish.
 *
 * Whoever does nothing gains nothing. Each asks for a hand on the reel (`helped`), and each but
 * a thing to be caught, a second fish and the shove of a wave, for the bar on the fish. What is
 * to be dodged asks for nothing, and hits whoever sleeps as well.
 */

/** The numbers of each, worked out per step. `brings` is what it adds to the catch. */
export type MomentStep = MomentRule & { look?: MomentLook };

type MomentRule =
  | { kind: 'works'; holds: number; brings: number; stops: number; slows: number }
  /** `stops`: 0 if it stays closed, and `melts` is how much of it goes in a step after it has caught the fish. */
  | {
      kind: 'closes';
      holds: number;
      to: number;
      brings: number;
      stops: number;
      melts: number;
      frosts: number;
    }
  | { kind: 'stairs'; count: number; bears: number; brings: number }
  | { kind: 'ribbons'; every: number; crosses: number; brings: number; stops: number }
  /** For these, what a step on the fish adds. */
  | { kind: 'pours'; lasts: number; brings: number }
  | { kind: 'stains'; grows: number; brings: number }
  | { kind: 'wisps'; left: number; brings: number }
  | { kind: 'foresees'; from: number; ahead: number; brings: number }
  /** `pushes` is how far the bar goes in a step. */
  | { kind: 'poles'; every: number; takes: number; pushes: number; brings: number }
  | { kind: 'pricks'; rests: number; brings: number; stops: number }
  /** `quick` is what a step adds under the second mask, and `brings` what the third pays. */
  | { kind: 'masks'; each: number; quick: number; brings: number }
  | {
      kind: 'wave';
      every: number;
      crosses: number;
      brings: number;
      carries: number;
      of?: 'leaves';
    }
  | { kind: 'charge'; holds: number; brings: number; burns: number }
  | {
      kind: 'falls';
      /** What it looks like, for the page. */
      of: 'dumpling' | 'crumb' | 'petal' | 'parcel';
      every: number;
      drops: number;
      stays: number;
      brings: number;
      near: number;
      far: number;
    }
  | { kind: 'lamps'; count: number; each: number; brings: number; stops: number }
  | { kind: 'slam'; holds: number; rests: number; brings: number; stops: number; of?: 'brick' }
  | { kind: 'stabs'; holds: number; count: number; apart: number; brings: number; stops: number }
  | {
      kind: 'decoy';
      holds: number;
      strays: number;
      swims: number;
      fools: number;
      brings: number;
      costs: number;
    }
  | { kind: 'hand'; holds: number; brings: number; stops: number }
  | { kind: 'grapnel'; holds: number; brings: number; stops: number }
  | { kind: 'drapes'; holds: number; brings: number; stops: number; of?: 'day' }
  | { kind: 'taps'; apart: number; round: number; brings: number; stops: number }
  | { kind: 'dodge'; every: number; drops: number; brings: number; near: number; far: number }
  | { kind: 'tiptoe'; from: number; brings: number; of?: 'ice' }
  | { kind: 'pair'; holds: number; strays: number; swims: number; brings: number }
  | { kind: 'whirl'; holds: number; turns: number; pulls: number; brings: number }
  | { kind: 'shots'; holds: number; most: number; brings: number; stops: number }
  | { kind: 'ring'; every: number; closes: number; window: number; most: number; brings: number }
  | {
      kind: 'breaks';
      holds: number;
      blows: number;
      brings: number;
      stops: number;
      pieces: number;
      stays: number;
      near: number;
      far: number;
    }
  | {
      kind: 'parry';
      every: number;
      flies: number;
      window: number;
      brings: number;
      costs: number;
      near: number;
      far: number;
    }
  | {
      kind: 'signs';
      count: number;
      apart: number;
      rests: number;
      stays: number;
      brings: number;
      stops: number;
    }
  /** What it brings is what each step on the fish adds while it is dark. */
  | { kind: 'eclipse'; holds: number; lasts: number; brings: number }
  /** What each fork brings. */
  | {
      kind: 'strikes';
      holds: number;
      count: number;
      slips: number;
      brings: number;
      stops: number;
    }
  | { kind: 'bombs'; fuse: number; rests: number; reach: number; brings: number; stops: number }
  /** `grows` is a share a step; `costs` what a step beside the middle would have brought. */
  | {
      kind: 'middle';
      from: number;
      to: number;
      grows: number;
      brings: number;
      costs: number;
    }
  | {
      kind: 'kicks';
      every: number;
      darts: number;
      stays: number;
      far: number;
      brings: number;
    }
  | { kind: 'grates'; holds: number; stays: number; reach: number; brings: number }
  /** What it brings is what each step on the fish adds while it is cross. */
  | { kind: 'temper'; lasts: number; narrower: number; brings: number }
  | {
      kind: 'spells';
      every: number;
      stays: number;
      brings: number;
      costs: number;
      stops: number;
      near: number;
      far: number;
    }
  /** What each curtain adds to each step on the fish. */
  | {
      kind: 'aurora';
      holds: number;
      count: number;
      slips: number;
      lasts: number;
      brings: number;
      stops: number;
    }
  | {
      kind: 'lines';
      holds: number;
      count: number;
      slips: number;
      brings: number;
      stops: number;
    }
  /** `lags` is the share of the way to the fish that the pale one swims in a step. */
  | { kind: 'echo'; lags: number; brings: number }
  /** `swims` is how far the fish goes aside in a step, at most. */
  | {
      kind: 'three';
      every: number;
      warns: number;
      swims: number;
      brings: number;
      costs: number;
      stops: number;
    }
  | {
      kind: 'stars';
      holds: number;
      drops: number;
      stays: number;
      count: number;
      near: number;
      far: number;
      brings: number;
      stops: number;
    }
  /** `brings` is what each step on the fish adds while it is open, and `gulps` what it takes as it shuts. */
  | {
      kind: 'hole';
      holds: number;
      turns: number;
      pulls: number;
      brings: number;
      gulps: number;
      stops: number;
    }
  | { kind: 'upside'; every: number; lasts: number; brings: number; stops: number }
  | {
      kind: 'seams';
      every: number;
      stays: number;
      stitches: number;
      apart: number;
      count: number;
      brings: number;
      stops: number;
    }
  | { kind: 'colours'; holds: number; brings: number; stops: number }
  /** `left`: steps of it from the start, let go before this fight. */
  | { kind: 'steam'; lasts: number; brings: number; left: number }
  | {
      kind: 'bounce';
      flies: number;
      rests: number;
      most: number;
      brings: number;
      near: number;
      far: number;
    }
  /** `drifts` is how far the cloud goes in one step. */
  | { kind: 'bolt'; holds: number; drifts: number; reach: number; brings: number; stops: number }
  | {
      kind: 'tune';
      beat: number;
      round: number;
      notes: readonly number[];
      window: number;
      sleeps: number;
      brings: number;
    };

/** Seconds in which ice that has caught its fish goes back to the ends of the track. */
const MELTS = 0.5;
/** The three places of `three`, and how far a fish can get to the safe one while they are lit. */
const PLACES = [0.2, 0.5, 0.8] as const;
const SHELTERS = 0.7;

const NEVER = Number.NEGATIVE_INFINITY;
/** How fast a second fish can swim, in track lengths a second. */
const SWIMS = 0.8;

/** What a fight remembers of one of them. */
export interface MomentKept {
  /** How often it has done what it does. For what comes at set times, the last of them that is done with. */
  done: number;
  /** The step of the last time, and that of the last thing on the way there: a lamp lit, a fish shoved. */
  at: number;
  near: number;
  /** Steps on the fish towards the next. For a tune the notes that were hit. */
  held: number;
  /** A second count: for a ring the hits in a row, for a rod in pieces those still to be gathered. */
  count: number;
  /** Where on the track the thing is that falls now, or the second fish. For a tune how near the fish is to nodding off for a step. */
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
  each: moments.map(() => ({ done: 0, at: NEVER, near: NEVER, held: 0, count: 0, spot: 0.5 })),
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
    const brings = 'seconds' in one ? fill * rate * one.seconds : 0;
    switch (one.kind) {
      case 'works':
        return {
          kind: 'works',
          holds: steps(one.holds),
          brings,
          stops: steps(one.stops),
          slows: steps(one.slows ?? 0),
        };
      case 'closes': {
        const holds = steps(one.holds);
        const melts = holds / Math.max(1, steps(MELTS));
        const [stops, frosts] = [steps(one.stops ?? 0), one.frosts ?? 0];
        return { kind: 'closes', holds, to: one.to, brings, stops, melts, frosts };
      }
      case 'stairs':
        return { kind: 'stairs', count: one.count, bears: steps(one.bears), brings };
      case 'ribbons':
        return {
          kind: 'ribbons',
          every: steps(one.every),
          crosses: steps(one.crosses),
          brings,
          stops: steps(one.stops),
        };
      case 'pours':
        return { kind: 'pours', lasts: steps(one.lasts), brings: fill * one.seconds };
      case 'stains':
        return { kind: 'stains', grows: steps(one.grows), brings: fill * one.seconds };
      case 'wisps':
        return { kind: 'wisps', left: one.left ?? 0, brings: fill * one.seconds };
      case 'foresees':
        return {
          kind: 'foresees',
          from: one.from,
          ahead: steps(one.ahead),
          brings: fill * one.seconds,
        };
      case 'poles': {
        const takes = steps(one.takes);
        const pushes = one.pushes / Math.max(1, takes);
        return { kind: 'poles', every: steps(one.every), takes, pushes, brings };
      }
      case 'pricks':
        return { kind: 'pricks', rests: steps(one.rests), brings, stops: steps(one.stops) };
      case 'masks':
        return { kind: 'masks', each: steps(one.each), quick: fill * one.quick, brings };
      case 'wave':
        return {
          kind: 'wave',
          every: steps(one.every),
          crosses: steps(one.crosses),
          brings,
          carries: one.carries,
          ...(one.of && { of: one.of }),
        };
      case 'charge':
        return { kind: 'charge', holds: steps(one.holds), brings, burns: steps(one.burns) };
      case 'falls':
        return {
          kind: 'falls',
          of: one.of ?? 'dumpling',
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
          ...(one.of && { of: one.of }),
        };
      case 'strikes':
        return {
          kind: 'strikes',
          holds: steps(one.holds),
          count: one.count,
          slips: steps(one.slips),
          brings,
          stops: steps(one.stops),
        };
      case 'bombs':
        return {
          kind: 'bombs',
          fuse: steps(one.fuse),
          rests: steps(one.rests),
          reach: one.reach,
          brings,
          stops: steps(one.stops),
        };
      case 'middle':
        return {
          kind: 'middle',
          from: one.from,
          to: one.to,
          grows: 1 / Math.max(1, one.grows * rate),
          brings: fill * one.seconds,
          costs: fill,
        };
      case 'kicks':
        return {
          kind: 'kicks',
          every: steps(one.every),
          darts: steps(one.darts),
          stays: steps(one.stays),
          far: one.far,
          brings,
        };
      case 'grates':
        return {
          kind: 'grates',
          holds: steps(one.holds),
          stays: steps(one.stays),
          reach: one.reach,
          brings,
        };
      case 'temper':
        return {
          kind: 'temper',
          lasts: steps(one.lasts),
          narrower: one.narrower,
          brings: fill * one.seconds,
        };
      case 'spells':
        return {
          kind: 'spells',
          every: steps(one.every),
          stays: steps(one.stays),
          brings,
          costs: fill * rate * one.costs,
          stops: steps(one.stops),
          near: one.near,
          far: one.far,
        };
      case 'aurora':
        return {
          kind: 'aurora',
          holds: steps(one.holds),
          count: one.count,
          slips: steps(one.slips),
          lasts: steps(one.lasts),
          brings: fill * one.seconds,
          stops: steps(one.stops),
        };
      case 'lines':
        return {
          kind: 'lines',
          holds: steps(one.holds),
          count: one.count,
          slips: steps(one.slips),
          brings,
          stops: steps(one.stops),
        };
      case 'echo':
        return {
          kind: 'echo',
          lags: 1 / Math.max(1, one.lags * rate),
          brings: fill * one.seconds,
        };
      case 'three':
        return {
          kind: 'three',
          every: steps(one.every),
          warns: steps(one.warns),
          swims: SHELTERS / Math.max(1, one.warns * rate),
          brings,
          costs: fill * rate * one.costs,
          stops: steps(one.stops),
        };
      case 'stars':
        return {
          kind: 'stars',
          holds: steps(one.holds),
          drops: steps(one.drops),
          stays: steps(one.stays),
          count: one.count,
          near: one.near,
          far: one.far,
          brings,
          stops: steps(one.stops),
        };
      case 'hole':
        return {
          kind: 'hole',
          holds: steps(one.holds),
          turns: steps(one.lasts),
          pulls: one.pulls,
          brings: fill * one.seconds,
          gulps: fill * rate * one.gulp,
          stops: steps(one.stops),
        };
      case 'upside':
        return {
          kind: 'upside',
          every: steps(one.every),
          lasts: steps(one.lasts),
          brings,
          stops: steps(one.stops),
        };
      case 'seams':
        return {
          kind: 'seams',
          every: steps(one.every),
          stays: steps(one.stays),
          stitches: one.stitches,
          apart: one.apart,
          count: one.count,
          brings,
          stops: steps(one.stops),
        };
      case 'colours':
        return { kind: 'colours', holds: steps(one.holds), brings, stops: steps(one.stops) };
      case 'stabs':
        return {
          kind: 'stabs',
          holds: steps(one.holds),
          count: one.count,
          apart: steps(one.apart),
          brings,
          stops: steps(one.stops),
        };
      case 'decoy':
        return {
          kind: 'decoy',
          holds: steps(one.holds),
          strays: one.strays,
          swims: SWIMS / rate,
          fools: steps(one.fools),
          brings,
          costs: fill * rate * one.costs,
        };
      case 'drapes':
        return {
          kind: 'drapes',
          holds: steps(one.holds),
          brings,
          stops: steps(one.stops),
          ...(one.of && { of: one.of }),
        };
      case 'hand':
      case 'grapnel':
        return { kind: one.kind, holds: steps(one.holds), brings, stops: steps(one.stops) };
      case 'taps':
        return {
          kind: 'taps',
          apart: steps(one.apart),
          round: one.round,
          brings,
          stops: steps(one.stops),
        };
      case 'dodge': {
        const { near, far } = one;
        const [every, drops] = [steps(one.every), steps(one.drops)];
        // What it brings is a loss.
        return { kind: 'dodge', every, drops, brings: -brings, near, far };
      }
      case 'tiptoe':
        return { kind: 'tiptoe', from: one.from, brings, ...(one.of && { of: one.of }) };
      case 'signs':
        return {
          kind: 'signs',
          count: one.count,
          apart: one.apart,
          rests: steps(one.rests),
          stays: steps(one.stays),
          brings,
          stops: steps(one.stops),
        };
      case 'eclipse':
        return {
          kind: 'eclipse',
          holds: steps(one.holds),
          lasts: steps(one.lasts),
          brings: fill * one.seconds,
        };
      case 'pair': {
        const holds = Math.round(one.share / fill);
        return { kind: 'pair', holds, strays: one.strays, swims: SWIMS / rate, brings };
      }
      case 'whirl':
        return {
          kind: 'whirl',
          holds: steps(one.holds),
          turns: steps(one.turns),
          pulls: one.pulls,
          brings,
        };
      case 'shots': {
        const [holds, stops] = [steps(one.aims), steps(one.stops)];
        return { kind: 'shots', holds, most: one.most, brings, stops };
      }
      case 'ring':
        return {
          kind: 'ring',
          every: steps(one.every),
          closes: steps(one.closes),
          window: steps(one.window),
          most: one.most,
          brings,
        };
      case 'breaks':
        return {
          kind: 'breaks',
          holds: steps(one.holds),
          blows: one.blows,
          brings,
          stops: steps(one.stops),
          pieces: one.pieces,
          stays: steps(one.stays),
          near: one.near,
          far: one.far,
        };
      case 'parry':
        return {
          kind: 'parry',
          every: steps(one.every),
          flies: steps(one.flies),
          window: steps(one.window),
          brings,
          costs: fill * rate * one.costs,
          near: one.near,
          far: one.far,
        };
      case 'steam':
        // What it adds in each step on the fish.
        return {
          kind: 'steam',
          lasts: steps(one.lasts),
          brings: fill * one.seconds,
          left: steps(one.left ?? 0),
        };
      case 'bounce':
        return {
          kind: 'bounce',
          flies: steps(one.flies),
          rests: steps(one.rests),
          most: one.most,
          brings,
          near: one.near,
          far: one.far,
        };
      case 'bolt':
        return {
          kind: 'bolt',
          holds: steps(one.holds),
          drifts: one.drifts / rate,
          reach: one.reach,
          brings,
          stops: steps(one.stops),
        };
      case 'tune':
        return {
          kind: 'tune',
          beat: steps(one.beat),
          round: one.round,
          notes: one.notes,
          window: steps(one.window),
          sleeps: one.sleeps,
          brings,
        };
    }
  };
  return moments.map((one) => {
    const look = 'look' in one ? one.look : undefined;
    return look ? { ...inSteps(one), look } : inSteps(one);
  });
}

type Of<K extends RodMomentKind> = Extract<MomentStep, { kind: K }>;

/** How much of the track is closed at each end. */
export const closedBy = ({ holds, to }: Of<'closes'>, { held }: Pick<MomentKept, 'held'>): number =>
  to * Math.min(1, held / holds);
/** How dark the stain on a fish is, 0 to 1. */
export const stainOf = ({ grows }: Of<'stains'>, { held }: Pick<MomentKept, 'held'>): number =>
  Math.min(1, held / grows);
/** Which of the three masks looks on, 0 to 2, and how much of its time is over. */
export function maskOn(
  { each }: Of<'masks'>,
  { held }: Pick<MomentKept, 'held'>,
): { face: number; share: number } {
  const n = Math.floor(held / each);
  return { face: n % 3, share: held / each - n };
}
/** The ribbon that floats by on a step, if it has not been met yet. */
export function ribbonOn(
  ribbons: Of<'ribbons'>,
  { done }: Pick<MomentKept, 'done'>,
  step: number,
): { n: number; at: number; way: 1 | -1 } | undefined {
  const front = waveOn(ribbons, step);
  return front && front.n > done ? front : undefined;
}

/** The front that crosses the track on a step: where it is, and which way it runs, 1 to the right. */
export function waveOn(
  { every, crosses }: Pick<Of<'wave'>, 'every' | 'crosses'>,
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

/** What comes down on the bar on a step: where, and how high it still is, 1 to 0. */
export function dodgeOn(
  { every, drops }: Of<'dodge'>,
  { spot }: Pick<MomentKept, 'spot'>,
  step: number,
): { n: number; at: number; high: number } | undefined {
  const n = Math.floor(step / every);
  const age = step - n * every;
  if (n < 1 || age > drops) return undefined;
  return { n, at: spot, high: 1 - age / drops };
}

/** Before its first note a tune has so many beats of rest. */
const REST = 3;
/** The step on which a note of a tune is to be hit, counted from 1. */
export function noteAt({ beat, round, notes }: Of<'tune'>, n: number): number {
  const rounds = Math.floor((n - 1) / notes.length);
  return (REST + rounds * round + (notes[n - 1 - rounds * notes.length] ?? 0)) * beat;
}
/** The first note that is not yet to be hit `late` steps before a step. */
export function noteAfter(tune: Of<'tune'>, step: number): number {
  const whole = tune.round * tune.beat;
  let n = Math.max(0, Math.floor((step - REST * tune.beat) / whole)) * tune.notes.length + 1;
  while (noteAt(tune, n) < step) n++;
  return n;
}
/** The notes that are on their way on a step, or just gone by: how many steps until each, and whether it is done with. */
export function notesOn(
  tune: Of<'tune'>,
  { done }: Pick<MomentKept, 'done'>,
  step: number,
  ahead: number,
): { n: number; in: number; isDone: boolean }[] {
  const all: { n: number; in: number; isDone: boolean }[] = [];
  for (let n = noteAfter(tune, step - tune.window); noteAt(tune, n) - step <= ahead; n++) {
    all.push({ n, in: noteAt(tune, n) - step, isDone: n <= done });
  }
  return all;
}
/** How sleepy a tune has made the fish, 0 to 1. */
export const sleepyOf = ({ sleeps }: Of<'tune'>, { held }: Pick<MomentKept, 'held'>): number =>
  Math.min(1, held / sleeps);

/** Whether the fish waits a step now and then, and is not held still. */
export const isDrowsy = (
  moments: readonly MomentStep[] | undefined,
  kept: MomentsKept | undefined,
  step: number,
): boolean =>
  kept !== undefined &&
  (step <= kept.burnsUntil ||
    (moments?.some((moment, i) => {
      const own = kept.each[i];
      if (moment.kind === 'masks') return own && maskOn(moment, own).face === 0;
      return moment.kind === 'tune' && own && own.held > 0 && own.held < moment.sleeps;
    }) ??
      false));

/** How many of the taps that wring a fish out have counted. */
export const tapsIn = ({ round }: Of<'taps'>, { done }: Pick<MomentKept, 'done'>): number =>
  done % round;

/** How near a charge, a lid or a hand is to its moment, or a second fish to the pocket, from 0 to 1. */
export const readyOf = (
  {
    holds,
  }: Of<
    | 'works'
    | 'closes'
    | 'bolt'
    | 'charge'
    | 'slam'
    | 'hand'
    | 'grapnel'
    | 'drapes'
    | 'pair'
    | 'whirl'
    | 'shots'
    | 'breaks'
    | 'stabs'
    | 'decoy'
    | 'eclipse'
    | 'strikes'
    | 'grates'
    | 'aurora'
    | 'lines'
    | 'stars'
    | 'hole'
    | 'colours'
  >,
  { held }: Pick<MomentKept, 'held'>,
): number => Math.min(1, held / holds);

/** How far a whirlpool has turned, or a hole has run, 0 to 1, while one is open. Its eye is at `spot`. */
export function whirlOn(
  { turns }: Of<'whirl' | 'hole'>,
  { near }: Pick<MomentKept, 'near'>,
  step: number,
): number | undefined {
  const age = step - near;
  return age >= 0 && age <= turns ? age / turns : undefined;
}

/** The ring that closes on a step: which it is, counted from 1, and how far it is from meeting, 1 to 0. Below 0 it has just met. */
export function ringOn(
  { every, closes, window }: Of<'ring'>,
  { done }: Pick<MomentKept, 'done'>,
  step: number,
): { n: number; away: number; isNow: boolean } | undefined {
  const n = Math.max(1, done + 1, Math.ceil((step - window) / every));
  const until = n * every - step;
  return until > closes ? undefined : { n, away: until / closes, isNow: Math.abs(until) <= window };
}

/** Blows struck since it was last whole. */
export const blowsOf = ({ blows }: Of<'breaks'>, { done, count }: MomentKept): number =>
  count > 0 ? blows : done % blows;

/** How long the `n`th of what is to be parried flies: every second one is quicker. */
const flightOf = ({ flies }: Of<'parry'>, n: number): number =>
  n % 2 === 0 ? Math.round((flies * 2) / 3) : flies;
/**
 * What flies at the mark on a step: which it is, where the mark is, from which end it comes (1 from
 * the right), how far it still is, 1 to 0, and whether a press is good. It arrives `flies` after its turn.
 */
export function parryOn(
  moment: Of<'parry'>,
  { done, spot }: Pick<MomentKept, 'done' | 'spot'>,
  step: number,
): { n: number; at: number; from: 1 | -1; away: number; isNow: boolean } | undefined {
  const n = Math.floor(step / moment.every);
  if (n < 1 || n <= done) return undefined;
  const until = n * moment.every + moment.flies - step;
  const flight = flightOf(moment, n);
  if (until > flight || until < -moment.window) return undefined;
  const isNow = Math.abs(until) <= moment.window;
  return { n, at: spot, from: spot < 0.5 ? 1 : -1, away: Math.max(0, until / flight), isNow };
}

/** The step on which the ball of a rod that has one was last thrown or bounced: the first after a rest. */
const thrownAt = ({ rests }: Of<'bounce'>, { near }: Pick<MomentKept, 'near'>): number =>
  Math.max(rests, near);
/**
 * The ball on a step: where it will come down, where it is over the track now, and how high, 1 to 0.
 * It goes over from where it bounced before, which is in `held`. Nothing while there is none.
 */
export function ballOn(
  ball: Of<'bounce'>,
  own: Pick<MomentKept, 'near' | 'spot' | 'held' | 'count'>,
  step: number,
): { lands: number; at: number; high: number; until: number } | undefined {
  const age = step - thrownAt(ball, own);
  if (age < 0) return undefined;
  const share = Math.min(1, age / ball.flies);
  // One that is thrown anew comes from above, and one that has bounced goes up first.
  const high = own.count > 0 ? 4 * share * (1 - share) : 1 - share * share;
  const from = own.count > 0 ? own.held : own.spot;
  return {
    lands: own.spot,
    at: from + (own.spot - from) * share,
    high,
    until: ball.flies - age,
  };
}

/** What is left of the steam that a rod blows off, in steps: 0 while none does. */
export function steamLeft(
  { lasts, left }: Of<'steam'>,
  { done, at }: Pick<MomentKept, 'done' | 'at'>,
  step: number,
): number {
  return Math.max(0, done > 0 ? at + lasts - step : left - step);
}
/** Whether there is a full tank that has not been let go. */
export const isFull = ({ left }: Of<'steam'>, { done }: Pick<MomentKept, 'done'>): boolean =>
  left === 0 && done === 0;

/** Whether a blade is lunging now, and how many times it has in this bout. */
export const lungesOf = (
  { holds }: Of<'stabs'>,
  { held, count }: Pick<MomentKept, 'held' | 'count'>,
): number | undefined => (held >= holds ? count : undefined);

/** How near the dark fish is to having fooled whoever is after it, 0 to 1. */
export const fooledBy = ({ fools }: Of<'decoy'>, { count }: Pick<MomentKept, 'count'>): number =>
  Math.min(1, count / fools);

/** Where three signs lie round their middle, by their order: each way of it can be gone without crossing a later one. */
const SIGNS = [
  [0, 1, -1],
  [-1, 0, 1],
  [0, -1, 1],
  [1, 0, -1],
] as const;
/** How near the middle of the bar has to come to one, as a share of how far they lie apart. */
const TOUCHES = 0.4;
/** The signs that lie on the track on a step: where each is, and how many have been touched. */
export function signsOn(
  { apart, stays }: Of<'signs'>,
  { near, done, count, spot }: Pick<MomentKept, 'near' | 'done' | 'count' | 'spot'>,
  step: number,
): { at: number[]; lit: number; left: number } | undefined {
  const age = step - near;
  if (age < 0 || age >= stays) return undefined;
  const order = SIGNS[done % SIGNS.length] ?? SIGNS[0];
  return { at: order.map((by) => spot + by * apart), lit: count, left: 1 - age / stays };
}

/** What is left of the dark on a step, 1 to 0, while the moon is before the sun. */
export function darkLeft(
  { lasts }: Of<'eclipse'>,
  { near }: Pick<MomentKept, 'near'>,
  step: number,
): number {
  const age = step - near;
  return age >= 0 && age < lasts ? 1 - age / lasts : 0;
}

/** The bomb that lies on the track on a step: where, and what is left of its fuse, 1 to 0. */
export function bombOn(
  { fuse }: Of<'bombs'>,
  { near, spot }: Pick<MomentKept, 'near' | 'spot'>,
  step: number,
): { at: number; left: number } | undefined {
  const age = step - near;
  return age >= 0 && age < fuse ? { at: spot, left: 1 - age / fuse } : undefined;
}
/** How near the next bomb is, 0 to 1: at 1 the second key lays it. */
export function bombReady(
  { fuse, rests }: Of<'bombs'>,
  { near }: Pick<MomentKept, 'near'>,
  step: number,
): number {
  if (near === NEVER) return 1;
  return Math.min(1, Math.max(0, (step - near - fuse) / Math.max(1, rests)));
}

/** How much of the bar counts of a rod that only listens to its middle, as a share of its width. */
export const middleOf = ({ from, to }: Of<'middle'>, { held }: Pick<MomentKept, 'held'>): number =>
  from + (to - from) * held;

/** The share of the time between two kicks in which one sees that the fish is about to. */
const FLINCHES = 0.14;
/** A kick on a step: which way it goes, and whether the fish only flinches yet, is off, or on its way back. */
export function kickOn(
  { every, darts, stays }: Of<'kicks'>,
  { spot }: Pick<MomentKept, 'spot'>,
  step: number,
): { way: 1 | -1; phase: 'flinches' | 'gone' | 'back' } | undefined {
  if (step < every) return undefined;
  const age = (step % every) - Math.round(every * FLINCHES);
  const way = spot > 0 ? 1 : -1;
  if (age < 0) return { way, phase: 'flinches' };
  return { way, phase: age < darts + stays ? 'gone' : 'back' };
}

/** The bars that keep a fish in on a step: the two places, and what is left of their time, 1 to 0. */
export function gratesOn(
  { stays, reach }: Of<'grates'>,
  { near, spot }: Pick<MomentKept, 'near' | 'spot'>,
  step: number,
): { from: number; to: number; left: number } | undefined {
  const age = step - near;
  if (age < 0 || age >= stays) return undefined;
  return { from: spot - reach, to: spot + reach, left: 1 - age / stays };
}

/** What is left of a rod's temper on a step, 1 to 0, and none if nothing has slipped. */
export function crossLeft(
  { lasts }: Of<'temper'>,
  { near }: Pick<MomentKept, 'near'>,
  step: number,
): number {
  const age = step - near;
  return age >= 0 && age < lasts ? 1 - age / lasts : 0;
}
/** The share of its temper in which the bar draws in, and in which it lets out again. */
const DRAWS_IN = 0.1;
/** How wide the bar is of what it would be: narrower while the rod is cross. */
export function narrowed(
  moments: readonly MomentStep[] | undefined,
  kept: MomentsKept | undefined,
  step: number,
): number {
  let share = 1;
  moments?.forEach((moment, i) => {
    const own = kept?.each[i];
    if (moment.kind !== 'temper' || !own) return;
    const left = crossLeft(moment, own, step);
    if (left > 0) share -= moment.narrower * Math.min(1, left / DRAWS_IN, (1 - left) / DRAWS_IN);
  });
  return share;
}

/** Of so many spells this share is good. */
const GOOD_ONES = 0.6;
/** The spell that lies on the track on a step: where, which kind, whether it works yet, and what is left of it, 1 to 0. */
export function spellOn(
  { every, stays }: Of<'spells'>,
  { held, spot }: Pick<MomentKept, 'held' | 'spot'>,
  step: number,
): { n: number; at: number; isGood: boolean; isReady: boolean; left: number } | undefined {
  const n = Math.floor(step / every);
  const age = step - n * every;
  if (n < 1 || n <= held || age >= stays) return undefined;
  const isGood = spread(n * 2) < GOOD_ONES;
  return { n, at: spot, isGood, isReady: age >= stays * SETTLES, left: 1 - age / stays };
}

/** Whether the whole sky is lit on a step. */
export const isSkyFull = (
  { lasts, count }: Of<'aurora'>,
  { at, count: lit }: Pick<MomentKept, 'at' | 'count'>,
  step: number,
): boolean => lit === count && step - at < lasts;

/** Three places that are lit on a step: where, which of them is safe, and how near the stroke is, 0 to 1. */
export function threeOn(
  { every, warns }: Of<'three'>,
  { spot }: Pick<MomentKept, 'spot'>,
  step: number,
): { at: readonly number[]; safe: number; near: number } | undefined {
  if (step < every) return undefined;
  const age = step % every;
  return age < warns
    ? { at: PLACES, safe: PLACES.indexOf(spot as 0.5), near: age / warns }
    : undefined;
}

/** The star that falls or lies on the track on a step: how high it still is, 1 to 0, and what is left of its time. */
export function starOn(
  { drops, stays }: Of<'stars'>,
  { near, spot }: Pick<MomentKept, 'near' | 'spot'>,
  step: number,
): { at: number; high: number; left: number } | undefined {
  const age = step - near;
  if (age < 0 || age >= drops + stays) return undefined;
  const lies = age - drops;
  return {
    at: spot,
    high: lies >= 0 ? 0 : 1 - age / drops,
    left: lies < 0 ? 1 : 1 - lies / stays,
  };
}

/** Whether everything is upside down on a step, and how far through that it is, 0 to 1. */
export function upsideOn({ every, lasts }: Of<'upside'>, step: number): number | undefined {
  const age = step % every;
  return step >= every && age < lasts ? age / lasts : undefined;
}

/** The seam that gapes on a step: where its stitches lie, which of them are sewn, and what is left of its time. */
export function seamOn(
  { stays, stitches, apart }: Of<'seams'>,
  { near, spot, held }: Pick<MomentKept, 'near' | 'spot' | 'held'>,
  step: number,
): { stitches: { at: number; isSewn: boolean }[]; left: number } | undefined {
  const age = step - near;
  if (age < 0 || age >= stays) return undefined;
  let sewn = held;
  const all = Array.from({ length: stitches }, (_, k) => {
    // `held` keeps them as the digits of a number: 1 for the first, 2 for the second, 4 for the third.
    const isSewn = sewn % 2 === 1;
    sewn = Math.floor(sewn / 2);
    return { at: spot + (k - (stitches - 1) / 2) * apart, isSewn };
  });
  return { stitches: all, left: 1 - age / stays };
}

/** The colours there are. The last of them makes the bow whole. */
export const COLOURS = 7;
/** Whether the colour that has just come holds the fish, and whether it is worth something. */
const colourStops = (n: number): boolean => n === COLOURS || n % 2 === 0;
const colourBrings = (n: number): boolean => n % 2 === 1;

/** Small fish that still lie ready. */
export const shotsLeft = ({ most }: Of<'shots'>, { done }: Pick<MomentKept, 'done'>): number =>
  Math.max(0, most - done);

const PRESSED = ['charge', 'tune', 'shots', 'ring', 'parry', 'bombs'] as const;
/** Whether a press of the second button is of any use on a rod with these. */
export const takesPress = (moments: readonly MomentStep[] | undefined): boolean =>
  moments?.some(
    (one) => PRESSED.some((kind) => kind === one.kind) || (one.kind === 'steam' && one.left === 0),
  ) ?? false;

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

function spotFor(
  { near, far }: Of<'falls' | 'dodge' | 'breaks' | 'parry' | 'bounce' | 'spells' | 'stars'>,
  n: number,
  place: number,
): number {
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
  /** The reel itself was pressed or let go on this step. */
  tapped: boolean;
  /** How much of the catch is done. */
  progress: number;
  /** The fish has hardly left the bar so far. */
  isClean: boolean;
}

/** Plays one step of all of them: what is added to the catch, for how many steps the fish stands, and how far the bar is pushed. */
export function playMoments(
  moments: readonly MomentStep[],
  kept: MomentsKept,
  now: MomentNow,
): { brings: number; stops: number; pushes: number; frosts: number } {
  const given = { brings: 0, stops: 0, pushes: 0, frosts: 0 };
  moments.forEach((moment, i) => {
    const own = kept.each[i];
    if (!own) return;
    if (stands(moment, own, now)) given.stops = Math.max(given.stops, 1);
    if (moment.kind === 'steam' && steamLeft(moment, own, now.step) > 0) {
      if (now.inside && now.helped && !now.inTheAir) given.brings += moment.brings;
    }
    if (moment.kind === 'eclipse' && darkLeft(moment, own, now.step) > 0) {
      if (now.inside && now.helped && !now.inTheAir) given.brings += moment.brings;
    }
    if (moment.kind === 'hole' && (whirlOn(moment, own, now.step) ?? 1) < 1) {
      if (now.inside && now.helped && !now.inTheAir) given.brings += moment.brings;
    }
    if (moment.kind === 'middle') given.brings += minds(moment, own, now);
    if (now.inside && now.helped && !now.inTheAir) {
      if (moment.kind === 'temper' && crossLeft(moment, own, now.step) > 0) {
        given.brings += moment.brings;
      }
      if (moment.kind === 'aurora') given.brings += moment.brings * own.count;
    }
    if (moment.kind === 'echo' && follows(moment, own, now)) given.brings += moment.brings;
    given.brings += seeps(moment, own, now);
    if (moment.kind === 'poles') given.pushes = poled(moment, own, now);
    if (!plays(moment, own, kept, now)) return;
    own.at = now.step;
    given.brings += worthOf(moment, own);
    if (moment.kind === 'closes') given.frosts = moment.frosts;
    // Taps add up to one good wring.
    const isLast =
      moment.kind === 'taps'
        ? tapsIn(moment, own) === 0
        : moment.kind === 'strikes' || moment.kind === 'stars' || moment.kind === 'seams'
          ? own.count === moment.count
          : moment.kind === 'colours'
            ? colourStops(own.count)
            : moment.kind === 'spells'
              ? own.count > 0
              : moment.kind === 'three'
                ? own.count === SAFE
                : moment.kind === 'ribbons'
                  ? own.count === 0
                  : moment.kind !== 'stabs' || own.count === 0;
    const stops = 'stops' in moment && isLast;
    if (stops) given.stops = Math.max(given.stops, moment.stops);
  });
  const closes = moments.findIndex((one) => one.kind === 'closes');
  const [closing, closed] = [moments[closes], kept.each[closes]];
  if (closing?.kind === 'closes' && closed) confine(closing, closed, kept, now);
  const wave = moments.find((one) => one.kind === 'wave');
  if (wave) carry(wave, kept, now);
  const whirl = moments.findIndex((one) => one.kind === 'whirl' || one.kind === 'hole');
  const [turning, eye] = [moments[whirl], kept.each[whirl]];
  if ((turning?.kind === 'whirl' || turning?.kind === 'hole') && eye) draw(turning, eye, kept, now);
  const kicks = moments.findIndex((one) => one.kind === 'kicks');
  const [kicking, kicked] = [moments[kicks], kept.each[kicks]];
  if (kicking?.kind === 'kicks' && kicked) kick(kicking, kicked, kept, now);
  const grates = moments.findIndex((one) => one.kind === 'grates');
  const [grate, caught] = [moments[grates], kept.each[grates]];
  if (grate?.kind === 'grates' && caught) pen(grate, caught, kept, now);
  const three = moments.findIndex((one) => one.kind === 'three');
  const [lit, safe] = [moments[three], kept.each[three]];
  if (lit?.kind === 'three' && safe) shelter(lit, safe, kept, now);
  // Every other step the fish waits, which is half its speed.
  if (given.stops === 0 && now.step < kept.burnsUntil && now.step % 2 === 1 && !now.inTheAir) {
    given.stops = 1;
  }
  return given;
}

/** What it brings at this very moment. */
function worthOf(moment: MomentStep, { count, at, near }: MomentKept): number {
  if (moment.kind === 'ring' || moment.kind === 'bounce' || moment.kind === 'strikes') {
    return moment.brings * count;
  }
  // Letting go brings nothing by itself: what follows does.
  if (moment.kind === 'steam' || moment.kind === 'eclipse' || moment.kind === 'middle') return 0;
  if (moment.kind === 'temper' || moment.kind === 'aurora') return 0;
  if (moment.kind === 'spells') return count > 0 ? moment.brings : -moment.costs;
  // These count with every step, and not for having begun or ended.
  if (moment.kind === 'pours' || moment.kind === 'stains' || moment.kind === 'wisps') return 0;
  if (moment.kind === 'foresees') return 0;
  // By turns: a little nearer, or a fish that stops.
  if (moment.kind === 'ribbons') return count > 0 ? moment.brings : 0;
  // What it remembers counts for as long as it is held, and not for being found.
  if (moment.kind === 'echo') return 0;
  if (moment.kind === 'three') return count === SAFE ? moment.brings : -moment.costs;
  // The last of them brings the others with it.
  if (moment.kind === 'stars' || moment.kind === 'seams') {
    return moment.brings * (count === moment.count ? 2 : 1);
  }
  if (moment.kind === 'hole') return moment.gulps;
  if (moment.kind === 'colours') return colourBrings(count) ? moment.brings : 0;
  // Sent back, or not.
  if (moment.kind === 'parry') return count > 0 ? moment.brings : -moment.costs;
  // Fooled on this step, or not.
  if (moment.kind === 'decoy') return near === at ? -moment.costs : moment.brings;
  return moment.brings;
}

/** What a step brings on a bar of which only the middle counts, and what becomes of that middle. */
function minds(moment: Of<'middle'>, own: MomentKept, now: MomentNow): number {
  if (now.inTheAir || !now.helped) return 0;
  if (Math.abs(now.place - now.bar) <= now.half * middleOf(moment, own)) {
    own.held = Math.min(1, own.held + moment.grows);
    return moment.brings;
  }
  own.held = Math.max(0, own.held - moment.grows);
  return now.inside ? -moment.costs : 0;
}

/** What those add that count with every step on the fish, and what a stair holds up. */
function seeps(moment: MomentStep, own: MomentKept, now: MomentNow): number {
  if (!now.helped || now.inTheAir) return 0;
  if (moment.kind === 'stairs') {
    // `held`: for how long the stair it stands on has borne it in this slip.
    const lowest = own.count / moment.count;
    if (now.inside || own.count === 0 || own.held >= moment.bears) return 0;
    return Math.max(0, lowest - now.progress);
  }
  if (!now.inside) return 0;
  if (moment.kind === 'pours') return own.held < moment.lasts ? moment.brings : 0;
  if (moment.kind === 'stains') return moment.brings * stainOf(moment, own);
  if (moment.kind === 'wisps') return moment.brings * own.count;
  if (moment.kind === 'foresees') return own.count > 0 ? moment.brings : 0;
  if (moment.kind === 'masks') return maskOn(moment, own).face === 1 ? moment.quick : 0;
  return 0;
}

/** How far a pole pushes the bar on a step, to the middle of the fish and no farther. */
function poled(
  poles: Of<'poles'>,
  own: MomentKept,
  { step, bar, place, ...now }: MomentNow,
): number {
  if (!now.helped || now.inTheAir || step < poles.every) return 0;
  if (step % poles.every >= poles.takes) return 0;
  own.near = step;
  return Math.min(poles.pushes, Math.max(-poles.pushes, place - bar));
}

/** Which of the three a bar was on as they struck. */
const SAFE = 1;
const STRUCK = 2;

/** The pale fish swims after the real one. Whether the bar is over both of them. */
function follows(moment: Of<'echo'>, own: MomentKept, now: MomentNow): boolean {
  own.spot += (now.place - own.spot) * moment.lags;
  return now.inside && now.helped && !now.inTheAir && Math.abs(own.spot - now.bar) <= now.half;
}

/** How much of its time a fish that is all but asleep stands. */
const NODS = 0.7;

/** Whether one of them has the fish wait on this step, for as long as somebody holds it. */
function stands(moment: MomentStep, own: MomentKept, now: MomentNow): boolean {
  if (!now.inside || !now.helped || now.inTheAir) return false;
  if (moment.kind === 'tiptoe') {
    if (now.progress < moment.from) return false;
    if (now.step - own.near > 1) own.done++;
    own.near = now.step;
    return true;
  }
  // Every other step, which is half its speed.
  if (moment.kind === 'masks') return maskOn(moment, own).face === 0 && now.step % 2 === 1;
  if (moment.kind !== 'tune' || own.held === 0) return false;
  if (own.held >= moment.sleeps) return true;
  own.spot += NODS * sleepyOf(moment, own);
  if (own.spot < 1) return false;
  own.spot -= 1;
  return true;
}

/** From -1 to 1 and back in so many steps, slower at the ends. */
function sways(step: number, period: number): number {
  const share = step / period - Math.floor(step / period);
  const line = share < 0.5 ? 4 * share - 1 : 3 - 4 * share;
  return line * (1.5 - 0.5 * line * line);
}

/** The second fish goes round the first: now ahead and now behind, close by and then far off. */
function swim(
  { strays, swims }: Of<'pair' | 'decoy'>,
  own: MomentKept,
  { step, place }: MomentNow,
): void {
  const far = strays * (0.6 + 0.4 * sways(step, 690));
  const goal = inTrack(place + far * sways(step + 95, 380));
  const off = goal - own.spot;
  own.spot += Math.min(swims, Math.max(-swims, off));
}

/** The share of its time in one place in which a piece is still coming down. */
const SETTLES = 0.16;

/** How fast being fooled wears off, as a share of how fast it comes. */
const SEES = 0.5;

/** How far a small storm starts back when it has thundered, as a share of the track. */
const STARTS = 0.3;

/** How near a stitch the middle of the bar has to come, and how far from the fish a seam may burst, in stitches. */
const SEWS = 0.6;
const BURSTS = 1.5;

/** The least that a fish has to swim in a step for anybody to say which way it goes. */
const GOES = 0.0006;
/** A stain is told of by quarters. */
const SHADES = 4;

/** Whether one of them does what it does on this step. */
function plays(moment: MomentStep, own: MomentKept, all: MomentsKept, now: MomentNow): boolean {
  const { step, bar, half, place, inside, helped, inTheAir } = now;
  const holds = inside && helped && !inTheAir;
  switch (moment.kind) {
    case 'works':
      if (!holds || ++own.held < moment.holds) return false;
      own.held = 0;
      own.done++;
      if (moment.slows > 0) all.burnsUntil = step + moment.stops + moment.slows;
      return true;
    case 'closes':
      // `count`: it has closed. Ice then goes back, and a wall stays for as long as the fish is held.
      if (own.count > 0 && moment.stops > 0) {
        own.held = Math.max(0, own.held - moment.melts);
        if (own.held === 0) own.count = 0;
        return false;
      }
      if (!holds) {
        if (!inTheAir) own.held = Math.max(0, own.held - 0.5);
        return false;
      }
      own.held = Math.min(moment.holds, own.held + 1);
      if (own.count > 0 || own.held < moment.holds) return false;
      own.count = 1;
      own.done++;
      return true;
    case 'stairs': {
      if (inside) own.held = 0;
      else if (!inTheAir && helped && own.count / moment.count >= now.progress) own.held++;
      // Let go of for too long, and it is the stair below that bears it next.
      while (own.count > 0 && now.progress < (own.count - 0.5) / moment.count) own.count--;
      if (!holds || own.count >= moment.count - 1) return false;
      if (now.progress < (own.count + 1) / moment.count) return false;
      own.count++;
      if (own.count <= own.done) return false;
      own.done = own.count;
      return true;
    }
    case 'ribbons': {
      const ribbon = ribbonOn(moment, own, step);
      if (!ribbon || !holds || Math.abs(ribbon.at - bar) > half) return false;
      own.done = ribbon.n;
      own.count = own.count > 0 ? 0 : 1;
      return true;
    }
    case 'pours':
      if (!holds || own.held >= moment.lasts) return false;
      if (own.near === NEVER) own.near = step;
      if (++own.held < moment.lasts) return false;
      own.done++;
      return true;
    case 'stains': {
      if (inTheAir) return false;
      if (!holds) {
        own.held = Math.max(0, own.held - 0.5);
        own.count = Math.min(own.count, Math.floor(stainOf(moment, own) * SHADES));
        return false;
      }
      own.held = Math.min(moment.grows, own.held + 1);
      const shade = Math.floor(stainOf(moment, own) * SHADES);
      if (shade <= own.count) return false;
      own.count = shade;
      own.done++;
      return true;
    }
    case 'wisps':
      if (own.done === 0) {
        own.done = 1;
        own.count = moment.left;
        return own.count > 0;
      }
      if (now.isClean || own.count === 0) return false;
      own.count = 0;
      own.near = step;
      return false;
    case 'poles':
      if (step < moment.every || step % moment.every !== 0 || !holds) return false;
      own.done++;
      return true;
    case 'pricks': {
      // `spot` is where it was, and `count` which way it went: 1 to the right, -1 to the left.
      const gone = place - own.spot;
      own.spot = place;
      if (Math.abs(gone) < GOES) return false;
      const way = gone > 0 ? 1 : -1;
      const hasTurned = own.count !== 0 && way !== own.count;
      own.count = way;
      if (!hasTurned || !holds || step - own.at < moment.rests) return false;
      own.done++;
      return true;
    }
    case 'foresees':
      if (own.count > 0 || !holds || now.progress < moment.from) return false;
      own.count = 1;
      own.done++;
      return true;
    case 'masks': {
      if (!holds) return false;
      const before = maskOn(moment, own).face;
      own.held++;
      if (maskOn(moment, own).face === before) return false;
      own.near = step;
      // The golden one pays as it goes.
      if (before !== 2) return false;
      own.done++;
      return true;
    }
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
    case 'taps':
      // Whatever comes sooner than that is only steering, however quick the finger.
      if (!now.tapped || !holds || step - own.at < moment.apart) return false;
      own.done++;
      return true;
    case 'hand':
    case 'grapnel':
    case 'drapes':
      if (!holds || ++own.held < moment.holds) return false;
      own.held = 0;
      own.done++;
      return true;
    case 'hole':
    case 'whirl': {
      const share = whirlOn(moment, own, step);
      if (share !== undefined) {
        // It closes over whatever is held in it.
        if (share < 1 || !holds) return false;
        own.done++;
        return true;
      }
      if (!holds || ++own.held < moment.holds) return false;
      own.held = 0;
      own.spot = bar;
      own.near = step;
      return false;
    }
    case 'upside': {
      // It all comes down on the step after the last.
      if (step < moment.every || step % moment.every !== moment.lasts || !holds) return false;
      own.done++;
      return true;
    }
    case 'seams': {
      if (step >= moment.every && step % moment.every === 0) {
        const wide = ((moment.stitches - 1) / 2) * moment.apart + EDGE;
        const aside = (spread(step / moment.every) - 0.5) * 2 * moment.apart * BURSTS;
        own.spot = Math.min(1 - wide, Math.max(wide, place + aside));
        own.near = step;
        own.held = 0;
      }
      const seam = seamOn(moment, own, step);
      if (!seam || !helped || inTheAir) return false;
      let digit = 1;
      for (const { at, isSewn } of seam.stitches) {
        if (!isSewn && Math.abs(at - bar) <= moment.apart * SEWS) own.held += digit;
        digit *= 2;
      }
      // All of them are sewn.
      if (own.held < digit - 1) return false;
      own.held = 0;
      own.near = NEVER;
      own.count = (own.count % moment.count) + 1;
      own.done++;
      return true;
    }
    case 'colours':
      if (!holds || ++own.held < moment.holds) return false;
      own.held = 0;
      own.near = step;
      own.count = (own.count % COLOURS) + 1;
      own.done++;
      return true;
    case 'shots':
      if (now.pressed && holds && own.held >= moment.holds && own.done < moment.most) {
        own.held = 0;
        own.done++;
        return true;
      }
      if (holds && own.held < moment.holds && ++own.held === moment.holds) own.near = step;
      return false;
    case 'ring': {
      const ring = ringOn(moment, own, step);
      const meets = (own.done + 1) * moment.every;
      if (!now.pressed) {
        // It has gone by: the row is over.
        if (step - meets > moment.window) {
          own.done++;
          own.count = 0;
        }
        return false;
      }
      if (!ring) return false;
      // Each is good for one press, however far off that is.
      own.done = ring.n;
      if (!holds || !ring.isNow) {
        own.count = 0;
        own.near = step;
        return false;
      }
      own.count = Math.min(moment.most, own.count + 1);
      return true;
    }
    case 'breaks': {
      if (own.count === 0) {
        if (!holds || ++own.held < moment.holds) return false;
        own.held = 0;
        own.done++;
        if (own.done % moment.blows === 0) {
          own.count = moment.pieces;
          own.near = step;
          own.spot = spotFor(moment, own.done * 5, place);
        }
        return true;
      }
      const lies = step - own.near;
      if (lies >= moment.stays) {
        own.near = step;
        own.spot = spotFor(moment, own.done * 5 + own.count * 3 + (step % 7), place);
        return false;
      }
      // One sees it fall before it can be had.
      if (!helped || lies < moment.stays * SETTLES || Math.abs(own.spot - bar) > half) return false;
      own.count--;
      own.near = step;
      own.spot = spotFor(moment, own.done * 5 + own.count * 3, place);
      return false;
    }
    case 'parry': {
      if (step >= moment.every && step % moment.every === 0) {
        own.spot = spotFor(moment, step / moment.every, place);
      }
      const thing = parryOn(moment, own, step);
      if (!thing) return false;
      const isThere = Math.abs(thing.at - bar) <= half;
      if (now.pressed) {
        // Too early or too far from the mark, and it is spent.
        own.done = thing.n;
        own.count = thing.isNow && isThere && helped ? 1 : 0;
        own.near = step;
        return own.count > 0;
      }
      if (step < thing.n * moment.every + moment.flies + moment.window) return false;
      own.done = thing.n;
      own.count = 0;
      own.near = step;
      return isThere;
    }
    case 'bounce': {
      const thrown = thrownAt(moment, own);
      if (step === thrown - 1 && own.count === 0)
        own.spot = spotFor(moment, own.done * 5 + 1, place);
      if (step < thrown + moment.flies) return false;
      own.held = own.spot;
      if (!helped || Math.abs(own.spot - bar) > half) {
        // It rolls away, and there are more stones where that one came from.
        own.count = 0;
        own.done++;
        own.near = step + moment.rests;
        return false;
      }
      own.count = Math.min(moment.most, own.count + 1);
      own.done++;
      own.near = step;
      own.spot = spotFor(moment, own.done * 5 + 1, place);
      return true;
    }
    case 'bolt': {
      const off = place - own.spot;
      own.spot += Math.min(moment.drifts, Math.max(-moment.drifts, off));
      if (!holds || Math.abs(off) > moment.reach || ++own.held < moment.holds) return false;
      own.held = 0;
      own.done++;
      // It starts at its own thunder, to the farther side.
      own.spot = inTrack(place < 0.5 ? place + STARTS : place - STARTS);
      return true;
    }
    case 'stabs': {
      if (own.held < moment.holds) {
        if (holds && ++own.held === moment.holds) own.near = step;
        return false;
      }
      if (step < own.near + (own.count + 1) * moment.apart) return false;
      own.count++;
      if (own.count === moment.count) {
        own.count = 0;
        own.held = 0;
        own.done++;
      }
      return holds;
    }
    case 'decoy': {
      swim(moment, own, now);
      if (inTheAir || !helped) return false;
      const isOver = Math.abs(own.spot - bar) <= half;
      if (!isOver) {
        own.count = Math.max(0, own.count - SEES);
        if (!holds || ++own.held < moment.holds) return false;
        own.held = 0;
        own.done++;
        return true;
      }
      if (++own.count < moment.fools) return false;
      own.count = 0;
      own.held = 0;
      own.near = step;
      own.spot = inTrack(place < 0.5 ? place + STARTS : place - STARTS);
      return true;
    }
    case 'signs': {
      const lie = signsOn(moment, own, step);
      if (!lie) {
        // Untouched they have gone, or they have not come yet. `held` counts the rest between.
        if (own.near !== NEVER) {
          own.near = NEVER;
          own.count = 0;
        }
        if (++own.held < moment.rests) return false;
        own.held = 0;
        own.near = step;
        const edge = EDGE + moment.apart;
        own.spot = Math.min(1 - edge, Math.max(edge, place));
        return false;
      }
      if (!helped) return false;
      const reach = moment.apart * TOUCHES;
      const on = lie.at.findIndex((at) => Math.abs(at - bar) <= reach);
      if (on < own.count) return false;
      if (on > own.count) {
        own.count = 0;
        return false;
      }
      own.count++;
      if (own.count < moment.count) return false;
      own.count = 0;
      own.near = NEVER;
      own.done++;
      return true;
    }
    case 'eclipse':
      if (darkLeft(moment, own, step) > 0) return false;
      if (!holds) {
        own.held = Math.max(0, own.held - 0.5);
        return false;
      }
      if (++own.held < moment.holds) return false;
      own.held = 0;
      own.near = step;
      own.done++;
      return true;
    case 'strikes':
      if (!holds) {
        if (step - own.near > moment.slips) {
          own.held = 0;
          own.count = 0;
        }
        return false;
      }
      own.near = step;
      if (++own.held < moment.holds) return false;
      own.held = 0;
      own.count = (own.count % moment.count) + 1;
      own.done++;
      return true;
    case 'bombs':
      if (step === own.near + moment.fuse) {
        if (inTheAir || !helped || Math.abs(place - own.spot) > moment.reach) return false;
        own.done++;
        return true;
      }
      if (now.pressed && helped && bombReady(moment, own, step) >= 1) {
        own.near = step;
        own.spot = bar;
      }
      return false;
    // It is minded in `minds`; here is only when it has grown as far as it will.
    case 'middle': {
      const isGrown = own.held >= 1;
      if (isGrown === own.count > 0) return false;
      own.count = isGrown ? 1 : 0;
      if (!isGrown) return false;
      own.done++;
      return true;
    }
    case 'kicks': {
      if (step < moment.every) return false;
      const age = step % moment.every;
      if (age === 0) {
        const path = place - all.shift;
        const side = spread(step / moment.every) < 0.5 ? -1 : 1;
        const away = path + side * moment.far;
        own.spot = (away === inTrack(away) ? side : -side) * moment.far;
        own.near = step;
      }
      const ends = Math.round(moment.every * FLINCHES) + moment.darts + moment.stays;
      if (age !== ends || !holds) return false;
      own.done++;
      return true;
    }
    case 'grates':
      if (gratesOn(moment, own, step) || !holds || ++own.held < moment.holds) return false;
      own.held = 0;
      own.near = step;
      own.spot = inTrack(place);
      own.done++;
      return true;
    // `count`: the fish has been on the bar since it was last cross.
    case 'temper':
      if (inTheAir || !helped) return false;
      if (inside) {
        own.count = 1;
        return false;
      }
      if (own.count === 0) return false;
      own.count = 0;
      own.near = step;
      own.done++;
      return true;
    case 'spells': {
      if (step >= moment.every && step % moment.every === 0) {
        own.spot = spotFor(moment, step / moment.every, place);
      }
      const spell = spellOn(moment, own, step);
      if (!spell?.isReady || !helped || Math.abs(spell.at - bar) > half) return false;
      own.held = spell.n;
      own.count = spell.isGood ? 1 : 0;
      if (spell.isGood) own.done++;
      return true;
    }
    case 'aurora': {
      if (own.count === moment.count) {
        own.near = step;
        if (isSkyFull(moment, own, step)) return false;
        own.count = 0;
        own.held = 0;
        return false;
      }
      if (!holds) {
        if (step - own.near > moment.slips && own.near !== NEVER) {
          own.count = Math.max(0, own.count - 1);
          own.held = 0;
          own.near = step;
        }
        return false;
      }
      own.near = step;
      if (++own.held < moment.holds) return false;
      own.held = 0;
      if (++own.count < moment.count) return false;
      own.done++;
      return true;
    }
    case 'lines':
      if (!holds) {
        // One line for each time that it slips, and not one for each step.
        if (step - own.near > moment.slips) {
          own.held = 0;
          own.count = Math.max(0, own.count - 1);
          own.near = step;
        }
        return false;
      }
      own.near = step;
      if (++own.held < moment.holds) return false;
      own.held = 0;
      if (++own.count < moment.count) return false;
      own.count = 0;
      own.done++;
      return true;
    // It is followed in `follows`; here is only whether it has just been found.
    case 'echo': {
      const both = holds && Math.abs(own.spot - bar) <= half ? 1 : 0;
      if (both === own.count) return false;
      own.count = both;
      if (both === 0) return false;
      own.done++;
      return true;
    }
    case 'three': {
      if (step < moment.every) return false;
      const age = step % moment.every;
      if (age === 0) {
        const n = step / moment.every;
        const here = place < 0.35 ? 0 : place < 0.65 ? 1 : 2;
        const beside = here === 1 ? (spread(n * 3 + 1) < 0.5 ? 0 : 2) : 1;
        own.spot = PLACES[spread(n) < 0.4 ? here : beside];
        own.near = step;
        own.count = 0;
      }
      if (age !== moment.warns || inTheAir || !helped) return false;
      const covers = (at: number): boolean => Math.abs(at - bar) <= half;
      if (covers(own.spot)) {
        if (!inside) return false;
        own.count = SAFE;
        own.done++;
        return true;
      }
      if (!PLACES.some(covers)) return false;
      own.count = STRUCK;
      return true;
    }
    case 'stars': {
      const star = starOn(moment, own, step);
      if (star) {
        if (star.high > 0 || !helped || inTheAir || Math.abs(star.at - bar) > half) return false;
        own.near = NEVER;
        own.count = (own.count % moment.count) + 1;
        own.done++;
        return true;
      }
      if (!holds || ++own.held < moment.holds) return false;
      own.held = 0;
      own.spot = spotFor(moment, step % 97, place);
      own.near = step;
      return false;
    }
    case 'steam':
      if (!now.pressed || !isFull(moment, own)) return false;
      own.done = 1;
      return true;
    case 'dodge': {
      if (step >= moment.every && step % moment.every === 0) {
        own.spot = spotFor(moment, step / moment.every, place);
      }
      const thing = dodgeOn(moment, own, step);
      if (thing?.high !== 0) return false;
      own.near = step;
      if (Math.abs(thing.at - bar) > half) return false;
      own.done++;
      return true;
    }
    // What it does is done as the fish stands (`stands`).
    case 'tiptoe':
      return false;
    case 'pair':
      // In the pocket it goes wherever the bar does.
      if (own.done > 0) {
        own.spot = bar;
        return false;
      }
      swim(moment, own, now);
      if (inTheAir) return false;
      if (!helped || Math.abs(own.spot - bar) > half) {
        own.held = Math.max(0, own.held - 0.5);
        return false;
      }
      own.near = step;
      if (++own.held < moment.holds) return false;
      own.done = 1;
      return true;
    case 'tune': {
      if (!now.pressed) return false;
      const next = noteAfter(moment, step);
      const isLast = next > 1 && step - noteAt(moment, next - 1) <= noteAt(moment, next) - step;
      const n = isLast ? next - 1 : next;
      // Each note is good for one press, the first that is nearer to it than to any other.
      if (n <= own.done) return false;
      own.done = n;
      if (!holds || Math.abs(step - noteAt(moment, n)) > moment.window) return false;
      own.held++;
      return true;
    }
  }
}

/** The fish swims as it would, but not into what has closed in from the ends. */
function confine(
  closes: Of<'closes'>,
  own: MomentKept,
  kept: MomentsKept,
  { place, inTheAir }: MomentNow,
): void {
  if (inTheAir) return;
  const ends = closedBy(closes, own);
  const path = place - kept.shift;
  // At the very ends of the track nothing is closed yet, and nothing is moved.
  kept.shift = ends === 0 ? 0 : Math.min(1 - ends, Math.max(ends, path)) - path;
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

/** The fish goes aside with a kick, and back to its own path after. */
function kick(kicks: Of<'kicks'>, own: MomentKept, kept: MomentsKept, now: MomentNow): void {
  if (now.inTheAir) return;
  const isGone = kickOn(kicks, own, now.step)?.phase === 'gone';
  const most = kicks.far / Math.max(1, kicks.darts);
  const off = (isGone ? own.spot : 0) - kept.shift;
  kept.shift += Math.min(most, Math.max(-most, off));
}

/** The share of their time in which a fish finds back to its path once the bars are down. */
const FINDS_BACK = 0.4;
/** Between two bars the fish swims as it would, but no farther than they let it. */
function pen(grates: Of<'grates'>, own: MomentKept, kept: MomentsKept, now: MomentNow): void {
  if (now.inTheAir) return;
  const shut = gratesOn(grates, own, now.step);
  const path = now.place - kept.shift;
  if (shut) {
    kept.shift = Math.min(shut.to, Math.max(shut.from, path)) - path;
    return;
  }
  const most = Math.max(0.002, grates.reach / Math.max(1, grates.stays * FINDS_BACK));
  kept.shift -= Math.min(most, Math.max(-most, kept.shift));
}

/** The fish makes for the one place that is safe, stays there until they have struck, and goes back. */
function shelter(
  three: Of<'three'>,
  own: MomentKept,
  kept: MomentsKept,
  { step, place, inTheAir }: MomentNow,
): void {
  if (inTheAir) return;
  const goal = threeOn(three, own, step) ? own.spot - (place - kept.shift) : 0;
  const off = goal - kept.shift;
  kept.shift += Math.min(three.swims, Math.max(-three.swims, off));
}

/** The share of its time in which a whirlpool has drawn the fish in, from as far as it can reach. */
const DRAWN = 0.35;

/** Draws the marker to the eye of a whirlpool, however its path would go, and lets it back after. */
function draw(
  whirl: Of<'whirl' | 'hole'>,
  own: MomentKept,
  kept: MomentsKept,
  now: MomentNow,
): void {
  const { pulls, turns } = whirl;
  const share = whirlOn(whirl, own, now.step);
  const isOpen = share !== undefined && share < 1;
  // One that is in the air is not in the water.
  if (now.inTheAir) return;
  const path = now.place - kept.shift;
  const goal = isOpen ? Math.min(pulls, Math.max(-pulls, own.spot - path)) : 0;
  const most = pulls / Math.max(1, turns * DRAWN);
  const off = goal - kept.shift;
  kept.shift += Math.min(most, Math.max(-most, off));
}
