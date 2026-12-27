import type { Trial, TrialTask } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import type { FishPath } from './fishPath.ts';
import {
  fishNext,
  pathStep,
  type ReelResult,
  type ReelSetup,
  reelResult,
  replayReel,
  startReel,
  stepReel,
} from './reel.ts';
import { playReel, playWithoutSteering } from './reelBot.ts';
import { startTrial } from './trial.ts';
import { isBarShown, isGust, isSecondSpell } from './trialRule.ts';

const TRIALS = CONTENT.quests.flatMap((quest) =>
  quest.steps.flatMap(({ task }) => (task.by === 'trial' ? [[quest.id, task] as const] : [])),
);

/** Somebody who knows the rule and sees everything `late` steps too late. */
function keepsTo(
  setup: ReelSetup,
  path: FishPath,
  late: number,
): ReelResult & { toggles: number[] } {
  const { trial: rule } = setup;
  const state = startReel(setup);
  const half = setup.barWidth / 2;
  const seen: number[] = [];
  const toggles: number[] = [];
  let holding = false;
  let fish = 0.5;
  let from = 0.5;
  while (state.outcome === 'fighting') {
    fish = fishNext(state, path, fish);
    seen.push(fish);
    const { step, bar, barSpeed } = state;
    let to = seen[Math.max(0, seen.length - 1 - late)] ?? fish;
    if (rule?.by === 'half') to = Math.min(to, rule.most - 0.04);
    if (rule?.by === 'ends') to = Math.min(1 - half - 0.06, Math.max(half + 0.06, to));
    if (rule?.by === 'still') {
      if (!isSecondSpell(rule.steps, step)) from = bar;
      else to = from;
    }
    const braking = barSpeed >= 0 ? setup.drift : setup.push;
    let want = to > bar + (barSpeed * Math.abs(barSpeed)) / (2 * braking);
    if (rule?.by === 'gentle') {
      const speed = Math.max(-0.6, Math.min(0.6, (to - bar) * 8)) * rule.speed;
      want = barSpeed < speed;
    }
    if (rule?.by === 'handsOff' && step < rule.steps + late) want = false;
    if (rule?.by === 'hammer') {
      const off = Math.abs(step - Math.round(step / rule.every) * rule.every);
      if (step > rule.every / 2 && off <= rule.window + 4) want = false;
    }
    // Leaning a little early costs less than leaning late.
    if (rule?.by === 'gusts' && (isGust(rule, step) || isGust(rule, step + 5))) want = true;
    // Nobody presses more often than so many times a second.
    const last = toggles.at(-1) ?? Number.NEGATIVE_INFINITY;
    if (want !== holding && step - last >= 4) {
      holding = want;
      toggles.push(step);
    }
    stepReel(state, setup, fish, holding);
  }
  return { ...reelResult(state, setup), toggles };
}

describe('the trials at the reel', () => {
  it('are there for every large town, and an exam for every main rod and the twins of two', () => {
    expect(TRIALS).toHaveLength(10 + 17);
  });

  it.each(TRIALS)('%s can be passed by whoever keeps to the rule', (_, task) => {
    for (const late of [6, 14]) {
      const { setup, path } = startTrial(CONTENT, task);
      const run = keepsTo(setup, path, late);
      expect(run.outcome, `${late} steps late`).toBe('landed');
      // The room comes to the same from the presses alone.
      const again = startTrial(CONTENT, task);
      expect(replayReel(again.setup, again.path, run.toggles).outcome).toBe('landed');
    }
  });

  it.each(TRIALS)('%s is lost by whoever does nothing, or never lets go', (_, task) => {
    for (const holding of [false, true]) {
      const { setup, path } = startTrial(CONTENT, task);
      expect(playWithoutSteering(setup, path, holding).outcome).toBe('escaped');
    }
  });

  const minded = TRIALS.filter(([, { rule }]) => rule.by !== 'blind' && rule.by !== 'ends');
  it.each(minded)(
    '%s is lost, or half as long again, for a good angler who does not mind the rule',
    (_, task) => {
      const minds = startTrial(CONTENT, task);
      const ignores = startTrial(CONTENT, task);
      const least = keepsTo(minds.setup, minds.path, 14).steps * 1.5;
      const { outcome, steps } = playReel(ignores.setup, ignores.path, 14);
      expect(outcome === 'escaped' || steps > least, `${outcome} ${steps} ${least}`).toBe(true);
    },
  );
});

