import { allMoments, RODS, type RodMoment } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { gearOf } from './gear.ts';
import { fallOn, lampsLit, readyOf, waveOn } from './moments.ts';
import {
  NO_HELP,
  placeOf,
  type ReelSetup,
  type ReelState,
  reelSetup,
  replayReel,
  startReel,
  stepReel,
} from './reel.ts';
import { playReel, playWithoutSteering } from './reelBot.ts';
import {
  handed,
  keptAfterCatch,
  keptAfterLoss,
  nothingKept,
  readKept,
  readRodRequest,
  shipComes,
  writeKept,
} from './rodKept.ts';

const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};
const ROD_IDS = [
  'compromise-rod',
  'last-round-rod',
  'old-hand-rod',
  'long-dipper',
  'nine-lanterns-rod',
  'kettle-lid-rod',
  'softshoe-rod',
  'second-pocket-rod',
  'day-job-rod',
  'crumbs-rod',
  'lullaby-rod',
  'elbow-grease-rod',
  'curtains-drawn-rod',
];
/** Those that may do something with the bar off the fish. */
const REACHES = ['long-dipper', 'compromise-rod', 'crumbs-rod'];
const momentsOf = (id: string): readonly RodMoment[] => allMoments(rodOf(id).gives);
const setupOf = (moments: readonly RodMoment[], stamina = 1): ReelSetup =>
  reelSetup(stamina, rodOf('quayside-rod').stats, CONTENT.reel, { ...NO_HELP, moments });

type Hand = 'works' | 'still';
/** Plays so many steps with the fish under the bar or away from it. The fight never ends: its catch is set back at each step. */
function play(
  setup: ReelSetup,
  steps: number,
  {
    on = true,
    hand = 'works',
    press = [],
    each,
  }: {
    on?: boolean | ((step: number) => boolean);
    hand?: Hand;
    press?: readonly number[];
    each?: (state: ReelState) => void;
  } = {},
): ReelState & { sum: number } {
  const state = { ...startReel(setup), sum: 0 };
  state.progress = 0.4;
  while (state.step < steps) {
    const sits = typeof on === 'function' ? on(state.step) : on;
    const fish = sits ? state.bar : state.bar > 0.5 ? 0.06 : 0.94;
    const holds = hand === 'works' && state.step % 4 < 2;
    stepReel(state, setup, fish, holds, press.includes(state.step));
    state.sum += state.progress - 0.4;
    state.progress = 0.4;
    each?.(state);
  }
  return state;
}
/** What the moments added to a fight, beside the same one without them. */
const gained = (moments: readonly RodMoment[], steps: number, how: Parameters<typeof play>[2]) =>
  play(setupOf(moments), steps, how).sum - play(setupOf([]), steps, how).sum;

describe('the moments of a rod', () => {
  it('do nothing for whoever does nothing, though the fish lie under the bar', () => {
    for (const id of ROD_IDS) {
      const moments = momentsOf(id);
      expect(moments.length, id).toBeGreaterThan(0);
      // The hand counts for a moment after its last press, and at the start there was none.
      expect(gained(moments, 900, { hand: 'still', press: [400, 500] }), id).toBeLessThan(1e-9);
    }
  });

  it('do nothing off the fish, but for a thing that is caught', () => {
    for (const id of ROD_IDS.filter((one) => !REACHES.includes(one))) {
      expect(gained(momentsOf(id), 700, { on: false, press: [300, 500] }), id).toBeCloseTo(0, 9);
    }
  });

  it('win no fight that is not steered', () => {
    const day = { area: 'lanternquay', time: 'day', sky: { id: 'clear', effects: {} }, streak: 0 };
    for (const id of ROD_IDS) {
      const { reel, path, stats } = gearOf(
        { rod: rodOf(id), enchants: [], charms: [] },
        day as unknown as Parameters<typeof gearOf>[1],
      );
      for (let seed = 1; seed <= 12; seed++) {
        const fight = () => startFight(CONTENT, 'harbourlight', stats, seed, { reel, path });
        const { setup } = fight();
        for (const holding of [false, true]) {
          const { outcome } = playWithoutSteering(setup, fight().path, holding);
          expect(outcome, `${id} ${seed}`).toBe('escaped');
        }
      }
    }
  });

  it('are played again to the same end from the presses', () => {
    for (const id of ROD_IDS) {
      const { stats } = rodOf(id);
      const help = { reel: { ...NO_HELP, moments: momentsOf(id) }, path: {} };
      const fight = () => startFight(CONTENT, 'harbourlight', stats, 7, help);
      const { setup, path } = fight();
      const { toggles, beats, ...result } = playReel(setup, path, 14);
      const again = replayReel(setup, fight().path, toggles, undefined, undefined, beats);
      expect(again, id).toEqual(result);
    }
  });
});

