import type { BiteRules, CalmRules, ReelRules, RodMoment, RodStats } from '@fishly/content';
import {
  afterWays,
  holdOf,
  shifted,
  startWays,
  type WayKept,
  type WaySteps,
  wayOfBar,
  wayOfCatch,
} from './fightCounts.ts';
import { signOf } from './fightSigns.ts';
import { type FishPath, isInTheAir, isStruck, markOf, restOf } from './fishPath.ts';
import {
  carried,
  type MomentStep,
  type MomentsKept,
  momentSteps,
  narrowed,
  playMoments,
  startMoments,
  takesPress,
  timesDone,
} from './moments.ts';
import {
  breathOf,
  type GiftHelp,
  type GiftSteps,
  type GiftsKept,
  giftSteps,
  playGifts,
  startGifts,
} from './reelGifts.ts';
import { blownSpeed, judgeTrial, startKept, type TrialKept, type TrialStep } from './trialRule.ts';

/**
 * The reel fight: a bar the player steers along a track, a fish marker that
 * moves on its own, and progress that fills while the fish is inside the bar
 * and falls while it is outside.
 *
 * It moves in fixed steps and uses only adding, multiplying, comparing and
 * rounding, so the browser and the server get the same answer from the same
 * presses. The browser runs it to move the bar the moment the player
 * presses; the server replays the presses through it and decides the result.
 */

/**
 * Everything one fight plays by, already worked out per step. The server
 * makes it at the bite and sends it to the browser, so both step with the
 * very same numbers. It gives away how long the fish fights, which the
 * player is about to see for themselves, and nothing else about it.
 */
export interface ReelSetup {
  stepsPerSecond: number;
  /** Width of the bar, as a share of the track. */
  barWidth: number;
  /** Speed the bar gains each step while held, and loses each step while released. */
  push: number;
  drift: number;
  /** The bar's fastest, in track lengths a step. */
  topSpeed: number;
  bounce: number;
  /** Where progress starts. */
  start: number;
  /** Progress gained in a step with the fish inside the bar, and lost in one with it outside. */
  fill: number;
  drain: number;
  /** Steps at the start in which progress cannot fall. */
  graceSteps: number;
  /** Steps the fish may spend outside the bar, after the grace, in a clean catch. */
  cleanSteps: number;
  /** A fish not landed after this many steps gets away. */
  mostSteps: number;
  /**
   * What stands in for `fill` and `drain` with the help of the player's gear, and
   * what a strike adds with the fish inside the bar. It holds for the first `steps`
   * after the fight begins and after each press and release, and no longer.
   */
  helped: { steps: number; fill: number; drain: number; strike: number };
  /** With a rod that freezes what is on it: how much of the fish it covers in a step with the bar on it, and loses in one with it off. */
  frost?: { covers: number; melts: number };
  /**
   * With a rod that has a beat: steps from one to the next and to each side of it, and what a
   * press on it adds. With `once` there is only the first, and `sleeps` is how many steps the
   * fish lies still after it.
   */
  beat?: { every: number; window: number; pulls: number; once?: true; sleeps?: number };
  /** With a rod that grows hot: steps on the fish for each time hotter, the most times, and what each adds to `helped.fill`. */
  heat?: { steps: number; most: number; fill: number };
  /** Hearts saved for this fight, and how full the reel is again after one. */
  hearts?: { left: number; back: number };
  /** With a rod that waits for the hand: steps the bar stands still after a release, before it falls. */
  stands?: number;
  /** With a rod whose bar stays where it is let go: for how many steps. Each press then takes it the other way than the last. */
  swaps?: number;
  /** With a rod that forgives the first slip: steps in which it costs nothing. */
  spares?: number;
  /** With a rod that minds the ends less: how near to one the fish must be, and what a slip there costs, in times. */
  ends?: { within: number; drain: number };
  /** With a rod that changes what lies on the track (`reelGifts.ts`). */
  gifts?: GiftSteps;
  /** With a rod that does something one can see (`moments.ts`). */
  moments?: MomentStep[];
  /**
   * With a fish that bites back: steps outside the bar until a piece of it is gone and from one
   * to the next, how wide a piece is, the most that can be gone, and steps inside until it is whole.
   */
  bites?: { after: number; every: number; piece: number; most: number; heals: number };
  /** With a fish that settles: steps on the bar, with a hand at the reel, for a piece more of it, how wide one is, and the most. */
  calms?: { every: number; piece: number; most: number };
  /** At a trial: the one rule of it. */
  trial?: TrialStep;
  /** With a fish of the later ways to fight: what they make of the bar. */
  ways?: WaySteps;
}

