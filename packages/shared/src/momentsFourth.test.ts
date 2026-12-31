import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { gearOf, type Moment, type Worn } from './gear.ts';
import { isEarned } from './loadout.ts';
import { NO_HELP, reelSetup, startReel, stepReel } from './reel.ts';
import { keptAfterCatch, nothingKept } from './rodKept.ts';

const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};

describe('taps in time', () => {
  const [taps] = rodOf('elbow-grease-rod').gives?.moments ?? [];
  if (taps?.kind !== 'taps') throw new Error('no taps');
  const setup = reelSetup(1, rodOf('quayside-rod').stats, CONTENT.reel, {
    ...NO_HELP,
    moments: [taps],
  });
  /** How many count in ten seconds with one press or release each so many steps. */
  const counted = (every: number, off = 0): number => {
    const state = startReel(setup);
    while (state.step < 600) {
      state.progress = 0.4;
      stepReel(state, setup, state.bar + off, Math.floor(state.step / every) % 2 === 0);
    }
    return state.moments?.each[0]?.done ?? 0;
  };

  it('has a ceiling that no finger and no machine gets over', () => {
    const most = Math.ceil(10 / taps.apart) + 1;
    for (const every of [1, 2, 3, 5, 8, 12]) expect(counted(every)).toBeLessThanOrEqual(most);
  });

  it('gives an even hand as much as a frantic one', () => {
    expect(counted(24)).toBeGreaterThanOrEqual(counted(1) - 1);
  });

  it('gives nothing to whoever only holds, or taps beside the fish', () => {
    expect(counted(10_000)).toBeLessThanOrEqual(1);
    expect(counted(24, 0.6)).toBe(0);
  });
});

describe('one half of a pair', () => {
  const rod = rodOf('curtains-drawn-rod');
  const now = { area: 'lanternquay', time: 'day', sky: { id: 'clear', effects: {} }, streak: 0 };
  const gear = (more: Partial<Worn> = {}) =>
    gearOf({ rod, enchants: [], charms: [], ...more }, now as unknown as Moment).stats;

  it('is a whole rod alone, a little more in company and much more beside its other half', () => {
    const [alone, near, whole] = [gear(), gear({ beside: 'near' }), gear({ beside: 'whole' })];
    expect(alone).toEqual(rod.stats);
    expect(near.lure).toBeGreaterThan(alone.lure);
    expect(whole.lure).toBeGreaterThan(near.lure);
    expect(whole.luck).toBeGreaterThan(near.luck);
  });

  it('has its other half, the day', () => {
    const halves = RODS.flatMap(({ gives }) => gives?.half ?? []);
    expect(halves.map(({ of }) => of).sort()).toEqual(['day', 'night']);
  });
});

describe('a rod that copies', () => {
  const { gives = {} } = rodOf('likewise-rod');
  const every = gives.copies?.every ?? 0;

  it('counts any catch, waits when it is full, and forgets nothing for a slip', () => {
    let kept = nothingKept();
    for (let i = 1; i <= every + 3; i++) {
      kept = keptAfterCatch(kept, gives, { clean: i % 2 === 0, time: 'day' }).kept;
      expect(kept.turns).toBe(Math.min(every, i));
    }
  });
});

describe('a rod that a fish brings', () => {
  const { earn } = rodOf('last-straw-rod');
  const book = (catches: number) => [{ fishId: 'grogbelly', catches }] as never;

  it('comes with the third of them, and not before the level for it', () => {
    if (!earn) throw new Error('nothing to earn');
    const at = (level: number, catches: number) =>
      isEarned(earn, CONTENT, book(catches), { level } as never);
    expect(at(30, 3)).toBe(true);
    expect(at(30, 2)).toBe(false);
    expect(at(29, 9)).toBe(false);
  });
});
