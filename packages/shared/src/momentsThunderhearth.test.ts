import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { gearOf } from './gear.ts';
import { bombOn, bombReady, kickOn, middleOf } from './moments.ts';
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
const gearIn = (id: string, sky: 'clear' | 'storm') =>
  gearOf(
    { rod: rodOf(id), enchants: [], charms: [] },
    { area: 'ember-isles', time: 'day', streak: 0, sky: weatherKind(CONTENT.weather, sky) },
  );
const own = (state: ReelState) => {
  const kept = state.moments?.each[0];
  if (!kept) throw new Error('nothing kept');
  return kept;
};
interface Play {
  /** How far the fish is from the middle of the bar. */
  off?: (state: ReelState) => number;
  press?: (state: ReelState) => boolean;
  hand?: boolean;
  each?: (state: ReelState, gained: number) => void;
}
/** Plays so many steps with a hand on the reel and the bar in the middle of the track. */
function plays(setup: ReelSetup, steps: number, play: Play = {}): ReelState {
  const { off = () => 0, press = () => false, hand = true, each } = play;
  const state = startReel(setup);
  while (state.step < steps) {
    state.progress = 0.4;
    state.bar = 0.5;
    stepReel(state, setup, 0.5 + off(state), hand && state.step % 2 === 0, press(state));
    each?.(state, state.progress - 0.4);
  }
  return state;
}

describe('the lightning of Twice in One Place', () => {
  const setup = setupOf('twice-in-one-place-rod');
  const [storm] = setup.moments ?? [];
  if (storm?.kind !== 'strikes') throw new Error('no storm');

  it('has a fork more each time, stops the fish with the last, and begins again', () => {
    const forks: number[] = [];
    const stops: boolean[] = [];
    let done = 0;
    plays(setup, storm.holds * 6 + 200, {
      each: (now) => {
        if (own(now).done === done) return;
        done = own(now).done;
        forks.push(own(now).count);
        stops.push(now.asleep > 0);
      },
    });
    expect(forks.slice(0, 5)).toEqual([1, 2, 3, 4, 1]);
    expect(stops.slice(0, 5)).toEqual([false, false, false, true, false]);
  });

  it('brings as much more as it has forks', () => {
    const gains: number[] = [];
    let [done, plain] = [0, 0];
    plays(setup, storm.holds * 3 + 5, {
      each: (now, gained) => {
        if (own(now).done > done) gains.push(gained - plain);
        else plain = gained;
        done = own(now).done;
      },
    });
    expect(gains).toHaveLength(3);
    for (const [i, gain] of gains.entries()) expect(gain).toBeCloseTo(storm.brings * (i + 1), 6);
  });

  it('forgives a short slip, begins with one after a long one, and needs a hand', () => {
    const forksPast = (slip: number) =>
      own(
        plays(setup, storm.holds * 2 + 5 + slip, {
          off: ({ step }) => (step > storm.holds + 5 && step <= storm.holds + 5 + slip ? 0.45 : 0),
        }),
      ).count;
    expect(forksPast(storm.slips - 5)).toBe(2);
    expect(forksPast(storm.slips + 5)).toBe(0);
    // A hand counts for so long after it last moved, and nothing comes after that.
    const alone = own(plays(setup, storm.holds * 12, { hand: false }));
    expect(alone.done).toBeLessThanOrEqual(Math.floor(setup.helped.steps / storm.holds));
    expect(alone.count).toBe(0);
  });

  it('comes quicker in a storm, and is there only once', () => {
    const holds = (sky: 'clear' | 'storm') =>
      (gearIn('twice-in-one-place-rod', sky).reel.moments ?? []).map(
        (one) => one.kind === 'strikes' && one.holds,
      );
    expect(holds('clear')).toEqual([1.5]);
    expect(holds('storm')).toEqual([1]);
  });
});