describe('the rules', () => {
  const paper: Pick<Trial, 'lands' | 'path'> = {
    lands: 10,
    path: [
      [0.5, 1, 6],
      [0.4, 1, 6],
    ],
  };
  const start = (rule: TrialTask['rule']) => startTrial(CONTENT, { ...paper, rule });

  it('end it at once with a press too soon', () => {
    const { setup, path } = start({ by: 'handsOff', seconds: 5 });
    const result = replayReel(setup, path, [60]);
    expect(result).toMatchObject({ outcome: 'escaped', broke: true });
    expect(result.steps).toBeLessThan(65);
  });

  it('end it at a wall, but not while one gets it off the floor', () => {
    const { setup, path } = start({ by: 'ends', plates: 12 });
    const result = replayReel(setup, path, []);
    expect(result).toMatchObject({ outcome: 'escaped', broke: true });
    expect(result.steps).toBeGreaterThanOrEqual(setup.graceSteps);
  });

  it('carry off a bar that is let go in a gust, and leave one that leans', () => {
    const { setup } = start({ by: 'gusts', every: 2, lasts: 0.5, speed: 0.4, costs: 0.1 });
    const { trial: rule } = setup;
    if (rule?.by !== 'gusts') throw new Error('No gusts');
    const blown = [false, true].map((leans) => {
      const state = startReel(setup);
      while (!isGust(rule, state.step)) stepReel(state, setup, 0.5, state.step % 8 < 4);
      const before = state.bar;
      while (isGust(rule, state.step)) stepReel(state, setup, 0.5, leans);
      return state.bar - before;
    });
    expect(blown[0]).toBeLessThan(-0.1);
    expect(blown[1]).toBe(0);
  });

  it('hide the bar every other spell', () => {
    const rule = { by: 'blind', steps: 60 } as const;
    const shown = [0, 59, 60, 119, 120].map((step) => isBarShown(rule, step));
    expect(shown).toEqual([true, true, false, false, true]);
  });

  it('play a rod of its own as the shop sells it, and a lent one plain', () => {
    const rule = { by: 'blind', seconds: 1 } as const;
    const lent = start(rule).setup;
    const own = startTrial(CONTENT, { ...paper, rule, rod: 'slowfrost-rod' }).setup;
    expect(own.barWidth).toBeGreaterThan(lent.barWidth);
  });
});

describe('a hammer that puts a fish to sleep', () => {
  const rod = CONTENT.rods.find(({ id }) => id === 'snooze-rod');
  const { every, sleeps = 0 } = rod?.gives?.beat ?? { every: 0 };
  const rate = CONTENT.reel.stepsPerSecond;
  const strikes = every * rate;
  const nap = sleeps * rate;

  /** Where the fish is on each step, and the step of its path, with the second button pressed at these. */
  function fight(beats: number[]): { fish: number[]; steps: number[] } {
    const { setup, path } = startTrial(CONTENT, {
      rule: { by: 'blind', seconds: 1 },
      lands: 20,
      path: [
        [0.8, 2],
        [0.2, 2],
      ],
      rod: 'snooze-rod',
    });
    const { trial: _, ...plain } = setup;
    const state = startReel(plain);
    const out = { fish: [] as number[], steps: [] as number[] };
    let fish = 0.5;
    while (state.outcome === 'fighting' && state.step < strikes + 400) {
      fish = fishNext(state, path, fish);
      out.fish.push(Math.abs(fish));
      out.steps.push(pathStep(state));
      stepReel(state, plain, fish, fish > state.bar, beats.includes(state.step));
    }
    return out;
  }

  it('does it once, when the button goes down as it strikes', () => {
    const awake = fight([]);
    const asleep = fight([strikes, strikes * 2]);
    expect(nap).toBeGreaterThan(60);
    expect(new Set(asleep.fish.slice(strikes + 2, strikes + nap - 2)).size).toBe(1);
    expect(new Set(awake.fish.slice(strikes + 2, strikes + nap - 2)).size).toBeGreaterThan(10);
    // Afterwards it goes on along the same way, from where it was.
    const last = asleep.steps.at(-1) ?? 0;
    expect(last).toBeLessThan(asleep.steps.length - nap + 3);
    expect(asleep.fish.at(-1)).toBeCloseTo(awake.fish[last] ?? -1, 6);
  });

  it('does nothing for a press beside it', () => {
    expect(fight([strikes - 60]).fish).toEqual(fight([]).fish);
  });
});
