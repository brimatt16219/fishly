import { MOMENT_LOOKS, OLD_MOMENTS, RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { gearOf } from './gear.ts';
import { closedBy, maskOn, ribbonOn, stainOf, takesPress } from './moments.ts';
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
function momentOf<K extends string>(setup: ReelSetup, kind: K) {
  const [moment] = setup.moments ?? [];
  if (moment?.kind !== kind) throw new Error(`no ${kind}`);
  return moment as Extract<typeof moment, { kind: K }>;
}
interface Play {
  /** How full the catch is held, and how far the fish is off the bar. */
  progress?: (step: number) => number;
  off?: (step: number) => number;
  /** Nobody is at the reel. */
  isIdle?: boolean;
  each?: (state: ReelState, gained: number) => void;
}
function plays(setup: ReelSetup, steps: number, play: Play = {}): ReelState {
  const { progress = () => 0.4, off = () => 0, isIdle = false, each } = play;
  const state = startReel(setup);
  while (state.step < steps) {
    const { step } = state;
    state.progress = progress(step);
    state.bar = 0.5;
    stepReel(state, setup, 0.5 + off(step), !isIdle && step % 2 === 0, false);
    each?.(state, state.progress - progress(step));
  }
  return state;
}
/** What the catch gains in all, once nobody is taken to be at the reel still from the cast. */
const sum = (setup: ReelSetup, steps: number, play: Play = {}): number => {
  let all = 0;
  plays(setup, steps, {
    ...play,
    each: ({ step }, gained) => {
      if (step > setup.helped.steps + 2) all += gained;
    },
  });
  return all;
};
const without = (setup: ReelSetup): ReelSetup => ({ ...setup, moments: [] });
const IDS = Object.keys(OLD_MOMENTS);

describe('the moments of the older rods', () => {
  it('are 24, each with a look of its own, and the first three rods stay plain', () => {
    expect(IDS).toHaveLength(24);
    const looks = Object.values(OLD_MOMENTS).flatMap((moments) =>
      moments.map((one) => ('look' in one ? one.look : undefined)),
    );
    expect([...looks].sort()).toEqual([...MOMENT_LOOKS].sort());
    for (const id of IDS) expect(rodOf(id).gives?.moments, id).toEqual(OLD_MOMENTS[id]);
    for (const { gives } of RODS.slice(0, 3)) expect(gives?.moments).toBeUndefined();
  });

  it.each(IDS)('%s works by itself: no second button', (id) => {
    expect(takesPress(setupOf(id).moments)).toBe(false);
  });

  it.each(IDS)('%s brings a fish that is held nearer, and somebody who sleeps nothing', (id) => {
    const setup = setupOf(id);
    const steps = 900;
    // Strayfire's lights come of catches before this one.
    const moments = (setup.moments ?? []).map((one) =>
      one.kind === 'wisps' ? { ...one, left: 5 } : one,
    );
    // A fish that goes to and fro on the bar, for what waits for it to turn.
    const off = (step: number) => (Math.abs((step % 80) - 40) / 40 - 0.5) * 0.04;
    const progress = (step: number) => 0.2 + (step / steps) * 0.7;
    const lively = { ...setup, moments };
    const more =
      sum(lively, steps, { off, progress }) - sum(without(setup), steps, { off, progress });
    // Slowfrost's ice brings nothing itself: it stops the fish.
    if (id === 'slowfrost-rod') expect(more).toBeGreaterThanOrEqual(-1e-9);
    else expect(more).toBeGreaterThan(0);
    const idle = { off, progress, isIdle: true };
    expect(sum(lively, steps, idle)).toBeLessThanOrEqual(sum(without(setup), steps, idle) + 1e-9);
  });
});

describe('what each of their rules does', () => {
  it('closes in on the fish, and keeps it from the ends', () => {
    const setup = setupOf('buttress-rod');
    const walls = momentOf(setup, 'closes');
    const state = plays(setup, walls.holds + 30);
    expect(own(state).done).toBe(1);
    expect(closedBy(walls, own(state))).toBeCloseTo(walls.to, 5);
    state.progress = 0.4;
    stepReel(state, setup, 0.02, true, false);
    expect(0.02 + (state.moments?.shift ?? 0)).toBeCloseTo(walls.to, 2);
  });

  it('bears a catch on its stair for a while, and not for ever', () => {
    const setup = setupOf('stairwright-rod');
    const stairs = momentOf(setup, 'stairs');
    const state = startReel(setup);
    // Held until it is well over the second stair, and then lost off the bar.
    while (state.progress < 0.5 && state.step < 5000)
      stepReel(state, setup, state.bar, state.step % 2 === 0, false);
    expect(own(state).count).toBe(2);
    const at: number[] = [];
    while (state.outcome === 'fighting' && at.length < 3000) {
      stepReel(state, setup, state.bar > 0.5 ? 0 : 1, state.step % 2 === 0, false);
      at.push(state.progress);
    }
    const borne = at.filter((progress) => Math.abs(progress - 2 / stairs.count) < 0.002).length;
    expect(borne).toBeGreaterThan(stairs.bears * 0.8);
    expect(state.outcome).not.toBe('landed');
    expect(at.at(-1)).toBeLessThan(0.05);
  });

  it('grants the wish of a ribbon that is met, by turns, and none of one that is missed', () => {
    const setup = setupOf('wishribbon-rod');
    const ribbons = momentOf(setup, 'ribbons');
    const steps = ribbons.every * 4 - 1;
    expect(own(plays(setup, steps)).done).toBe(3);
    expect(own(plays(setup, steps, { off: () => 0.45 })).done).toBe(0);
    expect(ribbonOn(ribbons, { done: 0 }, ribbons.every + 2)).toBeDefined();
    expect(ribbonOn(ribbons, { done: 1 }, ribbons.every + 2)).toBeUndefined();
  });

  it('pours at the start only', () => {
    const setup = setupOf('spillway-rod');
    const pours = momentOf(setup, 'pours');
    const gains: number[] = [];
    plays(setup, pours.lasts + 60, { each: (_, gained) => gains.push(gained) });
    expect(gains[10]).toBeGreaterThan((gains.at(-5) ?? 0) * 1.2);
  });

  it('stains darker the longer, and fades off the bar', () => {
    const setup = setupOf('bogoak-rod');
    const stain = momentOf(setup, 'stains');
    const dark = plays(setup, stain.grows + 20);
    expect(stainOf(stain, own(dark))).toBe(1);
    const pale = plays(setup, stain.grows + 200, {
      off: (step) => (step > stain.grows ? 0.45 : 0),
    });
    expect(stainOf(stain, own(pale))).toBeLessThan(0.8);
  });

  it('has a light for each clean catch before, and they flee at a slip', () => {
    const rod = rodOf('strayfire-rod');
    const lights = (streak: number) => {
      const gear = gearOf(
        { rod, enchants: [], charms: [] },
        {
          area: 'emberjaw-caldera',
          time: 'day',
          streak,
          sky: weatherKind(CONTENT.weather, 'clear'),
        },
      );
      const [fish] = CONTENT.fish;
      if (!fish) throw new Error('no fish');
      const { setup } = startFight(CONTENT, fish.id, gear.stats, 1, gear);
      return { setup, count: own(plays(setup, 60)).count };
    };
    expect(lights(0).count).toBe(0);
    expect(lights(3).count).toBe(3);
    expect(lights(40).count).toBe(5);
    const slipped = plays(lights(3).setup, 400, { off: (step) => (step > 60 ? 0.45 : 0) });
    expect(own(slipped).count).toBe(0);
  });

  it('pushes the bar to the fish', () => {
    const setup = setupOf('ferrypole-rod');
    const poles = momentOf(setup, 'poles');
    const ends = (one: ReelSetup) => {
      const state = startReel(one);
      while (state.step < poles.every + poles.takes) {
        state.progress = 0.4;
        stepReel(state, one, 0.9, state.step % 2 === 0, false);
      }
      return state.bar;
    };
    expect(Math.abs(0.9 - ends(setup))).toBeLessThan(Math.abs(0.9 - ends(without(setup))) - 0.05);
  });

  it('pricks a fish that turns, and none that swims straight on', () => {
    const setup = setupOf('toothpick-rod');
    const turns = (step: number) => (Math.abs((step % 80) - 40) / 40 - 0.5) * 0.04;
    expect(own(plays(setup, 600, { off: turns })).done).toBeGreaterThan(2);
    expect(own(plays(setup, 600, { off: (step) => step * 0.00001 })).done).toBe(0);
  });

  it('lights its lamp near the end', () => {
    const setup = setupOf('tenth-lamp-rod');
    const { from } = momentOf(setup, 'foresees');
    expect(own(plays(setup, 100, { progress: () => from - 0.05 })).count).toBe(0);
    expect(own(plays(setup, 100, { progress: () => from + 0.05 })).count).toBe(1);
  });

  it('puts on its masks by turns, and the golden one pays as it goes', () => {
    const setup = setupOf('ithmere-rod');
    const masks = momentOf(setup, 'masks');
    const worn = [0.5, 1.5, 2.5, 3.5].map((n) => maskOn(masks, { held: masks.each * n }).face);
    expect(worn).toEqual([0, 1, 2, 0]);
    expect(own(plays(setup, masks.each * 3 - 30)).done).toBe(0);
    expect(own(plays(setup, masks.each * 3 + 30)).done).toBe(1);
  });
});

describe('none of them lands a fish for whoever does nothing', () => {
  const HARD = CONTENT.fish.filter(({ rarity }) => rarity === 'rare' || rarity === 'epic');
  it.each(IDS)('%s', (id) => {
    const gear = gearOf(
      { rod: rodOf(id), enchants: [], charms: [] },
      { area: 'late-isles', time: 'day', streak: 9, sky: weatherKind(CONTENT.weather, 'clear') },
    );
    let [landed, fights] = [0, 0];
    for (const [seed, { id: fish }] of HARD.filter((_, i) => i % 12 === 0).entries()) {
      for (const holding of [false, true]) {
        const { setup, path } = startFight(CONTENT, fish, gear.stats, seed, gear);
        if (playWithoutSteering(setup, path, holding).outcome === 'landed') landed++;
        fights++;
      }
    }
    expect(fights).toBeGreaterThan(20);
    expect(landed / fights).toBeLessThan(0.11);
  });
});