/**
 * What gear gives on the reel counts only for a player who is playing: it needs a press
 * or a release this often. Without that, some enchants would land the best fish in the
 * game for somebody who never touches it. Whoever steers is without the help in one or
 * two steps of a hundred, and does not notice.
 */
export const HANDS_ON_SECONDS = 1.5;

/** What gear does to a fight. `strike` is in seconds of filling, the rest are times and shares. */
export interface ReelHelp extends GiftHelp {
  fill: number;
  start: number;
  drain: number;
  slack: number;
  strike: number;
  frost?: { seconds: number; melts: number };
  beat?: { every: number; window: number; seconds: number; once?: true; sleeps?: number };
  heat?: { seconds: number; most: number; fill: number };
  hearts?: { left: number; back: number };
  /** Seconds the bar stands still after a release. */
  stands?: number;
  /** Seconds it stays where it is let go, with each press taking it the other way. */
  swaps?: number;
  /** The bar is so many times as wide and as slow. */
  brick?: { wide: number; slow: number };
  /** Seconds in which the first slip of a fight costs nothing. */
  spares?: number;
  /** Near either end of the track a slip costs so many times as much. */
  ends?: { within: number; drain: number };
  /** What it does that one can see. */
  moments?: readonly RodMoment[];
  /** The fish bites back: in seconds, and `piece` as a share of the bar. */
  bites?: BiteRules;
  /** The fish settles while it is kept on the bar. */
  calms?: CalmRules;
}
export const NO_HELP: ReelHelp = { fill: 1, start: 0, drain: 1, slack: 1, strike: 0 };

export type ReelOutcome = 'fighting' | 'landed' | 'escaped';

/** A fight in progress. `stepReel` changes it in place. */
export interface ReelState {
  /** Steps played so far. */
  step: number;
  /** The middle of the bar, from 0 to 1 along the track. */
  bar: number;
  /** Track lengths a step; above zero is rightwards. */
  barSpeed: number;
  /** From 0 to 1. */
  progress: number;
  /** Whether the bar was over the fish on the last step, or over the mark where a leaper will land. */
  inside: boolean;
  /** Steps the fish has spent outside the bar since the grace ended. */
  outsideSteps: number;
  /** The input on the last step, and the steps since it last changed. */
  holding: boolean;
  still: number;
  /** How much of the fish is under frost, from 0 to 1. Once all of it is, it stays so. */
  frost: number;
  /** The last beat that is done with, pressed or passed over, counted from 1; and the step a press last pulled at. */
  beat: number;
  pulledAt: number;
  /** Steps the fish still sleeps, and all that it has slept so far: its path waits for it meanwhile. */
  asleep: number;
  slept: number;
  /** It does not sleep, it listens: a press or a release ends it. */
  listening: boolean;
  /** Steps in a row with the bar on the fish. */
  hot: number;
  /** Hearts left, and the step up to which progress cannot fall. */
  hearts: number;
  safeUntil: number;
  /** Which way the last press took the bar, with a rod that swaps: 1 to the right, -1 to the left. */
  way: number;
  /** Whether the first slip has been forgiven, with a rod that does so. */
  spared: boolean;
  /** Pieces bitten out of the bar, and steps in a row that the fish has been outside it. */
  bitten: number;
  out: number;
  /** What the rod's gifts remember. */
  gifts?: GiftsKept;
  /** And what its moments do. */
  moments?: MomentsKept;
  /** With a fish that settles: the steps that count towards it so far. */
  calmed: number;
  /** At a trial, what its rule remembers. */
  trial?: TrialKept;
  /** What the later ways to fight remember. */
  ways?: WayKept;
  outcome: ReelOutcome;
}

