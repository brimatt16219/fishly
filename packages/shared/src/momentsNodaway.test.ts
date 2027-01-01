import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { gearOf } from './gear.ts';
import { COLOURS, seamOn, upsideOn, whirlOn } from './moments.ts';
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
interface Play {
  /** Where the bar is, and how far the fish of the path is from it. */
  bar?: (state: ReelState) => number;
  off?: (state: ReelState) => number;
  each?: (state: ReelState, gained: number) => void;
}
function plays(setup: ReelSetup, steps: number, play: Play = {}): ReelState {
  const { bar = () => 0.5, off = () => 0, each } = play;
  const state = startReel(setup);
  while (state.step < steps) {
    state.progress = 0.4;
    state.bar = bar(state);
    stepReel(state, setup, state.bar + off(state), state.step % 2 === 0, false);
    each?.(state, state.progress - 0.4);
  }
  return state;
}

describe('the hole of Heavy Hint', () => {
  const setup = setupOf('heavy-hint-rod');
  const [hole] = setup.moments ?? [];
  if (hole?.kind !== 'hole') throw new Error('no hole');

  it('opens after so long on the fish, brings more while it is open, and pays as it shuts', () => {
    const open: number[] = [];
    const shut: number[] = [];
    let most = 0;
    const state = plays(setup, (hole.holds + hole.turns) * 3, {
      each: (now, gained) => {
        most = Math.max(most, gained);
        const share = whirlOn(hole, own(now), now.step - 1);
        (share !== undefined && share > 0 && share < 1 ? open : shut).push(gained);
      },
    });
    expect(own(state).done).toBeGreaterThanOrEqual(2);
    // The median, so that the steps on which it pays at once do not count.
    const usual = (all: number[]) => [...all].sort((a, b) => a - b)[all.length >> 1] ?? 0;
    expect(usual(open)).toBeGreaterThan(usual(shut) * 1.3);
    expect(most).toBeGreaterThan(usual(shut) * 10);
  });

  it('draws a fish that swims away from it back towards its middle', () => {
    const shifts: number[] = [];
    plays(setup, hole.holds + hole.turns, {
      // It is held until the hole opens, and then it is off to one side.
      off: ({ step }) => (step > hole.holds + 2 ? 0.3 : 0),
      each: (now) => {
        const share = whirlOn(hole, own(now), now.step);
        if (share !== undefined && share > 0.3 && share < 1) shifts.push(now.moments?.shift ?? 0);
      },
    });
    expect(shifts.length).toBeGreaterThan(10);
    for (const shift of shifts) expect(shift).toBeLessThan(0);
  });
});

describe('the turning over of This Way Up', () => {
  const setup = setupOf('this-way-up-rod');
  const [upside] = setup.moments ?? [];
  if (upside?.kind !== 'upside') throw new Error('not turned');

  it('pays whoever has the fish as it comes down, and nobody else', () => {
    const lands = upside.every + upside.lasts;
    const doneWith = (holds: boolean) =>
      own(plays(setup, lands + 3, { off: () => (holds ? 0 : 0.45) })).done;
    expect(doneWith(true)).toBe(1);
    expect(doneWith(false)).toBe(0);
  });

  it('never turns the hand round: the reel moves as it does without it', () => {
    const moved = (one: ReelSetup): number[] => {
      const state = startReel(one);
      const all: number[] = [];
      // As far as the first time that it comes down, for then the fish stops.
      while (state.step < upside.every + upside.lasts - 1) {
        stepReel(state, one, 0.5, state.step % 40 < 20, false);
        all.push(state.bar);
      }
      return all;
    };
    expect(upsideOn(upside, upside.every + 1)).toBeDefined();
    expect(moved(setup)).toEqual(moved({ ...setup, moments: [] }));
  });
});

describe('the seams of Loose Ends', () => {
  const setup = setupOf('loose-ends-rod');
  const [seams] = setup.moments ?? [];
  if (seams?.kind !== 'seams') throw new Error('no seams');

  it('are sewn by the middle of the bar, and the last of a row makes the doll', () => {
    const paid: number[] = [];
    let done = 0;
    plays(setup, seams.every * 8, {
      bar: (now) =>
        seamOn(seams, own(now), now.step)?.stitches.find(({ isSewn }) => !isSewn)?.at ?? now.bar,
      each: (now, gained) => {
        if (own(now).done === done) return;
        done = own(now).done;
        paid.push(gained);
      },
    });
    expect(paid.length).toBeGreaterThanOrEqual(seams.count * 2);
    const [first = 0, , last = 0] = paid;
    expect(last).toBeGreaterThan(first * 1.6);
  });

  it('cost nothing when they are left open, and lie within the track', () => {
    const at: number[] = [];
    const state = plays(setup, seams.every * 8, {
      bar: () => 0.95,
      each: (now, gained) => {
        for (const one of seamOn(seams, own(now), now.step)?.stitches ?? []) at.push(one.at);
        expect(gained).toBeGreaterThanOrEqual(0);
      },
    });
    expect(own(state).near).toBeGreaterThan(0);
    expect(Math.min(...at)).toBeGreaterThan(0.02);
    expect(Math.max(...at)).toBeLessThan(0.98);
  });
});

describe('the colours of Some of Each', () => {
  const setup = setupOf('some-of-each-rod');
  const [colours] = setup.moments ?? [];
  if (colours?.kind !== 'colours') throw new Error('no colours');

  it('come one after another, pay and stop by turns, and the seventh does both', () => {
    const came: { n: number; pays: boolean; stops: boolean }[] = [];
    let done = 0;
    const usual = plays(setup, 5).step;
    expect(usual).toBe(5);
    let before = 0;
    plays(setup, (colours.holds + 1) * COLOURS * 1.6, {
      each: (now, gained) => {
        if (own(now).done > done) {
          done = own(now).done;
          came.push({
            n: own(now).count,
            pays: gained > before + colours.brings * 0.5,
            stops: now.asleep > 0,
          });
        } else before = gained;
      },
    });
    expect(came.slice(0, COLOURS).map(({ n }) => n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(came[0]?.pays).toBe(true);
    expect(came[1]).toMatchObject({ pays: false, stops: true });
    expect(came[6]).toMatchObject({ pays: true, stops: true });
  });

  it('are not lost again by a slip', () => {
    const state = plays(setup, colours.holds * 2 + 100, {
      off: ({ step }) => (step > colours.holds * 2 + 4 ? 0.45 : 0),
    });
    expect(own(state).count).toBe(2);
  });
});

describe('the four rods of Nodaway', () => {
  const HARD = CONTENT.fish.filter(({ rarity }) => rarity === 'rare' || rarity === 'epic');
  it.each(['loose-ends-rod', 'this-way-up-rod', 'some-of-each-rod', 'heavy-hint-rod'])(
    '%s lands nothing by itself',
    (id) => {
      const gear = gearOf(
        { rod: rodOf(id), enchants: [], charms: [] },
        { area: 'late-isles', time: 'day', streak: 0, sky: weatherKind(CONTENT.weather, 'clear') },
      );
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
    },
  );
});
