import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { RodStats } from '@fishly/content';
import { BEHAVIOURS, CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import {
  createFishPath,
  type FishFight,
  type FishPath,
  IN_THE_AIR,
  isInTheAir,
  markOf,
  movementLeft,
} from './fishPath.ts';
import {
  barWidth,
  calmOf,
  fillSeconds,
  fishNext,
  NO_HELP,
  nextWay,
  type ReelSetup,
  type ReelState,
  reelResult,
  reelSetup,
  replayReel,
  startReel,
  stepReel,
  widthOf,
} from './reel.ts';
import { playReel } from './reelBot.ts';
import { glintAt } from './reelGifts.ts';
import { canHook } from './weight.ts';

const { reel: RULES, fight: FIGHT } = CONTENT;
const RATE = RULES.stepsPerSecond;
const STARTER: RodStats = { lure: 0, luck: 0, control: 0, calm: 0, strength: 5 };
const RODS = CONTENT.rods.filter((rod) => rod.path === 'main');

/** A fight against a fish of middling stamina, with the starter rod. */
const setup = (stamina = 0.3, rod: RodStats = STARTER): ReelSetup => reelSetup(stamina, rod, RULES);

/** Plays `steps` steps with the fish held at one spot. */
function play(state: ReelState, rules: ReelSetup, steps: number, fish: number, holding: boolean) {
  for (let i = 0; i < steps; i++) stepReel(state, rules, fish, holding);
}

/** A fish that sits wherever the bar is, so it is always inside. */
function follow(state: ReelState, rules: ReelSetup, steps: number): void {
  for (let i = 0; i < steps; i++) stepReel(state, rules, state.bar, false);
}

/** The positions of a fish over a number of seconds. */
function walk(fight: FishFight, seed: number, seconds: number, calm = 0): number[] {
  const path = createFishPath(seed, fight, calm, FIGHT, RATE);
  const positions = [path.position];
  for (let i = 0; i < seconds * RATE; i++) positions.push(path.next());
  return positions;
}

const only = (behaviour: FishFight['behaviours'][number], tempo = 0.5): FishFight => ({
  behaviours: [behaviour],
  tempo,
  stamina: 0.3,
});

/** How many steps in a row the fish held still, each time it did. The unfinished last one is left out. */
function stills(positions: readonly number[]): number[] {
  const runs: number[] = [];
  let run = 0;
  for (let i = 1; i < positions.length; i++) {
    if (positions[i] === positions[i - 1]) {
      run++;
    } else if (run > 0) {
      runs.push(run);
      run = 0;
    }
  }
  return runs;
}

function travelled(positions: readonly number[]): number {
  let sum = 0;
  for (let i = 1; i < positions.length; i++) {
    sum += Math.abs(markOf(positions[i] ?? 0) - markOf(positions[i - 1] ?? 0));
  }
  return sum;
}

const largestStep = (positions: readonly number[]): number =>
  Math.max(...positions.slice(1).map((value, i) => Math.abs(value - (positions[i] ?? 0))));

/** The furthest the fish went one way without turning back. */
function longestPull(positions: readonly number[]): number {
  let best = 0;
  let from = positions[0] ?? 0;
  let direction = 0;
  for (let i = 1; i < positions.length; i++) {
    const delta = (positions[i] ?? 0) - (positions[i - 1] ?? 0);
    if (delta === 0) continue;
    const now = delta > 0 ? 1 : -1;
    if (now !== direction) {
      from = positions[i - 1] ?? 0;
      direction = now;
    }
    best = Math.max(best, Math.abs((positions[i] ?? 0) - from));
  }
  return best;
}

const average = (numbers: readonly number[]): number =>
  numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

describe('the bar', () => {
  it('starts in the middle of the track, at rest', () => {
    const state = startReel(setup());
    expect(state).toMatchObject({ step: 0, bar: 0.5, barSpeed: 0, outcome: 'fighting' });
    expect(state.progress).toBe(RULES.progress.start);
  });

  it('is pushed right while the input is held and falls back left when it is let go', () => {
    const rules = setup();
    const held = startReel(rules);
    play(held, rules, 10, 0.5, true);
    expect(held.bar).toBeGreaterThan(0.5);
    expect(held.barSpeed).toBeGreaterThan(0);

    const released = startReel(rules);
    play(released, rules, 10, 0.5, false);
    expect(released.bar).toBeLessThan(0.5);
    expect(released.barSpeed).toBeLessThan(0);
  });

  it('gathers speed, up to its fastest', () => {
    const rules = setup();
    const state = startReel(rules);
    stepReel(state, rules, 0.5, true);
    expect(state.barSpeed).toBeCloseTo(RULES.bar.push / (RATE * RATE), 12);
    // A track twice as long would be needed to see the limit before the end is hit.
    const long = { ...rules, barWidth: 0.05, push: rules.push * 4 };
    const fast = startReel(long);
    play(fast, long, 12, 0.5, true);
    expect(fast.barSpeed).toBe(long.topSpeed);
  });

  it('never leaves the track, and bounces back a little off each end', () => {
    // No scoring, so the fight lasts as long as the bar needs watching.
    const rules = { ...setup(), fill: 0, drain: 0 };
    const half = rules.barWidth / 2;
    const state = startReel(rules);
    let bounced = false;
    for (let i = 0; i < 600; i++) {
      const before = state.barSpeed;
      stepReel(state, rules, 0.5, i < 300);
      expect(state.bar).toBeGreaterThanOrEqual(half);
      expect(state.bar).toBeLessThanOrEqual(1 - half);
      if (before > 0.005 && state.barSpeed < 0 && i < 300) {
        // It hit the right end while still being pushed right.
        expect(state.bar).toBe(1 - half);
        const arriving = Math.min(rules.topSpeed, before + rules.push);
        expect(state.barSpeed).toBeCloseTo(-arriving * rules.bounce, 12);
        bounced = true;
      }
    }
    expect(bounced).toBe(true);
    // Left alone it ends up resting against the left end.
    expect(state.bar).toBeCloseTo(half, 3);
  });

  it('is wider with more Control, up to 60% of the track', () => {
    expect(barWidth(0, RULES)).toBe(0.3);
    expect(barWidth(10, RULES)).toBeCloseTo(0.33, 12);
    expect(barWidth(100, RULES)).toBe(0.6);
    expect(barWidth(1000, RULES)).toBe(0.6);
    expect(barWidth(-1000, RULES)).toBe(0.05);
    expect(setup(0.3, { ...STARTER, control: 10 }).barWidth).toBeCloseTo(0.33, 12);
  });
});

describe('progress', () => {
  it('fills while the fish is inside the bar, and the fish is landed when it is full', () => {
    const rules = setup();
    const state = startReel(rules);
    follow(state, rules, 1);
    expect(state.progress).toBeCloseTo(rules.start + rules.fill, 12);
    expect(state.inside).toBe(true);

    const needed = Math.ceil((1 - rules.start) / rules.fill);
    follow(state, rules, needed + 5);
    expect(state.outcome).toBe('landed');
    expect(state.progress).toBe(1);
    expect(Math.abs(state.step - needed)).toBeLessThanOrEqual(1);
  });

  it('falls slower near the ends with a rod that minds them less, for a hand on the reel', () => {
    const plain = setup();
    const minds = { ...plain, ends: { within: 0.25, drain: 0.4 } };
    const lost = (rules: typeof minds | typeof plain, at: number, presses: boolean): number => {
      const state = startReel(rules);
      state.progress = 0.9;
      state.step = rules.graceSteps;
      state.still = presses ? 0 : 10_000;
      for (let i = 0; i < 40; i++) {
        // Held away from the fish, whatever the hand does.
        state.bar = at < 0.5 ? 1 - rules.barWidth / 2 : rules.barWidth / 2;
        stepReel(state, rules, at, presses && i % 8 < 4);
      }
      return 0.9 - state.progress;
    };
    expect(lost(minds, 0.1, true)).toBeLessThan(lost(plain, 0.1, true) * 0.8);
    expect(lost(minds, 0.95, true)).toBeLessThan(lost(plain, 0.95, true) * 0.8);
    expect(lost(minds, 0.6, true)).toBeCloseTo(lost(plain, 0.6, true), 12);
    expect(lost(minds, 0.1, false)).toBeCloseTo(lost(plain, 0.1, false), 12);
  });

  it('counts the fish as inside right up to the edge of the bar', () => {
    const rules = setup();
    const half = rules.barWidth / 2;
    const state = startReel(rules);
    // Step once with the fish on the bar, to learn where the bar goes next.
    stepReel(state, rules, state.bar, false);
    const probe = { ...state };
    stepReel(probe, rules, 0, false);
    const edge = startReel(rules);
    stepReel(edge, rules, edge.bar, false);
    stepReel(edge, rules, probe.bar + half, false);
    expect(edge.inside).toBe(true);
    const past = startReel(rules);
    stepReel(past, rules, past.bar, false);
    stepReel(past, rules, probe.bar + half + 0.001, false);
    expect(past.inside).toBe(false);
  });

  it('does not fall during the grace at the start', () => {
    const rules = setup();
    const state = startReel(rules);
    play(state, rules, rules.graceSteps, 0.99, false);
    expect(state.progress).toBe(rules.start);
    expect(state.outsideSteps).toBe(0);
    stepReel(state, rules, 0.99, false);
    expect(state.progress).toBeCloseTo(rules.start - rules.drain, 12);
    expect(state.outsideSteps).toBe(1);
  });

  it('falls while the fish is outside, and the fish gets away when it is empty', () => {
    const rules = setup();
    const state = startReel(rules);
    const needed = rules.graceSteps + Math.ceil(rules.start / rules.drain);
    play(state, rules, needed + 5, 0.99, false);
    expect(state.outcome).toBe('escaped');
    expect(state.progress).toBe(0);
    expect(Math.abs(state.step - needed)).toBeLessThanOrEqual(1);
  });

  it('has no floor: the weakest fish in the game gets away from a player who does not play', () => {
    const rules = setup(0);
    const state = startReel(rules);
    play(state, rules, rules.mostSteps, 0.99, false);
    expect(state.outcome).toBe('escaped');
    expect(reelResult(state, rules).seconds).toBeLessThan(5);
  });

  it('lets a fish that is neither landed nor lost get away when the time runs out', () => {
    const rules = setup();
    const state = startReel(rules);
    // In and out by turns, a little more often out than in, so progress goes nowhere.
    for (let i = 0; i < rules.mostSteps + 10; i++) {
      stepReel(state, rules, i % 11 < 5 ? state.bar : 0.99, false);
    }
    expect(state.outcome).toBe('escaped');
    expect(state.step).toBe(rules.mostSteps);
    expect(state.progress).toBeGreaterThan(0);
    expect(reelResult(state, rules).seconds).toBe(RULES.mostSeconds);
  });

  it('stands still while the fish is in the air, wherever the bar is', () => {
    const rules = setup();
    const state = startReel(rules);
    follow(state, rules, rules.graceSteps + 10);
    const before = { ...state };
    play(state, rules, 12, IN_THE_AIR + 0.95, true);
    expect(state.progress).toBe(before.progress);
    expect(state.outsideSteps).toBe(before.outsideSteps);
    expect(state.step).toBe(before.step + 12);
    // The bar can still be moved, and it lights up over the mark.
    expect(state.bar).not.toBe(before.bar);
    expect(state.inside).toBe(false);
    stepReel(state, rules, IN_THE_AIR + state.bar, false);
    expect(state.inside).toBe(true);
    expect(state.progress).toBe(before.progress);
  });

  it('leaves the bar where it is for a moment after a release, with a rod that waits', () => {
    const plain = setup();
    const waiting = reelSetup(0.3, STARTER, RULES, { ...NO_HELP, stands: 0.6 });
    const state = startReel(waiting);
    // Before anything was let go of it falls as any bar does.
    const other = startReel(plain);
    play(state, waiting, 6, 0.5, false);
    play(other, plain, 6, 0.5, false);
    expect(state.bar).toBe(other.bar);
    play(state, waiting, 20, 0.5, true);
    const { bar } = state;
    const steps = Math.round(0.6 * RATE);
    play(state, waiting, steps, 0.5, false);
    expect(state.bar).toBe(bar);
    stepReel(state, waiting, 0.5, false);
    expect(state.bar).toBeLessThan(bar);
    // A new press moves it at once, and a new release stands still afresh.
    play(state, waiting, 5, 0.5, true);
    const higher = state.bar;
    play(state, waiting, steps, 0.5, false);
    expect(state.bar).toBe(higher);
  });

  it('stays where it is let go with a rod that swaps, and goes the other way with each press', () => {
    const plain = setup();
    const swaps = reelSetup(1, STARTER, RULES, { ...NO_HELP, swaps: 3 });
    const state = startReel(swaps);
    const other = startReel(plain);
    // Untouched it falls as any bar does: nobody lands anything by letting it lie.
    play(state, swaps, 6, 0.5, false);
    play(other, plain, 6, 0.5, false);
    expect(state.bar).toBe(other.bar);
    expect(nextWay(state, swaps)).toBe(1);
    play(state, swaps, 20, 0.5, true);
    const right = state.bar;
    expect(right).toBeGreaterThan(other.bar);
    play(state, swaps, 3 * RATE, 0.5, false);
    expect(state.bar).toBe(right);
    expect(nextWay(state, swaps)).toBe(-1);
    play(state, swaps, 1, 0.5, true);
    play(state, swaps, 10, 0.5, true);
    const left = state.bar;
    expect(left).toBeLessThan(right);
    // Once more to the right, and left alone it falls in the end.
    play(state, swaps, 1, 0.5, false);
    play(state, swaps, 10, 0.5, true);
    expect(state.bar).toBeGreaterThan(left);
    const last = state.bar;
    state.progress = 0.4;
    play(state, swaps, 3 * RATE + 5, 0.5, false);
    expect(state.bar).toBeLessThan(last);
  });

  it('forgives the first slip with a rod that does, once, and only a hand that works', () => {
    const spares = reelSetup(0.9, STARTER, RULES, { ...NO_HELP, spares: 2 });
    const slip = (touch: boolean) => {
      const state = startReel(spares);
      for (let i = 0; i < spares.graceSteps + 120; i++) {
        state.progress = 0.4;
        stepReel(state, spares, state.bar, touch && i % 4 < 2);
      }
      const lost = (steps: number): number => {
        const from = state.progress;
        for (let i = 0; i < steps; i++)
          stepReel(state, spares, state.bar > 0.5 ? 0 : 1, touch && i % 4 < 2);
        return from - state.progress;
      };
      return { state, lost };
    };
    const { state, lost } = slip(true);
    state.progress = 0.8;
    expect(lost(2 * RATE)).toBe(0);
    expect(state.outsideSteps).toBe(0);
    expect(lost(10)).toBeGreaterThan(0);
    // It is spent: the next slip costs from its first step.
    for (let i = 0; i < 30; i++) stepReel(state, spares, state.bar, i % 4 < 2);
    expect(lost(10)).toBeGreaterThan(0);
    const idle = slip(false);
    idle.state.progress = 0.9;
    expect(idle.lost(10)).toBeGreaterThan(0);
  });

  it('breathes: narrower on the fish, wider off it, and never under its own width', () => {
    const rules = reelSetup(0.5, STARTER, RULES, {
      ...NO_HELP,
      breathes: { wide: 1.3, narrows: 2, swells: 0.5 },
    });
    const state = startReel(rules);
    expect(widthOf(state, rules)).toBeCloseTo(rules.barWidth * 1.3);
    for (let i = 0; i < 3 * RATE; i++) {
      state.progress = 0.5;
      stepReel(state, rules, state.bar, i % 4 < 2);
    }
    expect(widthOf(state, rules)).toBeCloseTo(rules.barWidth);
    for (let i = 0; i < RATE; i++) {
      state.progress = 0.5;
      stepReel(state, rules, state.bar > 0.5 ? 0 : 1, i % 4 < 2);
    }
    expect(widthOf(state, rules)).toBeCloseTo(rules.barWidth * 1.3);
    // Nobody at the reel: it goes down and stays there.
    for (let i = 0; i < 8 * RATE; i++) {
      state.progress = 0.5;
      stepReel(state, rules, 1, false);
    }
    expect(widthOf(state, rules)).toBeCloseTo(rules.barWidth);
  });

  it('brings the catch on for a glint under the bar, once for each, and only for a hand', () => {
    const help = { ...NO_HELP, glints: { every: 1, stays: 0.8, seconds: 0.5 } };
    const rules = reelSetup(0.5, STARTER, RULES, help);
    const total = (isAtWork: boolean): number => {
      const state = startReel(rules);
      let taken = 0;
      for (let i = 0; i < 6 * RATE; i++) {
        state.progress = 0.5;
        const glint = glintAt(rules.gifts, state.gifts, state.step);
        if (glint) state.bar = glint.at;
        stepReel(state, rules, state.bar, isAtWork && i % 4 < 2);
        if (state.progress > 0.5 + rules.helped.fill * 2) taken++;
      }
      return taken;
    };
    expect(total(true)).toBe(5);
    expect(total(false)).toBeLessThanOrEqual(1);
  });

  it('stops a fish that darts into the post, and none that strolls by', () => {
    const peg = { at: 0.5, dart: 0.45, stops: 1, times: 2 };
    const rules = reelSetup(0.5, STARTER, RULES, { ...NO_HELP, peg });
    const run = (speed: number): number => {
      const state = startReel(rules);
      let place = 0.2;
      let way = 1;
      let stood = 0;
      const path = {
        next: () => {
          place += (way * speed) / RATE;
          if (place > 0.8 || place < 0.2) way = -way;
          return place;
        },
      } as unknown as FishPath;
      let fish = place;
      for (let i = 0; i < 20 * RATE; i++) {
        state.progress = 0.5;
        const before = fish;
        fish = fishNext(state, path, fish);
        if (fish === before) stood++;
        stepReel(state, rules, fish, i % 4 < 2);
      }
      return stood;
    };
    expect(run(0.8)).toBe(2 * RATE);
    expect(run(0.2)).toBe(0);
  });

  it('stops for good once the fight is over', () => {
    const rules = setup();
    const state = startReel(rules);
    follow(state, rules, rules.mostSteps);
    const after = { ...state };
    play(state, rules, 50, 0.99, true);
    expect(state).toEqual(after);
  });

  it('takes longer to fill for a fish with more stamina', () => {
    expect(fillSeconds(0, RULES)).toBe(RULES.progress.fillSeconds.least);
    expect(fillSeconds(1, RULES)).toBe(RULES.progress.fillSeconds.most);
    expect(fillSeconds(0.5, RULES)).toBeCloseTo(3.75 + 27.92 * 0.25, 12);
    expect(fillSeconds(-3, RULES)).toBe(fillSeconds(0, RULES));
    expect(fillSeconds(9, RULES)).toBe(fillSeconds(1, RULES));
    expect(setup(0.8).fill).toBeLessThan(setup(0.2).fill);
    expect(setup(0.5).fill).toBeCloseTo(1 / (fillSeconds(0.5, RULES) * RATE), 15);
    expect(setup(0.5).drain).toBe(setup(0.5).fill * RULES.progress.drain);
  });
});

describe('a clean catch', () => {
  /** Lands a fish after leaving it outside the bar for some steps once the grace is over. */
  function landAfterSlips(rules: ReelSetup, slips: number, during: 'grace' | 'fight') {
    const state = startReel(rules);
    if (during === 'grace') {
      play(state, rules, Math.min(slips, rules.graceSteps), 0.99, false);
    } else {
      follow(state, rules, rules.graceSteps);
      play(state, rules, slips, state.bar > 0.5 ? 0.01 : 0.99, false);
    }
    follow(state, rules, rules.mostSteps);
    return reelResult(state, rules);
  }

  it('is a landed fish that never left the bar', () => {
    const rules = setup();
    const state = startReel(rules);
    follow(state, rules, rules.mostSteps);
    expect(reelResult(state, rules)).toMatchObject({ outcome: 'landed', clean: true });
  });

  it('forgives about a third of a second outside the bar, and no more', () => {
    // A fish so quick to land that the fixed allowance is the larger one.
    const quick = { ...RULES.progress, fillSeconds: { least: 2, most: 38 } };
    const rules = reelSetup(0, STARTER, { ...RULES, progress: quick });
    expect(rules.cleanSteps).toBe(Math.round(RULES.cleanSlack.seconds * RATE));
    expect(rules.cleanSteps).toBe(21);
    expect(landAfterSlips(rules, rules.cleanSteps, 'fight')).toMatchObject({
      outcome: 'landed',
      clean: true,
    });
    expect(landAfterSlips(rules, rules.cleanSteps + 1, 'fight')).toMatchObject({
      outcome: 'landed',
      clean: false,
    });
  });

  it('does not count time outside the bar during the grace', () => {
    const rules = setup(0.1);
    expect(landAfterSlips(rules, rules.graceSteps, 'grace').clean).toBe(true);
  });

  it('forgives more in a longer fight: a share of the fish’s fill time', () => {
    const long = setup(0.85);
    const seconds = fillSeconds(0.85, RULES);
    expect(long.cleanSteps).toBe(Math.round(RULES.cleanSlack.share * seconds * RATE));
    expect(long.cleanSteps).toBeGreaterThan(setup(0.1).cleanSteps * 5);
    // The weakest fish in the game: the least that is ever forgiven.
    expect(setup(0).cleanSteps / RATE).toBeCloseTo(0.35, 2);
    expect(landAfterSlips(long, long.cleanSteps, 'fight').clean).toBe(true);
    expect(landAfterSlips(long, long.cleanSteps + 1, 'fight').clean).toBe(false);
  });

  it('is never a fish that got away', () => {
    const rules = setup();
    const state = startReel(rules);
    play(state, rules, rules.mostSteps, 0.99, false);
    expect(reelResult(state, rules)).toMatchObject({ outcome: 'escaped', clean: false });
  });
});

describe('the fish’s path', () => {
  it('is the same every time for the same seed, and different for another', () => {
    const fight = CONTENT.secrets.wickfish?.fight;
    if (!fight) throw new Error('No Wickfish');
    expect(walk(fight, 11, 30)).toEqual(walk(fight, 11, 30));
    expect(walk(fight, 12, 30)).not.toEqual(walk(fight, 11, 30));
  });

  it('starts in the middle and stays on the track', () => {
    for (const species of CONTENT.fish) {
      const fight = CONTENT.secrets[species.id]?.fight;
      if (!fight) throw new Error(`No fight for ${species.id}`);
      for (let seed = 0; seed < 20; seed++) {
        const positions = walk(fight, seed, 60);
        expect(positions[0]).toBe(0.5);
        const marks = positions.map(markOf);
        expect(Math.min(...marks)).toBeGreaterThanOrEqual(0.04 - 1e-9);
        expect(Math.max(...marks)).toBeLessThanOrEqual(0.96 + 1e-9);
      }
    }
  });

  it('has not changed: this seed gives this exact path', () => {
    const positions = walk(only('darter'), 5, 4);
    expect([60, 120, 180, 240].map((step) => positions[step])).toMatchInlineSnapshot(`
      [
        0.7240105917928741,
        0.5727105309311301,
        0.7318134094369598,
        0.551759953015484,
      ]
    `);
  });

  it('refuses a behaviour that is not built yet', () => {
    const { leaper: _, ...moves } = FIGHT.moves;
    expect(() => createFishPath(1, only('leaper'), 0, { ...FIGHT, moves }, RATE)).toThrow(
      /leaper is not built yet/,
    );
    expect(() => createFishPath(1, { ...only('drifter'), behaviours: [] }, 0, FIGHT, RATE)).toThrow(
      /at least one behaviour/,
    );
  });

  describe('each behaviour moves in its own way', () => {
    it('drifter: slow, smooth wandering that never stops', () => {
      for (let seed = 0; seed < 10; seed++) {
        const positions = walk(only('drifter'), seed, 40);
        expect(Math.max(0, ...stills(positions))).toBeLessThanOrEqual(2);
        expect(largestStep(positions)).toBeLessThan(0.01);
      }
    });

    it('darter: short pauses, then a fast jump', () => {
      for (let seed = 0; seed < 10; seed++) {
        const positions = walk(only('darter'), seed, 40);
        const pauses = stills(positions).slice(1);
        expect(pauses.length).toBeGreaterThan(10);
        expect(Math.min(...pauses)).toBeGreaterThanOrEqual(0.5 * RATE);
        expect(Math.max(...pauses)).toBeLessThanOrEqual(1.3 * RATE);
        expect(largestStep(positions)).toBeGreaterThan(0.03);
      }
    });

    it('sulker: sits still far longer than a darter, then bursts further', () => {
      for (let seed = 0; seed < 10; seed++) {
        const sulker = walk(only('sulker'), seed, 60);
        const darter = walk(only('darter'), seed, 60);
        const pauses = stills(sulker).slice(1);
        expect(Math.min(...pauses)).toBeGreaterThanOrEqual(1.3 * RATE);
        expect(average(pauses)).toBeGreaterThan(average(stills(darter).slice(1)) * 2);
        expect(largestStep(sulker)).toBeGreaterThan(0.03);
      }
      const far = average(
        [0, 1, 2, 3, 4, 5].map((seed) => longestPull(walk(only('sulker'), seed, 60))),
      );
      const near = average(
        [0, 1, 2, 3, 4, 5].map((seed) => longestPull(walk(only('darter'), seed, 60))),
      );
      expect(far).toBeGreaterThan(near);
    });

    it('diver: keeps pulling toward one end, then turns for the other', () => {
      for (let seed = 0; seed < 10; seed++) {
        const positions = walk(only('diver'), seed, 40);
        expect(Math.min(...positions)).toBeLessThan(0.06);
        expect(Math.max(...positions)).toBeGreaterThan(0.94);
        expect(longestPull(positions)).toBeGreaterThan(0.85);
      }
    });

    it('feinter: most moves start the wrong way, then reverse and go further', () => {
      let feints = 0;
      let moves = 0;
      for (let seed = 0; seed < 20; seed++) {
        // Every run of steps between two rests is one move, false start and all.
        let run: number[] = [];
        for (const at of walk(only('feinter'), seed, 60)) {
          if (at !== run.at(-1)) {
            run.push(at);
            continue;
          }
          const start = run[0] ?? at;
          const end = run.at(-1) ?? at;
          if (run.length > 3) {
            moves++;
            const way = Math.sign(end - start);
            const wrong = Math.max(...run.map((x) => (start - x) * way));
            if (wrong > 0.01) {
              feints++;
              expect(Math.abs(end - start)).toBeGreaterThan(wrong);
            }
          }
          run = [at];
        }
      }
      expect(moves).toBeGreaterThan(200);
      expect(feints / moves).toBeGreaterThan(FIGHT.feint.share - 0.1);
      expect(feints / moves).toBeLessThan(FIGHT.feint.share + 0.1);
    });

    it('circler: swings to and fro about the middle, each swing quicker than the last', () => {
      for (let seed = 0; seed < 10; seed++) {
        const positions = walk(only('circler'), seed, 40);
        // The steps at which it turned round.
        const turns: number[] = [];
        for (let i = 2; i < positions.length; i++) {
          const before = (positions[i - 1] ?? 0) - (positions[i - 2] ?? 0);
          const after = (positions[i] ?? 0) - (positions[i - 1] ?? 0);
          if (before * after < 0) turns.push(i);
        }
        expect(turns.length).toBeGreaterThan(10);
        const swings = turns.slice(1).map((step, i) => step - (turns[i] ?? 0));
        const quicker = swings.slice(1).filter((length, i) => length < (swings[i] ?? 0)).length;
        expect(quicker / swings.length).toBeGreaterThan(0.6);
        expect(Math.min(...positions)).toBeGreaterThan(0.2);
        expect(Math.max(...positions)).toBeLessThan(0.8);
      }
    });

    it('leaper: goes into the air with its landing marked, and comes down there', () => {
      for (let seed = 0; seed < 10; seed++) {
        const positions = walk(only('leaper'), seed, 60);
        let leaps = 0;
        let air = 0;
        for (let i = 1; i < positions.length; i++) {
          const now = positions[i] ?? 0;
          const before = positions[i - 1] ?? 0;
          if (isInTheAir(now)) {
            air++;
            if (isInTheAir(before)) expect(now).toBe(before);
          } else if (isInTheAir(before)) {
            leaps++;
            expect(now).toBeCloseTo(before - IN_THE_AIR, 12);
          }
        }
        expect(leaps).toBeGreaterThan(10);
        // Over half a second to reach the mark, and most of the fight is in the water.
        expect(air / leaps / RATE).toBeGreaterThan(0.5);
        expect(air / positions.length).toBeLessThan(0.5);
      }
    });

    it('thrasher: shakes many times a second, always about where it drifts', () => {
      for (let seed = 0; seed < 10; seed++) {
        const positions = walk(only('thrasher'), seed, 40);
        let turns = 0;
        for (let i = 2; i < positions.length; i++) {
          const before = (positions[i - 1] ?? 0) - (positions[i - 2] ?? 0);
          const after = (positions[i] ?? 0) - (positions[i - 1] ?? 0);
          if (before * after < 0) turns++;
        }
        // Two turns to a shake.
        expect(turns / 40).toBeGreaterThan(FIGHT.shake.perSecond * 1.5);
        expect(longestPull(positions)).toBeLessThan(0.6);
      }
    });
  });

  it('moves more at a higher tempo, whatever the behaviour', () => {
    for (const behaviour of BEHAVIOURS) {
      const at = (tempo: number): number =>
        average(
          [0, 1, 2, 3, 4, 5, 6, 7].map((seed) => travelled(walk(only(behaviour, tempo), seed, 60))),
        );
      expect(at(0.5), behaviour).toBeGreaterThan(at(0.1) * 1.3);
      expect(at(0.9), behaviour).toBeGreaterThan(at(0.5) * 1.3);
    }
  });

  it('switches between the behaviours of a fish that has several', () => {
    const both: FishFight = { behaviours: ['drifter', 'sulker'], tempo: 0.5, stamina: 0.3 };
    for (let seed = 0; seed < 10; seed++) {
      const positions = walk(both, seed, 60);
      // The sulker's long stillness, and more wandering than a sulker alone ever does.
      expect(Math.max(...stills(positions))).toBeGreaterThanOrEqual(1.3 * RATE);
      expect(travelled(positions)).toBeGreaterThan(travelled(walk(only('sulker'), seed, 60)));
    }
  });

  it('moves less against a calmer rod, but Calm never stops a fish', () => {
    expect(movementLeft(0, FIGHT)).toBe(1);
    expect(movementLeft(20, FIGHT)).toBeCloseTo(0.9, 12);
    expect(movementLeft(100, FIGHT)).toBe(0.5);
    expect(movementLeft(5000, FIGHT)).toBe(FIGHT.calm.least);
    // Less than none, as in a storm, stirs it up, within a limit.
    expect(movementLeft(-16, FIGHT)).toBeCloseTo(1.08, 12);
    expect(movementLeft(-500, FIGHT)).toBe(FIGHT.calm.most);
    for (const behaviour of BEHAVIOURS) {
      const at = (calm: number): number =>
        average(
          [0, 1, 2, 3, 4, 5, 6, 7].map((seed) => travelled(walk(only(behaviour), seed, 60, calm))),
        );
      expect(at(60), behaviour).toBeLessThan(at(0) * 0.9);
      expect(at(5000), behaviour).toBeGreaterThan(at(0) * 0.2);
    }
  });
});

describe('a whole fight', () => {
  const fightOf = (fishId: string, rod: RodStats, seed: number) =>
    startFight(CONTENT, fishId, rod, seed);

  it('gives the server the same result as the browser, from the same presses', () => {
    for (const species of CONTENT.fish) {
      for (let seed = 0; seed < 12; seed++) {
        // The browser: steps the fight live, noting each press and release.
        const live = fightOf(species.id, STARTER, seed);
        const played = playReel(live.setup, live.path, 15);
        // The server: starts the same fight again and replays the record.
        const again = fightOf(species.id, STARTER, seed);
        const { toggles, ...result } = played;
        expect(replayReel(again.setup, again.path, toggles), species.id).toEqual(result);
      }
    }
  });

  it('has not changed: this fight and these presses give this exact result', () => {
    const { setup: rules, path } = fightOf('moonscale-gar', STARTER, 3);
    const played = playReel(rules, path, 15);
    expect({
      presses: played.toggles.length,
      first: played.toggles.slice(0, 6),
      outcome: played.outcome,
      clean: played.clean,
      steps: played.steps,
    }).toMatchInlineSnapshot(`
      {
        "clean": false,
        "first": [
          1,
          3,
          5,
          7,
          9,
          11,
        ],
        "outcome": "landed",
        "presses": 184,
        "steps": 702,
      }
    `);
  });

  it('can be replayed part of the way', () => {
    const { setup: rules, path } = fightOf('tidewarden', { ...STARTER, strength: 40 }, 1);
    const part = replayReel(rules, path, [10, 40, 70], 120);
    expect(part).toMatchObject({ outcome: 'fighting', clean: false, steps: 120, seconds: 2 });
  });

  it('ignores presses that come after the fight has ended', () => {
    const first = fightOf('dock-sprat', STARTER, 4);
    const played = playReel(first.setup, first.path, 0);
    expect(played.outcome).toBe('landed');
    const again = fightOf('dock-sprat', STARTER, 4);
    const late = [...played.toggles, played.steps + 50, played.steps + 90];
    expect(replayReel(again.setup, again.path, late).steps).toBe(played.steps);
  });

  it('refuses a record that is not whole step numbers in rising order', () => {
    const attempt = (toggles: number[]) => () => {
      const { setup: rules, path } = fightOf('dock-sprat', STARTER, 4);
      return replayReel(rules, path, toggles);
    };
    expect(attempt([5, 5])).toThrow(/rising order/);
    expect(attempt([9, 4])).toThrow(/rising order/);
    expect(attempt([-1, 4])).toThrow(/rising order/);
    expect(attempt([2.5])).toThrow(/whole step numbers/);
    expect(attempt([Number.NaN])).toThrow(/whole step numbers/);
    expect(attempt([3, Number.POSITIVE_INFINITY])).toThrow(/whole step numbers/);
    expect(attempt([0, 7, 30])).not.toThrow();
  });

  it('uses the rod: Control widens the bar and Calm slows the fish', () => {
    const plain = fightOf('wickfish', STARTER, 2);
    const better = fightOf('wickfish', { ...STARTER, control: 40, calm: 40 }, 2);
    expect(better.setup.barWidth).toBeGreaterThan(plain.setup.barWidth);
    const distance = (path: FishPath): number => {
      let sum = 0;
      let last = path.position;
      for (let i = 0; i < 1800; i++) {
        const now = markOf(path.next());
        sum += Math.abs(now - last);
        last = now;
      }
      return sum;
    };
    expect(distance(better.path)).toBeLessThan(distance(plain.path));
  });

  it('refuses a fish with no fight written', () => {
    expect(() => fightOf('no-such-fish', STARTER, 1)).toThrow(/no fight written/);
  });
});

describe('the fish in the game data', () => {
  const FIGHTS = 120;

  /** How a stand-in player does against one fish with one rod, over many fights. */
  function record(fishId: string, rod: RodStats, reactionSteps: number) {
    let landed = 0;
    let clean = 0;
    let seconds = 0;
    for (let seed = 0; seed < FIGHTS; seed++) {
      const { setup: rules, path } = startFight(CONTENT, fishId, rod, seed);
      const result = playReel(rules, path, reactionSteps);
      if (result.outcome === 'landed') landed++;
      if (result.clean) clean++;
      seconds += result.seconds;
    }
    return { landed: landed / FIGHTS, clean: clean / FIGHTS, seconds: seconds / FIGHTS };
  }

  const hookable = (rod: RodStats) =>
    // What only the bird brings up is never on a line.
    CONTENT.fish.filter(
      (species) => canHook(species, rod.strength) && species.area !== CONTENT.bird.only.area,
    );

  // That a player who does not steer hardly lands any: `reelIdle1.test.ts` and its three neighbours.

  it.each(RODS)('can all be landed on the $name a quarter of a second late', (rod) => {
    for (const species of hookable(rod.stats)) {
      expect(record(species.id, rod.stats, 15).landed, species.id).toBe(1);
    }
  });

  it('are easiest when Common or Uncommon: even a slow player always lands those', () => {
    for (const species of CONTENT.fish) {
      if (species.rarity !== 'common' && species.rarity !== 'uncommon') continue;
      expect(record(species.id, STARTER, 24).landed, species.id).toBe(1);
    }
  });

  it('take longer the rarer they are', () => {
    const seconds = (rarity: string): number =>
      average(
        CONTENT.fish
          .filter((species) => species.rarity === rarity)
          .map((species) => record(species.id, { ...STARTER, strength: 40 }, 15).seconds),
      );
    const [common, uncommon, rare, epic, legendary] = [
      'common',
      'uncommon',
      'rare',
      'epic',
      'legendary',
    ].map(seconds) as [number, number, number, number, number];
    expect(common).toBeGreaterThan(3);
    expect(common).toBeLessThan(8);
    expect(uncommon).toBeGreaterThan(common);
    expect(rare).toBeGreaterThan(uncommon);
    expect(rare).toBeLessThan(25);
    expect(epic).toBeGreaterThan(rare);
    expect(legendary).toBeGreaterThan(epic);
    expect(legendary).toBeLessThan(RULES.mostSeconds / 2);
  });

  it('can be caught clean, more easily the commoner they are', () => {
    const clean = (rarity: string): number =>
      average(
        CONTENT.fish
          .filter((species) => species.rarity === rarity)
          .map((species) => record(species.id, STARTER, 15).clean),
      );
    expect(clean('common')).toBeGreaterThan(0.5);
    expect(clean('uncommon')).toBeGreaterThan(0.3);
    expect(clean('uncommon')).toBeLessThan(clean('common'));
    expect(clean('rare')).toBeLessThan(clean('uncommon'));
  });

  it('are easier with a better rod', () => {
    const quayside = CONTENT.rods.find((rod) => rod.id === 'quayside-rod');
    const lamplighter = CONTENT.rods.find((rod) => rod.id === 'lamplighter-rod');
    if (!quayside || !lamplighter) throw new Error('Rods missing');
    const weak = record('tidewarden', quayside.stats, 15);
    const strong = record('tidewarden', lamplighter.stats, 15);
    expect(strong.seconds).toBeLessThan(weak.seconds);
  });
});

describe('the reel code', () => {
  const source = (name: string): string =>
    readFileSync(join(import.meta.dirname, name), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');

  it('uses only arithmetic that every JavaScript engine does identically', () => {
    // Powers, roots of roots, sines and logarithms may differ in the last digit between engines.
    const inexact =
      /\*\*|Math\.(pow|exp|expm1|log\w*|sin\w*|cos\w*|tan\w*|atan\w*|asin|acos|cbrt|hypot)/;
    for (const name of [
      'reel.ts',
      'reelGifts.ts',
      'moments.ts',
      'fishPath.ts',
      'fightSigns.ts',
      'fightWays.ts',
      'fightCounts.ts',
      'fight.ts',
      'random.ts',
    ]) {
      expect(inexact.test(source(name)), name).toBe(false);
    }
  });
});

describe('a fish that bites back', () => {
  const { bites: RULE } = CONTENT.fleeting.wood.wicked;
  const bitten = (rod: RodStats = STARTER): ReelSetup => ({
    ...reelSetup(0.5, rod, RULES, { ...NO_HELP, bites: RULE }),
    // So that a fight lasts as long as the bar needs watching.
    fill: 0,
    drain: 0,
    helped: { steps: 0, fill: 0, drain: 0, strike: 0 },
  });
  const seconds = (count: number): number => Math.round(count * RATE);

  it('takes a piece after a while outside the bar, and more in time, but never all of it', () => {
    const rules = bitten();
    const state = startReel(rules);
    // Let go, the bar lies at the left end, far from a fish at the right one.
    play(state, rules, rules.graceSteps, 0.99, false);
    expect(state.bitten).toBe(0);
    play(state, rules, seconds(RULE.after), 0.99, false);
    expect(state.bitten).toBe(1);
    expect(widthOf(state, rules)).toBeCloseTo(rules.barWidth * (1 - RULE.piece));
    play(state, rules, seconds(RULE.every), 0.99, false);
    expect(state.bitten).toBe(2);
    play(state, rules, seconds(RULE.every * 9), 0.99, false);
    expect(state.bitten).toBe(RULE.most);
    expect(widthOf(state, rules)).toBeGreaterThan(rules.barWidth * 0.4);
  });

  it('gives the bar back to whoever keeps it inside for a moment without a slip', () => {
    const rules = bitten();
    const state = startReel(rules);
    play(state, rules, rules.graceSteps + seconds(RULE.after), 0.99, false);
    follow(state, rules, seconds(RULE.heals) - 1);
    expect(state.bitten).toBe(1);
    play(state, rules, 1, 0.99, false);
    follow(state, rules, seconds(RULE.heals) - 1);
    expect(state.bitten).toBe(1);
    follow(state, rules, 1);
    expect(state.bitten).toBe(0);
    expect(widthOf(state, rules)).toBe(rules.barWidth);
  });

  it('leaves the bar as it is in any other water', () => {
    const rules = { ...setup(), fill: 0, drain: 0 };
    const state = startReel(rules);
    play(state, rules, 600, 0.99, false);
    expect(state.bitten).toBe(0);
    expect(widthOf(state, rules)).toBe(rules.barWidth);
  });

  it('is the same fight for the room as for the page', () => {
    const help = { reel: { ...NO_HELP, bites: RULE }, path: {} };
    const rod: RodStats = { ...STARTER, strength: 100, control: 6 };
    for (let seed = 0; seed < 40; seed++) {
      const fight = () => startFight(CONTENT, 'thumbnip', rod, seed, help);
      const { setup: rules, path } = fight();
      const { toggles, ...played } = playReel(rules, path, 15);
      expect(replayReel(rules, fight().path, toggles)).toEqual(played);
    }
  });
});

describe('a fish that settles', () => {
  const { calms: RULE } = CONTENT.choir.quarters;
  const settling = (rod: RodStats = STARTER): ReelSetup => ({
    ...reelSetup(0.5, rod, RULES, { ...NO_HELP, calms: RULE }),
    fill: 0,
    drain: 0,
  });
  /** Steps on the fish with a press or a release every fifth of a second, or with none at all. */
  const keep = (state: ReelState, rules: ReelSetup, steps: number, isHandsOn = true): void => {
    const quiet = { ...rules, helped: { ...rules.helped, fill: 0, drain: 0 } };
    for (let i = 0; i < steps; i++)
      stepReel(state, quiet, state.bar, isHandsOn && Math.floor(i / 12) % 2 === 0);
  };

  it('leaves whoever keeps it on the bar a wider one, up to the most', () => {
    const rules = settling();
    const state = startReel(rules);
    const steps = Math.round(RULE.every * RATE);
    keep(state, rules, steps - 1);
    expect(calmOf(state, rules)).toBe(0);
    keep(state, rules, 1);
    expect(widthOf(state, rules)).toBeCloseTo(rules.barWidth * (1 + RULE.piece));
    keep(state, rules, steps * 9);
    expect(calmOf(state, rules)).toBe(RULE.most);
    expect(widthOf(state, rules)).toBeCloseTo(rules.barWidth * (1 + RULE.piece * RULE.most));
  });

  it('gives nothing to a hand that does nothing, and nothing past the widest bar', () => {
    const rules = settling();
    const state = startReel(rules);
    keep(state, rules, RATE * 60, false);
    expect(calmOf(state, rules)).toBe(0);
    const wide = settling({ ...STARTER, control: 1000 });
    const best = startReel(wide);
    keep(best, wide, RATE * 60);
    expect(widthOf(best, wide)).toBeCloseTo(RULES.bar.widest);
    // A rod whose bar breathes, swollen to its widest, leaves less room for it.
    const breathes = { wide: 1.3, narrows: 1.5, swells: 2.5 };
    const strong = { ...STARTER, control: 60 };
    const both = reelSetup(0.5, strong, RULES, { ...NO_HELP, calms: RULE, breathes });
    const swollen = startReel(both);
    swollen.calmed = RATE * 600;
    const most = Math.max(RULES.bar.widest, both.barWidth * breathes.wide);
    expect(widthOf(swollen, both)).toBeLessThanOrEqual(most + 1e-9);
  });

  it('is the same fight for the room as for the page, and lands more fish', () => {
    const help = { reel: { ...NO_HELP, calms: RULE }, path: {} };
    const rod: RodStats = { ...STARTER, strength: 100, control: 10, calm: 10 };
    const landed = [0, 0];
    for (let seed = 0; seed < 60; seed++) {
      for (const [i, given] of [undefined, help].entries()) {
        const fight = () => startFight(CONTENT, 'thumbnip', rod, seed, given);
        const { setup: rules, path } = fight();
        const { toggles, ...played } = playReel(rules, path, 15);
        expect(replayReel(rules, fight().path, toggles)).toEqual(played);
        if (played.outcome === 'landed') landed[i] = (landed[i] ?? 0) + 1;
      }
    }
    expect(landed[1]).toBeGreaterThanOrEqual(landed[0] ?? 0);
  });
});
