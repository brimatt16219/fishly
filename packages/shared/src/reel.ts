import type { ReelRules, RodStats } from '@fishly/content';
import { type FishPath, isInTheAir, isStruck, markOf } from './fishPath.ts';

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
  /** With a rod that waits for the hand: steps the bar stands still after a release, before it falls. */
  stands?: number;
}

/**
 * What gear gives on the reel counts only for a player who is playing: it needs a press
 * or a release this often. Without that, some enchants would land the best fish in the
 * game for somebody who never touches it. Whoever steers is without the help in one or
 * two steps of a hundred, and does not notice.
 */
export const HANDS_ON_SECONDS = 1.5;

/** What gear does to a fight. `strike` is in seconds of filling, the rest are times and shares. */
export interface ReelHelp {
  fill: number;
  start: number;
  drain: number;
  slack: number;
  strike: number;
  frost?: { seconds: number; melts: number };
  /** Seconds the bar stands still after a release. */
  stands?: number;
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
  const slack = Math.max(rules.cleanSlack.seconds, rules.cleanSlack.share * seconds);
  return {
    stepsPerSecond: rate,
    barWidth: barWidth(rod.control, rules),
    push: rules.bar.push / (rate * rate),
    drift: rules.bar.drift / (rate * rate),
    topSpeed: rules.bar.topSpeed / rate,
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
    ...(help.stands && { stands: Math.round(help.stands * rate) }),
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
    outcome: 'fighting',
  };
}

/**
 * Plays one step: moves the bar, then scores the fish against it. `fish` is
 * where the marker is on this step and `holding` whether the input is down.
 * While the fish is in the air progress stands still: the bar has that long
 * to reach the mark where it will land. Does nothing once the fight is over.
 */
export function stepReel(state: ReelState, setup: ReelSetup, fish: number, holding: boolean): void {
  if (state.outcome !== 'fighting') return;

  // Holding pushes the bar right; letting go lets it fall back left, and with a rod that
  // waits it stands still first. Never at the start, where nothing has been let go of yet.
  const since = holding === state.holding ? state.still : 0;
  const waits = !holding && since < (setup.stands ?? 0) && (state.holding || state.step > since);
  let speed = waits ? 0 : state.barSpeed + (holding ? setup.push : -setup.drift);
  if (speed > setup.topSpeed) speed = setup.topSpeed;
  if (speed < -setup.topSpeed) speed = -setup.topSpeed;
  let bar = state.bar + speed;
  const half = setup.barWidth / 2;
  if (bar < half) {
    bar = half;
    if (speed < 0) speed = -speed * setup.bounce;
  } else if (bar > 1 - half) {
    bar = 1 - half;
    if (speed > 0) speed = -speed * setup.bounce;
  }
  state.bar = bar;
  state.barSpeed = speed;

  if (holding !== state.holding) {
    state.holding = holding;
    state.still = 0;
  }
  const helped = state.still < setup.helped.steps;
  const { fill, drain } = helped ? setup.helped : setup;
  state.still++;

  const inside = Math.abs(markOf(fish) - bar) <= half;
  state.inside = inside;
  if (isInTheAir(fish)) {
    // Nothing is won or lost (design bible, section 5).
  } else if (inside) {
    state.progress += fill;
    if (helped && isStruck(fish)) state.progress += setup.helped.strike;
    // Frost asks for a hand as well: a bar that nobody touches freezes nothing.
    if (setup.frost && helped && state.frost < 1) {
      state.frost = Math.min(1, state.frost + setup.frost.covers);
    }
  } else if (state.step >= setup.graceSteps) {
    state.progress -= drain;
    state.outsideSteps++;
  }
  if (setup.frost && !inside && !isInTheAir(fish) && state.frost < 1) {
    state.frost = Math.max(0, state.frost - setup.frost.melts);
  }
  state.step++;

  if (state.progress >= 1) {
    state.progress = 1;
    state.outcome = 'landed';
  } else if (state.progress <= 0) {
    state.progress = 0;
    state.outcome = 'escaped';
  } else if (state.step >= setup.mostSteps) {
    state.outcome = 'escaped';
  }
}

/** The result of a fight as it stands. */
export function reelResult(state: ReelState, setup: ReelSetup): ReelResult {
  return {
    outcome: state.outcome,
    clean: state.outcome === 'landed' && state.outsideSteps <= setup.cleanSteps,
    steps: state.step,
    seconds: state.step / setup.stepsPerSecond,
    progress: state.progress,
    ...(setup.frost && { frosted: state.outcome === 'landed' && state.frost >= 1 }),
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
 * `each` is told of every step as it is about to be played, and changes nothing.
 */
export function replayReel(
  setup: ReelSetup,
  path: FishPath,
  toggles: readonly number[],
  upTo: number = setup.mostSteps,
  each?: (state: Readonly<ReelState>, fish: number, holding: boolean) => void,
): ReelResult {
  let last = -1;
  for (const toggle of toggles) {
    if (!Number.isInteger(toggle) || toggle <= last) {
      throw new Error('Reel input must be whole step numbers in rising order');
    }
    last = toggle;
  }

  const state = startReel(setup);
  const end = Math.min(upTo, setup.mostSteps);
  let holding = false;
  let index = 0;
  while (state.outcome === 'fighting' && state.step < end) {
    while (toggles[index] === state.step) {
      holding = !holding;
      index++;
    }
    const fish = path.next();
    each?.(state, fish, holding);
    stepReel(state, setup, fish, holding);
  }
  return reelResult(state, setup);
}