describe('a wave', () => {
  const wave = { kind: 'wave', every: 4, crosses: 1.6, seconds: 0.9, carries: 0.16 } as const;

  it('comes from one side and then from the other', () => {
    const [moment] = setupOf([wave]).moments ?? [];
    if (moment?.kind !== 'wave') throw new Error('no wave');
    expect(waveOn(moment, 100)).toBeUndefined();
    expect(waveOn(moment, 240)).toMatchObject({ at: 0, way: 1 });
    expect(waveOn(moment, 480)).toMatchObject({ at: 1, way: -1 });
    expect(waveOn(moment, 240 + 97)).toBeUndefined();
  });

  it('brings a held fish nearer, and carries one that is loose towards the bar', () => {
    expect(gained([wave], 400, {})).toBeGreaterThan(0);
    const setup = setupOf([wave]);
    let most = 0;
    play(setup, 420, {
      on: false,
      each: (state) => {
        const shift = state.moments?.shift ?? 0;
        if (shift !== 0) expect(Math.sign(placeOf(state, 0.5) - 0.5)).toBe(Math.sign(shift));
        most = Math.max(most, Math.abs(shift));
      },
    });
    expect(most).toBeGreaterThan(0.05);
    expect(most).toBeLessThanOrEqual(0.16 + 1e-9);
  });
});

describe('a charge', () => {
  const charge = { kind: 'charge', holds: 3, seconds: 1.8, burns: 3 } as const;

  it('waits for the press, and an early one costs nothing', () => {
    expect(gained([charge], 400, {})).toBeCloseTo(0, 9);
    expect(gained([charge], 400, { press: [60] })).toBeCloseTo(0, 9);
    expect(gained([charge], 400, { press: [60, 300] })).toBeGreaterThan(0.05);
  });

  it('has the fish go at half its speed while it smoulders', () => {
    const setup = setupOf([charge]);
    let slept = 0;
    play(setup, 300 + 180, {
      press: [300],
      each: ({ asleep, step }) => {
        if (step > 301 && asleep > 0) slept++;
      },
    });
    expect(slept).toBeGreaterThan(80);
    expect(slept).toBeLessThan(100);
  });
});

describe('things that fall', () => {
  const falls = {
    kind: 'falls',
    every: 3,
    drops: 0.9,
    stays: 2,
    seconds: 0.8,
    near: 0.1,
    far: 0.24,
  } as const;

  it('are worth something once each, when they have landed and the bar lies over one', () => {
    const setup = setupOf([falls]);
    const [moment] = setup.moments ?? [];
    if (moment?.kind !== 'falls') throw new Error('no falls');
    const state = startReel(setup);
    let caught = 0;
    while (state.step < 900) {
      const kept = state.moments?.each[0];
      if (!kept) throw new Error('nothing kept');
      const thing = fallOn(moment, kept, state.step);
      if (thing && thing.high === 0) state.bar = thing.at;
      const before = kept.done;
      stepReel(state, setup, 0.5, state.step % 4 < 2);
      state.progress = 0.4;
      if (kept.done !== before) caught++;
      if (thing) expect(Math.abs(thing.at - 0.5)).toBeLessThanOrEqual(0.24 + 1e-9);
    }
    expect(caught).toBe(4);
  });
});

describe('lamps', () => {
  const lamps = { kind: 'lamps', count: 9, each: 0.6, seconds: 3, stops: 1.2 } as const;

  it('light one after another, stay lit through a slip, and burst when all are', () => {
    const setup = setupOf([lamps]);
    const [moment] = setup.moments ?? [];
    if (moment?.kind !== 'lamps') throw new Error('no lamps');
    let slipped = 0;
    let bursts = 0;
    play(setup, 500, {
      on: (step) => step < 150 || step > 200,
      each: ({ step, moments }) => {
        const kept = moments?.each[0];
        if (!kept) return;
        if (step === 200) slipped = lampsLit(moment, kept);
        if (kept.at === step - 1) bursts++;
      },
    });
    expect(slipped).toBeGreaterThanOrEqual(3);
    expect(bursts).toBe(1);
  });
});

