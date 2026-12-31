import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { gearOf } from './gear.ts';
import { darkLeft, signsOn } from './moments.ts';
import { NO_HELP, type ReelSetup, type ReelState, reelSetup, startReel, stepReel } from './reel.ts';
import { playWithoutSteering } from './reelBot.ts';
import { weatherKind } from './weather.ts';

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

describe('the moon of Dark at Noon', () => {
  const setup = setupOf('dark-at-noon-rod');
  const [moon] = setup.moments ?? [];
  if (moon?.kind !== 'eclipse') throw new Error('no moon');
  const round = moon.holds + moon.lasts;

  it('is before the sun after so long on the fish, and brings more for as long as it is dark', () => {
    let [light, dark] = [0, 0];
    const state = plays(
      setup,
      round * 2 + 10,
      () => 0.5,
      undefined,
      (now, gained) => {
        if (darkLeft(moon, own(now), now.step - 1) > 0) dark = Math.max(dark, gained);
        else light = Math.max(light, gained);
      },
    );
    expect(own(state).done).toBe(2);
    expect(dark - light).toBeCloseTo(moon.brings, 6);
  });

  it('goes back while the fish is off the bar, and never comes for whoever has no hand on the reel', () => {
    const away = plays(
      setup,
      round,
      () => 0.5,
      (now) => (now.step < moon.holds - 5 ? 0 : 0.45),
    );
    expect(own(away).done).toBe(0);
    expect(own(away).held).toBeLessThan(moon.holds);
    expect(own(plays(setup, round * 2, () => 0.5, undefined, undefined, false)).done).toBe(0);
  });
});

describe('the three lamps of In That Order', () => {
  const setup = setupOf('in-that-order-rod');
  const [signs] = setup.moments ?? [];
  if (signs?.kind !== 'signs') throw new Error('no lamps');
  const lampAt = (state: ReelState, which: (lit: number) => number) => {
    const lie = signsOn(signs, own(state), state.step);
    return lie ? (lie.at[which(lie.lit)] ?? 0.5) : 0.5;
  };

  it('all burn when they are touched in their order, whichever way they lie', () => {
    let won = 0;
    const state = plays(
      setup,
      3000,
      (now) => lampAt(now, (lit) => lit),
      undefined,
      (_, gained) => {
        if (gained > signs.brings * 0.9) won++;
      },
    );
    expect(own(state).done).toBeGreaterThan(4);
    expect(won).toBe(own(state).done);
  });

  it('go out again when one is touched before its turn, and cost nothing', () => {
    const state = plays(
      setup,
      1500,
      (now) => lampAt(now, () => 2),
      undefined,
      (_, gained) => {
        expect(gained).toBeGreaterThanOrEqual(0);
      },
    );
    expect(own(state).done).toBe(0);
  });

  it('lie within the track', () => {
    for (const edge of [0.05, 0.95]) {
      plays(
        setup,
        1500,
        () => edge,
        undefined,
        (now) => {
          const lie = signsOn(signs, own(now), now.step);
          for (const at of lie?.at ?? []) {
            expect(at).toBeGreaterThan(0);
            expect(at).toBeLessThan(1);
          }
        },
      );
    }
  });
});

describe('the four rods of Longwhile', () => {
  const RARE = CONTENT.fish.filter(({ rarity }) => rarity === 'rare' || rarity === 'epic');
  const landedBy = (
    id: string,
    season: 'spring' | 'summer' | 'autumn' | 'winter',
    sky = 'clear',
  ) => {
    const at = { area: 'far-isles', time: 'day', streak: 0, season } as const;
    const gear = gearOf(
      { rod: rodOf(id), enchants: [], charms: [] },
      { ...at, sky: weatherKind(CONTENT.weather, sky as 'clear') },
    );
    let [landed, fights] = [0, 0];
    for (const [seed, { id: fish }] of RARE.filter((_, i) => i % 6 === 0).entries()) {
      for (const holding of [false, true]) {
        const { setup, path } = startFight(CONTENT, fish, gear.stats, seed, gear);
        if (playWithoutSteering(setup, path, holding).outcome === 'landed') landed++;
        fights++;
      }
    }
    return landed / fights;
  };

  it.each([
    ['all-year-round-rod', 'spring'],
    ['all-year-round-rod', 'summer'],
    ['all-year-round-rod', 'autumn'],
    ['all-year-round-rod', 'winter'],
    ['left-with-a-neighbour-rod', 'summer'],
    ['in-that-order-rod', 'summer'],
    ['dark-at-noon-rod', 'summer'],
  ] as const)('%s lands nothing by itself in %s', (id, season) => {
    expect(landedBy(id, season)).toBeLessThan(0.11);
  });

  it('nor does Dark at Noon in its eclipse', () => {
    expect(landedBy('dark-at-noon-rod', 'summer', 'eclipse')).toBeLessThan(0.11);
  });

  it('is another rod in each season', () => {
    const seasons = ['spring', 'summer', 'autumn', 'winter'] as const;
    const all = seasons.map((season) =>
      JSON.stringify(
        gearOf(
          { rod: rodOf('all-year-round-rod'), enchants: [], charms: [] },
          {
            area: 'far-isles',
            time: 'day',
            streak: 0,
            season,
            sky: weatherKind(CONTENT.weather, 'clear'),
          },
        ).reel.moments,
      ),
    );
    expect(new Set(all).size).toBe(4);
  });
});