describe('the bombs of Stand Back', () => {
  const setup = setupOf('stand-back-rod');
  const [bomb] = setup.moments ?? [];
  if (bomb?.kind !== 'bombs') throw new Error('no bomb');
  const at = 60;
  const laid = (off: number, each?: Play['each']) =>
    plays(setup, at + bomb.fuse + 3, {
      press: ({ step }) => step === at,
      off: ({ step }) => (step > at + 5 ? off : 0),
      ...(each && { each }),
    });

  it('goes off where it was laid, and only a fish near by minds', () => {
    expect(own(laid(0)).done).toBe(1);
    expect(own(laid(bomb.reach - 0.01)).done).toBe(1);
    expect(own(laid(bomb.reach + 0.02)).done).toBe(0);
  });

  it('lies there with its fuse, and the next one takes its time', () => {
    let seen = 0;
    const state = plays(setup, bomb.fuse + bomb.rests, {
      press: () => true,
      each: (now) => {
        const lies = bombOn(bomb, own(now), now.step);
        if (!lies) return;
        seen++;
        expect(Math.abs(lies.at - 0.5)).toBeLessThan(0.05);
      },
    });
    const { near, done } = own(state);
    expect(seen).toBeGreaterThan(bomb.fuse - 3);
    expect(done).toBe(1);
    expect(bombReady(bomb, { near }, near + bomb.fuse + 1)).toBeLessThan(0.1);
    expect(bombReady(bomb, { near }, near + bomb.fuse + bomb.rests)).toBe(1);
  });

  it('costs nothing when it hits nothing', () => {
    const gains = (press: boolean) => {
      const all: number[] = [];
      plays(setup, at + bomb.fuse + 3, {
        press: ({ step }) => press && step === at,
        off: ({ step }) => (step > at + 5 ? bomb.reach + 0.02 : 0),
        each: (_, gained) => all.push(gained),
      });
      return all;
    };
    expect(gains(true)).toEqual(gains(false));
  });
});

describe('the middle of Happy Medium', () => {
  const setup = setupOf('happy-medium-rod');
  const [middle] = setup.moments ?? [];
  if (middle?.kind !== 'middle') throw new Error('no middle');

  it('grows while the fish is in it, and brings more there', () => {
    let gain = 0;
    const state = plays(setup, Math.ceil(1 / middle.grows) + 80, {
      each: (_, gained) => {
        gain = gained;
      },
    });
    expect(middleOf(middle, own(state))).toBeCloseTo(middle.to, 6);
    expect(own(state).done).toBe(1);
    expect(gain).toBeCloseTo(middle.costs + middle.brings, 6);
  });

  it('wins nothing beside it, where the fish is held all the same', () => {
    const beside = (setup.barWidth / 2) * (middle.from + 0.15);
    const gains: number[] = [];
    plays(setup, 200, {
      off: () => beside,
      each: ({ step, inside }, gained) => {
        if (step < 100) return;
        expect(inside).toBe(true);
        gains.push(gained);
      },
    });
    expect(gains.length).toBeGreaterThan(50);
    for (const gain of gains) expect(gain).toBeCloseTo(0, 6);
  });
});

describe('the kicks of Touch and Go', () => {
  const setup = setupOf('touch-and-go-rod');
  const [kicks] = setup.moments ?? [];
  if (kicks?.kind !== 'kicks') throw new Error('no kicks');

  it('carry the fish aside and back, and are worth something to whoever goes with it', () => {
    let [far, end] = [0, 1];
    const state = plays(setup, kicks.every * 2 - 1, {
      // The bar goes with it: the fish of the path stands as far the other way.
      off: (now) => -(now.moments?.shift ?? 0),
      each: (now) => {
        end = Math.abs(now.moments?.shift ?? 0);
        far = Math.max(far, end);
      },
    });
    expect(far).toBeCloseTo(kicks.far, 2);
    expect(end).toBeLessThan(0.01);
    expect(own(state).done).toBe(1);
  });

  it('are lost by whoever stays where the fish was, and are seen before they come', () => {
    expect(own(plays(setup, kicks.every * 2 - 1)).done).toBe(0);
    expect(kickOn(kicks, { spot: 0.1 }, kicks.every - 1)).toBeUndefined();
    expect(kickOn(kicks, { spot: 0.1 }, kicks.every + 2)).toEqual({ way: 1, phase: 'flinches' });
    expect(kickOn(kicks, { spot: -0.1 }, kicks.every + 60)).toEqual({ way: -1, phase: 'gone' });
  });
});

describe('the four rods of Thunderhearth', () => {
  const HARD = CONTENT.fish.filter(({ rarity }) => rarity === 'rare' || rarity === 'epic');
  it.each([
    ['stand-back-rod', 'clear'],
    ['happy-medium-rod', 'clear'],
    ['touch-and-go-rod', 'clear'],
    ['twice-in-one-place-rod', 'clear'],
    ['twice-in-one-place-rod', 'storm'],
  ] as const)('%s lands nothing by itself, sky %s', (id, sky) => {
    const gear = gearIn(id, sky);
    let [landed, fights] = [0, 0];
    for (const [seed, { id: fish }] of HARD.filter((_, i) => i % 6 === 0).entries()) {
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