export interface ReelResult {
  outcome: ReelOutcome;
  /** True for a landed fish that hardly left the bar. Pays more XP. */
  clean: boolean;
  steps: number;
  seconds: number;
  progress: number;
  /** Set with a rod that freezes: whether the fish was frozen over. */
  frosted?: boolean;
  /** Set at a trial whose rule was broken. */
  broke?: true;
  /** Set with a rod that has a hand of its own: how often that snatched. */
  snatched?: number;
  /** Set with a rod that fires small fish: how many of them. */
  fired?: number;
  /** Set with a full tank that was let go: the step it was. */
  steamed?: number;
  /** A second fish is in the pocket, and comes up with this one. */
  pocketed?: true;
  /** Set with a rod that saves hearts: how many the fight took. */
  hearts?: number;
}

/** How wide a rod's bar is, as a share of the track. */
export function barWidth(control: number, rules: ReelRules): number {
  const width = rules.bar.width + control * rules.bar.perControl;
  return Math.min(rules.bar.widest, Math.max(0.05, width));
}

/**
 * Seconds to fill progress from empty to full with the fish inside the bar
 * throughout. Stamina runs from 0 to 1 and counts double at the top: the
 * difference between two tough fish is larger than between two weak ones.
 */
export function fillSeconds(stamina: number, rules: ReelRules): number {
  const share = Math.min(1, Math.max(0, stamina));
  const { least, most } = rules.progress.fillSeconds;
  return least + (most - least) * share * share;
}

/** What a fish that settles gives a bar of a width: never more than the widest bar there is. */
function calmSteps(
  wide: number,
  { bar, stepsPerSecond }: ReelRules,
  { every, piece, most }: CalmRules,
  swells = 1,
): NonNullable<ReelSetup['calms']> {
  // A bar that breathes is at its widest when it has swollen.
  const room = Math.max(0, bar.widest - wide * swells);
  return {
    every: Math.round(every * stepsPerSecond),
    piece: Math.min(wide * piece, room / most),
    most,
  };
}

/** The numbers for one fight, from the fish's stamina and the rod. */
export function reelSetup(
  stamina: number,
  rod: RodStats,
  rules: ReelRules,
  help: ReelHelp = NO_HELP,
): ReelSetup {
  const rate = rules.stepsPerSecond;
  const seconds = fillSeconds(stamina, rules);
  const fill = 1 / (seconds * rate);
  const drain = fill * rules.progress.drain;
  const gifts = giftSteps(help, rate, fill);
  const slack = Math.max(rules.cleanSlack.seconds, rules.cleanSlack.share * seconds);
  const wide = Math.min(rules.bar.widest, barWidth(rod.control, rules) * (help.brick?.wide ?? 1));
  const slow = help.brick?.slow ?? 1;
  return {
    stepsPerSecond: rate,
    barWidth: wide,
    push: (rules.bar.push * slow) / (rate * rate),
    drift: (rules.bar.drift * slow) / (rate * rate),
    topSpeed: (rules.bar.topSpeed * slow) / rate,
    bounce: rules.bar.bounce,
    start: Math.min(0.8, rules.progress.start + help.start),
    fill,
    drain,
    graceSteps: Math.round(rules.progress.graceSeconds * rate),
    cleanSteps: Math.round(slack * rate * help.slack),
    mostSteps: Math.round(rules.mostSeconds * rate),
    helped: {
      steps: Math.round(HANDS_ON_SECONDS * rate),
      fill: fill * help.fill,
      drain: drain * help.drain,
      strike: fill * rate * help.strike,
    },
    ...(help.frost && {
      frost: {
        covers: 1 / (help.frost.seconds * rate),
        melts: help.frost.melts / (help.frost.seconds * rate),
      },
    }),
    ...(help.beat && {
      beat: {
        every: Math.round(help.beat.every * rate),
        window: Math.round(help.beat.window * rate),
        pulls: fill * rate * help.beat.seconds,
        ...(help.beat.once && { once: true }),
        ...(help.beat.sleeps && { sleeps: Math.round(help.beat.sleeps * rate) }),
      },
    }),
    ...(help.heat && {
      heat: {
        steps: Math.round(help.heat.seconds * rate),
        most: help.heat.most,
        fill: fill * help.fill * help.heat.fill,
      },
    }),
    ...(help.hearts && { hearts: { ...help.hearts } }),
    ...(help.stands && { stands: Math.round(help.stands * rate) }),
    ...(help.swaps && { swaps: Math.round(help.swaps * rate) }),
    ...(help.spares && { spares: Math.round(help.spares * rate) }),
    ...(help.ends && { ends: { ...help.ends } }),
    ...(gifts && { gifts }),
    ...(help.moments?.length && { moments: momentSteps(help.moments, rate, fill) }),
    ...(help.bites && {
      bites: {
        after: Math.round(help.bites.after * rate),
        every: Math.round(help.bites.every * rate),
        piece: wide * help.bites.piece,
        most: help.bites.most,
        heals: Math.round(help.bites.heals * rate),
      },
    }),
    ...(help.calms && {
      calms: calmSteps(wide, rules, help.calms, help.breathes?.wide),
    }),
  };
}

