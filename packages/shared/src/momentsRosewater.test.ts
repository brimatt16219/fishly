import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { rollHaul } from './flotsam.ts';
import { NO_HELP, reelSetup, startReel, stepReel } from './reel.ts';
import { playReel } from './reelBot.ts';
import { keptAfterCatch, nothingKept } from './rodKept.ts';

const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};
const setupOf = (id: string) =>
  reelSetup(1, rodOf('quayside-rod').stats, CONTENT.reel, {
    ...NO_HELP,
    moments: rodOf(id).gives?.moments ?? [],
  });

describe('the whirlpool of the Slow Waltz', () => {
  const setup = setupOf('slow-waltz-rod');
  const [whirl] = setup.moments ?? [];
  if (whirl?.kind !== 'whirl') throw new Error('no whirlpool');

  /** Holds a fish till the water turns, and then lets its path run off to `away`. */
  const turns = (away: number) => {
    const state = startReel(setup);
    const places: number[] = [];
    let opened = 0;
    while (!opened && state.step < 4000) {
      state.progress = 0.4;
      stepReel(state, setup, state.bar, state.step % 2 === 0);
      if (state.moments?.each[0]?.near === state.step - 1) opened = state.step;
    }
    const eye = state.moments?.each[0]?.spot ?? 0;
    for (let i = 0; i < whirl.turns * 0.8; i++) {
      state.progress = 0.4;
      stepReel(state, setup, eye + away, state.step % 2 === 0);
      places.push(eye + away + (state.moments?.shift ?? 0));
    }
    return { opened, eye, places, state };
  };

  it('opens after so long on the fish, where the bar is', () => {
    const { opened } = turns(0);
    expect(opened).toBeGreaterThanOrEqual(whirl.holds);
    expect(opened).toBeLessThan(whirl.holds + 5);
  });

  it('draws a fish to its eye that would be elsewhere, and no farther than it can', () => {
    const near = turns(-0.25);
    expect(near.places.at(-1)).toBeCloseTo(near.eye, 2);
    const far = turns(-whirl.pulls - 0.2);
    expect(far.places.at(-1)).toBeCloseTo(far.eye - 0.2, 2);
    // And it does not leap there.
    let last = near.eye - 0.25;
    for (const place of near.places) {
      expect(Math.abs(place - last)).toBeLessThan(0.02);
      last = place;
    }
  });

  it('lets the fish back to its own path when it has shut', () => {
    const { state, eye } = turns(-0.3);
    for (let i = 0; i < whirl.turns; i++) {
      state.progress = 0.4;
      stepReel(state, setup, eye - 0.3, false);
    }
    expect(Math.abs(state.moments?.shift ?? 1)).toBeLessThan(0.001);
  });
});

describe('the small fish of the Evening Gun', () => {
  const setup = setupOf('evening-gun-rod');
  const [shots] = setup.moments ?? [];
  if (shots?.kind !== 'shots') throw new Error('no shots');
  const fires = (most: number, press: (step: number) => boolean) => {
    const own = { ...setup, moments: [{ ...shots, most }] };
    const state = startReel(own);
    while (state.step < 3000) {
      state.progress = 0.4;
      stepReel(state, own, state.bar, state.step % 2 === 0, press(state.step));
    }
    return state.moments?.each[0]?.done ?? 0;
  };

  it('fires no more than lie ready, however often one presses', () => {
    expect(fires(3, () => true)).toBe(3);
    expect(fires(1, () => true)).toBe(1);
  });

  it('fires none by itself', () => {
    expect(fires(3, () => false)).toBe(0);
  });

  it('tells the room how many went, and says nothing of it for any other rod', () => {
    const path = { next: () => 0.5 } as never;
    const result = playReel(setup, path, 12);
    expect(result.fired).toBeGreaterThan(0);
    expect(result.fired).toBeLessThanOrEqual(shots.most);
    const plain = { ...setup, moments: undefined };
    expect(playReel(plain, path, 12).fired).toBeUndefined();
  });
});

describe('rods that count for a gift and a find', () => {
  it('count any catch, and wait when they are full', () => {
    for (const id of ['one-for-each-rod', 'finders-keepers-rod']) {
      const { gives = {} } = rodOf(id);
      const every = (gives.gifts ?? gives.finds)?.every ?? 0;
      let kept = nothingKept();
      for (let i = 1; i <= every + 3; i++) {
        kept = keptAfterCatch(kept, gives, { clean: i % 2 === 0, time: 'day' }).kept;
        expect(kept.turns, id).toBe(Math.min(every, i));
      }
    }
  });

  it('draws chests and bottles as seldom as it says, and no second map', () => {
    const { finds } = rodOf('finders-keepers-rod').gives ?? {};
    if (!finds) throw new Error('no finds');
    const count = (hasMap: boolean) => {
      const all = { crate: 0, bottle: 0, chest: 0 };
      for (let seed = 1; seed <= 4000; seed++) all[rollHaul(finds, hasMap, seed * 7919)]++;
      return all;
    };
    const without = count(false);
    expect(without.chest / 4000).toBeCloseTo(finds.chest, 1);
    expect(without.bottle / 4000).toBeCloseTo(finds.bottle, 1);
    expect(count(true).bottle).toBe(0);
  });
});