describe('a lid and a hand', () => {
  const slam = { kind: 'slam', holds: 5, rests: 3, seconds: 2.6, stops: 2 } as const;
  const hand = { kind: 'hand', holds: 3, seconds: 1.2, stops: 0.8 } as const;

  it('begin anew after a slip, the lid, and go on where they were, the hand', () => {
    const once = (step: number): boolean => step !== 200;
    const ready = (moment: RodMoment): number => {
      const setup = setupOf([moment]);
      const state = play(setup, 215, { on: once });
      const [step] = setup.moments ?? [];
      const kept = state.moments?.each[0];
      if (!kept || (step?.kind !== 'slam' && step?.kind !== 'hand')) throw new Error('not that');
      return kept.done + readyOf(step, kept);
    };
    expect(ready(slam)).toBeLessThan(0.1);
    expect(ready(hand)).toBeGreaterThan(1);
  });

  it('stop the fish, and the lid rests before it rises', () => {
    const setup = setupOf([slam]);
    const at: number[] = [];
    let stood = 0;
    play(setup, 900, {
      each: ({ step, moments, asleep }) => {
        if (moments?.each[0]?.at === step - 1) at.push(step - 1);
        if (at.length === 1 && asleep > 0) stood++;
      },
    });
    expect(at).toHaveLength(2);
    expect((at[1] ?? 0) - (at[0] ?? 0)).toBeGreaterThanOrEqual(8 * 60 - 1);
    expect(stood).toBeGreaterThanOrEqual(118);
  });
});

describe('a hand that fishes for itself', () => {
  const gives = rodOf('old-hand-rod').gives ?? {};

  it('holds a few fish, gives one with each catch, and keeps them when one gets away', () => {
    let kept = nothingKept();
    for (let i = 0; i < 6; i++) {
      kept = keptAfterCatch(kept, gives, { clean: false, caught: true }).kept;
    }
    expect(kept.meals).toBe(gives.hand?.most);
    const { kept: after, due } = keptAfterCatch(kept, gives, { clean: false });
    expect(due).toBe(true);
    expect(handed(after).meals).toBe(2);
    expect(keptAfterLoss({ ...after, turns: 2 }, gives, 0, 'x')).toMatchObject({
      meals: 3,
      turns: 0,
    });
    // The one that it has just caught is for the next catch.
    expect(keptAfterCatch(nothingKept(), gives, { clean: true, caught: true }).due).toBe(false);
  });

  it('calls its ship up after three clean ones in a row, for one cast', () => {
    let kept = nothingKept();
    const lands = (clean: boolean, ship = false): void => {
      kept = keptAfterCatch(kept, gives, { clean, ship }).kept;
    };
    lands(true);
    lands(true);
    lands(false);
    lands(true);
    lands(true);
    expect(shipComes(gives, kept)).toBe(false);
    lands(true);
    expect(shipComes(gives, kept)).toBe(true);
    // One that was landed where no ship comes, as a great fish, leaves it waiting.
    lands(true);
    expect(shipComes(gives, kept)).toBe(true);
    expect(readKept(writeKept(new Map([['old-hand-rod', kept]]))).get('old-hand-rod')).toEqual(
      kept,
    );
    lands(true, true);
    expect(shipComes(gives, kept)).toBe(false);
  });
});

it('reads what a page may ask of doors and say of moments, and nothing else', () => {
  expect(readRodRequest({ type: 'offer', door: 'hold-locker', x: 1 })).toEqual({
    type: 'offer',
    door: 'hold-locker',
  });
  expect(readRodRequest({ type: 'did', moment: 'lamps', n: 9 })).toEqual({
    type: 'did',
    moment: 'lamps',
    n: 9,
  });
  for (const bad of [
    { type: 'did', moment: 'ship', n: 1 },
    { type: 'did', moment: 'lamps', n: 99 },
    { type: 'did', moment: 'lamps', n: 0.5 },
    { type: 'offer', door: 'x'.repeat(60) },
  ]) {
    expect(readRodRequest(bad)).toBeUndefined();
  }
});