/** A fight at its first moment: the bar in the middle of the track, at rest. */
export function startReel(setup: ReelSetup): ReelState {
  return {
    step: 0,
    bar: 0.5,
    barSpeed: 0,
    progress: setup.start,
    inside: true,
    outsideSteps: 0,
    holding: false,
    still: 0,
    frost: 0,
    beat: 0,
    pulledAt: Number.NEGATIVE_INFINITY,
    asleep: 0,
    slept: 0,
    listening: false,
    hot: 0,
    hearts: setup.hearts?.left ?? 0,
    safeUntil: setup.graceSteps,
    way: -1,
    spared: false,
    bitten: 0,
    out: 0,
    ...(setup.gifts && { gifts: startGifts() }),
    ...(setup.moments && { moments: startMoments(setup.moments) }),
    calmed: 0,
    ...(setup.trial && { trial: startKept() }),
    ...(setup.ways && { ways: startWays() }),
    outcome: 'fighting',
  };
}

/**
 * How many times hotter a rod is that grows hot, or 0: what the page shows and what counts.
 */
export function heatOf({ hot }: ReelState, { heat }: ReelSetup): number {
  return heat ? Math.min(heat.most, Math.floor(hot / heat.steps)) : 0;
}

/** How many pieces wider the bar is by a fish that has settled. */
export const calmOf = ({ calmed }: Readonly<ReelState>, { calms }: ReelSetup): number =>
  calms ? Math.min(calms.most, Math.floor(calmed / calms.every)) : 0;

/**
 * How wide the bar is now: with a rod that breathes, without what a fish has bitten out of
 * it, and with what a calm one leaves it.
 */
export function widthOf(state: Readonly<ReelState>, setup: ReelSetup): number {
  const { bites, calms, gifts } = setup;
  const { bitten, gifts: kept } = state;
  let width = kept ? setup.barWidth * breathOf(gifts, kept) : setup.barWidth;
  if (bites) width -= bites.piece * bitten;
  if (calms) width += calms.piece * calmOf(state, setup);
  return setup.moments ? width * narrowed(setup.moments, state.moments, state.step) : width;
}

/** The bar after a step against a fish that bites back: another piece gone, or whole again. */
function bite(state: ReelState, bites: NonNullable<ReelSetup['bites']>): void {
  if (state.inside) {
    state.out = 0;
    if (state.hot >= bites.heals) state.bitten = 0;
    return;
  }
  state.out++;
  const since = state.out - bites.after;
  if (since >= 0 && since % bites.every === 0 && state.bitten < bites.most) state.bitten++;
}

/** Which way the next press takes the bar, with a rod that swaps: 1 to the right, -1 to the left. */
export const nextWay = ({ way, holding }: ReelState, { swaps }: ReelSetup): number | undefined =>
  swaps ? (holding ? way : -way) : undefined;

/** Steps until the next beat that still counts, or below 0 just after it. Nothing on a rod with none. */
export function untilBeat(
  { step, beat: last }: ReelState,
  { beat }: ReelSetup,
): number | undefined {
  if (!beat || (beat.once && last > 0)) return undefined;
  const next = Math.max(last + 1, Math.ceil((step - beat.window) / beat.every), 1);
  return next * beat.every - step;
}

