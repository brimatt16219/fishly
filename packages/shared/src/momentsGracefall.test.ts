import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { gearOf } from './gear.ts';
import { lungesOf } from './moments.ts';
import {
  barWidth,
  NO_HELP,
  type ReelSetup,
  type ReelState,
  reelSetup,
  startReel,
  stepReel as step,
} from './reel.ts';
import { playWithoutSteering } from './reelBot.ts';
import { weatherKind } from './weather.ts';

const stepReel = (...all: Parameters<typeof step>): void => {
  const before = all[0].step;
  step(...all);
  if (all[0].step === before) throw new Error(`over at step ${before}`);
};
const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};
const PLAIN = rodOf('quayside-rod').stats;
const setupOf = (id: string) =>
  reelSetup(1, PLAIN, CONTENT.reel, { ...NO_HELP, moments: rodOf(id).gives?.moments ?? [] });
const own = (state: ReelState) => {
  const kept = state.moments?.each[0];
  if (!kept) throw new Error('nothing kept');
  return kept;
};
/** Plays so many steps with a hand on the reel, the bar where `bar` says and the fish `off` from it. */
function plays(
  setup: ReelSetup,
  steps: number,
  bar: (state: ReelState) => number,
  off: (state: ReelState) => number = () => 0,
  each?: (state: ReelState, gained: number) => void,
  hand = true,
): ReelState {
  const state = startReel(setup);
  while (state.step < steps) {
    state.progress = 0.4;
    state.bar = bar(state);
    stepReel(state, setup, state.bar + off(state), hand && state.step % 2 === 0, false);
    each?.(state, state.progress - 0.4);
  }
  return state;
}
const middle = () => 0.5;

describe('the point of A Fine Point', () => {
  const setup = setupOf('fine-point-rod');
  const [blade] = setup.moments ?? [];
  if (blade?.kind !== 'stabs') throw new Error('no blade');
  const bout = blade.holds + blade.count * blade.apart;

  it('lunges three times after so long on the fish, and pins it with the last', () => {
    const hits: number[] = [];
    let stood = 0;
    const state = plays(setup, bout + 20, middle, undefined, (now, gained) => {
      if (gained > blade.brings) hits.push(now.step);
      stood = Math.max(stood, now.asleep);
    });
    expect(hits).toHaveLength(blade.count);
    expect((hits[1] ?? 0) - (hits[0] ?? 0)).toBe(blade.apart);
    expect(own(state).done).toBe(1);
    expect(stood).toBeGreaterThan(blade.stops - 25);
  });

  it('finds nothing where the bar is not, and a slip before it costs no more than the time', () => {
    // On the fish until the first lunge has been made, and off it for the other two.
    const hits: number[] = [];
    const isIn = (state: ReelState) => state.step < blade.holds + blade.apart + 2;
    const state = plays(
      setup,
      bout + 5,
      middle,
      (now) => (isIn(now) ? 0 : 0.45),
      (now, gained) => gained > blade.brings && hits.push(now.step),
    );
    expect(hits).toHaveLength(1);
    expect(own(state).count).toBe(0);
    expect(state.asleep).toBe(0);
    // Off and on again: what was held is still there.
    const half = plays(setup, blade.holds, middle, (now) => (now.step % 20 < 10 ? 0 : 0.45));
    expect(own(half).held).toBeGreaterThan(blade.holds / 3);
    expect(lungesOf(blade, own(half))).toBeUndefined();
  });

  it('does nothing for whoever has no hand on the reel', () => {
    const state = plays(setup, bout * 2, middle, undefined, undefined, false);
    expect(own(state).done).toBe(0);
  });
});

describe('the dark fish of The Pretender', () => {
  const setup = setupOf('pretender-rod');
  const [decoy] = setup.moments ?? [];
  if (decoy?.kind !== 'decoy') throw new Error('no dark fish');
  const half = setup.barWidth / 2;

  it('costs whoever has the bar on it for too long, and goes off to the other side', () => {
    let fooled = 0;
    plays(
      setup,
      600,
      (state) => own(state).spot,
      () => 0,
      (_, gained) => {
        if (gained < -decoy.costs * 0.5) fooled++;
      },
    );
    expect(fooled).toBeGreaterThan(1);
  });

  it('brings what it does for the light one alone, clear of the dark one', () => {
    let won = 0;
    // Nobody can be clear of it all of the time: it goes through under the light one.
    const state = plays(setup, 1500, middle, undefined, (now, gained) => {
      if (gained <= decoy.brings) return;
      won++;
      expect(Math.abs(own(now).spot - now.bar)).toBeGreaterThan(half - 0.02);
    });
    expect(won).toBeGreaterThan(2);
    expect(own(state).done).toBe(won);
  });

  it('swims the same dance on every cast, so that it tells nothing', () => {
    const [a, b] = [0, 1].map(() => {
      const spots: number[] = [];
      plays(setup, 400, middle, undefined, (now) => spots.push(own(now).spot));
      return spots;
    });
    expect(a).toEqual(b);
  });
});

describe('the stone of The Cornerstone', () => {
  const rod = rodOf('cornerstone-rod');
  const brick = rod.gives?.brick;
  if (!brick) throw new Error('no brick');
  const plain = reelSetup(1, rod.stats, CONTENT.reel, NO_HELP);
  const setup = reelSetup(1, rod.stats, CONTENT.reel, { ...NO_HELP, brick });

  it('makes the bar enormous, up to the widest there is, and slow', () => {
    expect(setup.barWidth).toBeCloseTo(
      Math.min(CONTENT.reel.bar.widest, barWidth(rod.stats.control, CONTENT.reel) * brick.wide),
    );
    expect(setup.barWidth).toBeGreaterThan(plain.barWidth * 1.25);
    for (const key of ['push', 'drift', 'topSpeed'] as const) {
      expect(setup[key]).toBeCloseTo(plain[key] * brick.slow);
    }
  });

  it('takes longer from one end to the other', () => {
    const across = (one: ReelSetup) => {
      const state = startReel(one);
      state.bar = one.barWidth / 2;
      while (state.bar < 0.7) {
        state.progress = 0.4;
        stepReel(state, one, state.bar, true, false);
      }
      return state.step;
    };
    expect(across(setup)).toBeGreaterThan(across(plain) * 1.1);
  });

  it('is not so wide that it lands fish by itself', () => {
    const at = { area: 'far-isles', time: 'day', streak: 0 } as const;
    const sky = weatherKind(CONTENT.weather, 'clear');
    const gear = gearOf(
      { rod: rodOf('cornerstone-rod'), enchants: [], charms: [] },
      { ...at, sky },
    );
    const rare = CONTENT.fish.filter(({ rarity }) => rarity === 'rare' || rarity === 'epic');
    let [landed, fights] = [0, 0];
    for (const [seed, { id }] of rare.filter((_, i) => i % 6 === 0).entries()) {
      for (const holding of [false, true]) {
        const { setup, path } = startFight(CONTENT, id, gear.stats, seed, gear);
        if (playWithoutSteering(setup, path, holding).outcome === 'landed') landed++;
        fights++;
      }
    }
    expect(landed / fights).toBeLessThan(0.11);
  });
});