/**
 * A press of the second button on this step. On the beat, with the bar on the fish, it
 * pulls. Each beat is good for one press, the first that is nearer to it than to any
 * other: one too early costs that beat, one too late costs nothing more, and pressing
 * without end brings nothing.
 */
function pressBeat(state: ReelState, setup: ReelSetup, fish: number): void {
  const { beat } = setup;
  if (!beat) return;
  const nearest = Math.round(state.step / beat.every);
  if (nearest <= state.beat || (beat.once && nearest > 1)) return;
  state.beat = nearest;
  const isOn = Math.abs(state.step - nearest * beat.every) <= beat.window;
  if (!isOn || !state.inside || isInTheAir(fish)) return;
  state.progress += beat.pulls;
  state.pulledAt = state.step;
  state.asleep = beat.sleeps ?? 0;
  state.listening = false;
}

/**
 * Where the fish is on the next step, from where it was on the last. While it sleeps it stays
 * where it is, and its path waits. Everything that plays a fight asks this for the fish.
 */
export function fishNext(state: Readonly<ReelState>, path: FishPath, last: number): number {
  return state.asleep > 0 ? restOf(last) : path.next();
}

/** Where the marker is to be seen on a step, and where to have the bar. */
export const placeOf = ({ ways, moments }: Readonly<ReelState>, fish: number): number =>
  carried(moments, shifted(ways, markOf(fish)));

/** Whether the second button is of any use in this fight. */
export const hasSecond = ({ beat, moments }: ReelSetup): boolean =>
  beat !== undefined || takesPress(moments);

/** Which step of its path the fish is on now, for a page that has the path as a list. */
export const pathStep = ({ step, slept, asleep }: Readonly<ReelState>): number =>
  step - slept - (asleep > 0 ? 1 : 0);

/**
 * Plays one step: moves the bar, then scores the fish against it. `fish` is
 * where the marker is on this step and `holding` whether the input is down.
 * While the fish is in the air progress stands still: the bar has that long
 * to reach the mark where it will land. `beaten` says whether the second button
 * went down on this step. Does nothing once the fight is over.
 */
export function stepReel(
  state: ReelState,
  setup: ReelSetup,
  fish: number,
  holding: boolean,
  beaten = false,
): void {
  if (state.outcome !== 'fighting') return;
  const wasAsleep = state.asleep > 0;
  if (wasAsleep) {
    state.asleep--;
    state.slept++;
  }
  const { ways } = setup;
  const kept = state.ways;
  const sign = signOf(fish);
  const place = placeOf(state, fish);
  // Not in a fight against one of the first eight ways, where nothing of this is worked out.
  const swayed =
    ways && kept ? wayOfBar(ways, kept, sign, { bar: state.bar, place, step: state.step }) : null;
  if (setup.ways?.listen && sign.id === 'listens' && sign.share === 1) {
    if (holding !== state.holding) {
      if (state.listening || !wasAsleep) state.asleep = 0;
    } else if (!wasAsleep) {
      state.asleep = setup.ways.listen;
      state.listening = true;
    }
  }

  // Holding pushes the bar right; letting go lets it fall back left, and with a rod that
  // waits it stands still first. Never at the start, where nothing has been let go of yet.
  const since = holding === state.holding ? state.still : 0;
  const stays = setup.swaps ?? setup.stands ?? 0;
  const waits = !holding && since < stays && (state.holding || state.step > since);
  if (setup.swaps && holding && !state.holding) state.way = -state.way;
  const push = setup.swaps ? setup.push * state.way : setup.push;
  let speed = waits ? 0 : state.barSpeed + (holding ? push : -setup.drift);
  const fastest = swayed ? setup.topSpeed * swayed.fastest : setup.topSpeed;
  if (speed > fastest) speed = fastest;
  if (speed < -fastest) speed = -fastest;
  speed = blownSpeed(setup.trial, state.step, holding) ?? speed;
  let bar = state.bar + speed + (swayed?.carried ?? 0);
  const half = widthOf(state, setup) / 2;
  if (bar < half) {
    bar = half;
    if (speed < 0) speed = -speed * setup.bounce;
  } else if (bar > 1 - half) {
    bar = 1 - half;
    if (speed > 0) speed = -speed * setup.bounce;
  }
  state.bar = bar;
  state.barSpeed = speed;

  const tapped = holding !== state.holding;
  if (tapped) {
    state.holding = holding;
    state.still = 0;
  }
  const helped = state.still < setup.helped.steps;
  const { fill, drain } = helped ? setup.helped : setup;
  state.still++;

  const { step } = state;
  const judged =
    setup.trial && state.trial
      ? judgeTrial(setup.trial, state.trial, {
          step,
          bar,
          barSpeed: speed,
          holding,
          half,
          graceSteps: setup.graceSteps,
        })
      : undefined;
  const holds = ways ? holdOf(ways, sign, half) : half;
  const inside = Math.abs(place - bar) <= holds && judged?.says !== 'slips';
  const times = ways ? wayOfCatch(ways, sign, speed, helped) : null;
  state.inside = inside;
  if (isInTheAir(fish)) {
    // Nothing is won or lost (design bible, section 5).
  } else if (inside) {
    state.progress += times ? fill * times.fill : fill;
    if (setup.heat && helped) state.progress += setup.heat.fill * heatOf(state, setup);
    state.hot++;
    // A slip only stops it. Like all help it asks for a hand on the reel.
    if (setup.calms && helped) state.calmed++;
    if (helped && isStruck(fish)) state.progress += setup.helped.strike;
    // Frost asks for a hand as well: a bar that nobody touches freezes nothing.
    if (setup.frost && helped && state.frost < 1) {
      state.frost = Math.min(1, state.frost + setup.frost.covers);
    }
  } else {
    state.hot = 0;
    // It asks for a hand on the reel, and for one that has done something since the grace ended:
    // whoever only waits, or only holds, would otherwise be given it at the very start.
    const works = helped && state.step - state.still > setup.graceSteps;
    if (setup.spares && !state.spared && works && state.step >= state.safeUntil) {
      state.spared = true;
      state.safeUntil = state.step + setup.spares;
    }
    if (state.step >= state.safeUntil) {
      const lost = times ? drain * times.drain : drain;
      // Like all help it asks for a hand on the reel.
      const { ends } = setup;
      const isFarOut = ends && (place < ends.within || place > 1 - ends.within);
      state.progress -= isFarOut && helped ? lost * ends.drain : lost;
      state.outsideSteps++;
    }
  }
  if (setup.bites && !isInTheAir(fish) && step >= setup.graceSteps) bite(state, setup.bites);
  if (beaten) pressBeat(state, setup, fish);
  if (setup.gifts && state.gifts) {
    const isAway = isInTheAir(fish) || state.asleep > 0 || wasAsleep;
    const about = { step, bar, half, place, inside, helped, isAway };
    const given = playGifts(setup.gifts, state.gifts, about);
    state.progress += given.brings;
    if (given.stops > 0) {
      state.asleep = given.stops;
      state.listening = false;
    }
  }
  if (setup.moments && state.moments) {
    const about = { step, bar, half, place, inside, helped, pressed: beaten };
    const given = playMoments(setup.moments, state.moments, {
      ...about,
      inTheAir: isInTheAir(fish),
      tapped,
      progress: state.progress,
      isClean: state.outsideSteps <= setup.cleanSteps,
    });
    state.progress += given.brings;
    if (setup.frost && given.frosts > 0) state.frost = Math.min(1, state.frost + given.frosts);
    if (given.pushes !== 0) state.bar = Math.min(1 - half, Math.max(half, bar + given.pushes));
    if (given.stops > state.asleep) {
      state.asleep = given.stops;
      state.listening = false;
    }
  }
  if (setup.frost && !inside && !isInTheAir(fish) && state.frost < 1) {
    state.frost = Math.max(0, state.frost - setup.frost.melts);
  }
  if (ways && kept) {
    const { speed: pushed, gives } = afterWays(ways, kept, sign, {
      step,
      bar,
      barSpeed: speed,
      half,
      place,
      inside,
      isHelped: helped,
    });
    if (pushed !== undefined) state.barSpeed = pushed;
    if (gives !== undefined) state.progress += gives;
  }
  if (judged?.costs) state.progress -= judged.costs;
  state.step++;

  if (judged?.says === 'broke' && state.trial) {
    state.trial.broke = true;
    state.outcome = 'escaped';
    return;
  }
  if (state.progress >= 1) {
    state.progress = 1;
    state.outcome = 'landed';
  } else if (state.progress <= 0 && state.hearts > 0 && helped && setup.hearts) {
    // Not lost yet. Like all help it asks for a hand: whoever lets the bar lie has no heart to spend.
    state.hearts--;
    state.progress = setup.hearts.back;
    state.safeUntil = state.step + setup.graceSteps;
  } else if (state.progress <= 0) {
    state.progress = 0;
    state.outcome = 'escaped';
  } else if (state.step >= setup.mostSteps) {
    state.outcome = 'escaped';
  }
}

function steamedAt({ moments }: ReelSetup, state: ReelState): Pick<ReelResult, 'steamed'> {
  const own = state.moments?.each[moments?.findIndex(({ kind }) => kind === 'steam') ?? -1];
  return own && own.done > 0 ? { steamed: own.at } : {};
}

/** The result of a fight as it stands. One that took a heart is never clean. */
export function reelResult(state: ReelState, setup: ReelSetup): ReelResult {
  const spent = (setup.hearts?.left ?? 0) - state.hearts;
  return {
    outcome: state.outcome,
    clean: state.outcome === 'landed' && state.outsideSteps <= setup.cleanSteps && spent === 0,
    steps: state.step,
    seconds: state.step / setup.stepsPerSecond,
    progress: state.progress,
    ...(setup.frost && { frosted: state.outcome === 'landed' && state.frost >= 1 }),
    ...(setup.moments?.some(({ kind }) => kind === 'hand') && {
      snatched: timesDone('hand', setup.moments, state.moments),
    }),
    ...(setup.moments?.some(({ kind }) => kind === 'shots') && {
      fired: timesDone('shots', setup.moments, state.moments),
    }),
    ...steamedAt(setup, state),
    ...(state.outcome === 'landed' &&
      timesDone('pair', setup.moments, state.moments) > 0 && { pocketed: true }),
    ...(setup.hearts && { hearts: spent }),
    ...(state.trial?.broke && { broke: true }),
  };
}

/**
 * Plays a whole fight from a record of the player's input, as the server
 * does to decide the result.
 *
 * `toggles` are the step numbers at which the input changed, in rising
 * order. The input starts up, so the first toggle is a press, the second a
 * release, and so on. The fight runs until it is won or lost, or to step
 * `upTo` if that is given and comes first, in which case the outcome is
 * still `fighting`.
 *
 * The record comes from a browser and cannot be trusted, so anything that is
 * not a rising list of whole step numbers is refused with an error.
 *
 * `beats` are the steps at which the second button went down, which only a rod with a
 * beat has a use for.
 *
 * `each` is told of every step as it is about to be played, and changes nothing.
 */
export function replayReel(
  setup: ReelSetup,
  path: FishPath,
  toggles: readonly number[],
  upTo: number = setup.mostSteps,
  each?: (state: Readonly<ReelState>, fish: number, holding: boolean) => void,
  beats: readonly number[] = [],
): ReelResult {
  for (const steps of [toggles, beats]) {
    let last = -1;
    for (const step of steps) {
      if (!Number.isInteger(step) || step <= last) {
        throw new Error('Reel input must be whole step numbers in rising order');
      }
      last = step;
    }
  }

  const state = startReel(setup);
  const end = Math.min(upTo, setup.mostSteps);
  let holding = false;
  let index = 0;
  let beat = 0;
  let fish = 0.5;
  while (state.outcome === 'fighting' && state.step < end) {
    while (toggles[index] === state.step) {
      holding = !holding;
      index++;
    }
    fish = fishNext(state, path, fish);
    each?.(state, fish, holding);
    const beaten = beats[beat] === state.step;
    if (beaten) beat++;
    stepReel(state, setup, fish, holding, beaten);
  }
  return reelResult(state, setup);
}
