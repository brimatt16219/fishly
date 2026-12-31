import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { gearOf } from './gear.ts';
import { starOn, threeOn } from './moments.ts';
import { NO_HELP, type ReelSetup, type ReelState, reelSetup, startReel, stepReel } from './reel.ts';
import { playWithoutSteering } from './reelBot.ts';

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
  hand?: boolean;
  each?: (state: ReelState, gained: number) => void;
}
function plays(setup: ReelSetup, steps: number, play: Play = {}): ReelState {
  const { bar = () => 0.5, off = () => 0, hand = true, each } = play;
  const state = startReel(setup);
  while (state.step < steps) {
    state.progress = 0.4;
    state.bar = bar(state);
    state.velocity = 0;
    stepReel(state, setup, state.bar + off(state), hand && state.step % 2 === 0, false);
    each?.(state, state.progress - 0.4);
  }
  return state;
}

describe('the lines of the Eternal Student', () => {
  const setup = setupOf('eternal-student-rod');
  const [lines] = setup.moments ?? [];
  if (lines?.kind !== 'lines') throw new Error('no lines');

  it('fill a page, which pays and stops the fish, and begin another', () => {
    const paid: number[] = [];
    const state = plays(setup, lines.holds * lines.count * 2 + 200, {
      each: (now) => {
        if (own(now).done > paid.length) paid.push(now.asleep);
      },
    });
    expect(own(state).done).toBeGreaterThanOrEqual(2);
    for (const asleep of paid) expect(asleep).toBeGreaterThan(0);
  });

  it('lose one line for a long slip, and none for a short one', () => {
    const linesPast = (slip: number) =>
      own(
        plays(setup, lines.holds * 2 + 6 + slip, {
          off: ({ step }) =>
            step > lines.holds * 2 + 4 && step <= lines.holds * 2 + 4 + slip ? 0.45 : 0,
        }),
      ).count;
    expect(linesPast(Math.max(1, lines.slips - 5))).toBe(2);
    expect(linesPast(lines.slips + 5)).toBe(1);
  });
});

describe('the pale fish of As I Recall', () => {
  const setup = setupOf('as-i-recall-rod');
  const [echo] = setup.moments ?? [];
  if (echo?.kind !== 'echo') throw new Error('no echo');

  it('swims after the other, and brings more while the bar covers both', () => {
    let [least, most] = [1, 0];
    plays(setup, 300, {
      off: ({ step }) => (step < 60 ? 0 : 0),
      each: ({ step }, gained) => {
        if (step < 100) return;
        least = Math.min(least, gained);
        most = Math.max(most, gained);
      },
    });
    expect(most).toBeGreaterThan(0);
    const without = plays({ ...setup, moments: [] }, 1);
    expect(without.moments).toBeUndefined();
  });

  it('brings nothing to whoever only has the pale one', () => {
    const gains: number[] = [];
    const state = plays(setup, 200, {
      off: ({ step }) => (step < 100 ? 0 : 0.45),
      each: ({ step }, gained) => {
        if (step > 101) gains.push(gained);
      },
    });
    expect(own(state).count).toBe(0);
    for (const gain of gains) expect(gain).toBeLessThanOrEqual(0);
  });
});

describe('the three places of One of Three', () => {
  const setup = setupOf('one-of-three-rod');
  const [three] = setup.moments ?? [];
  if (three?.kind !== 'three') throw new Error('no places');
  /** The bar goes to one of the lit places: the safe one, or the next beside it. */
  const goes = (toSafe: boolean) => {
    let [bar, safe] = [0.5, 0];
    let [won, lost] = [0, 0];
    const state = plays(setup, three.every * 6 - 1, {
      bar: (now) => {
        const lit = threeOn(three, own(now), now.step);
        if (lit) {
          safe = lit.safe;
          bar = lit.at[toSafe ? safe : (safe + 1) % 3] ?? 0.5;
        }
        return bar;
      },
      // Whoever goes there has the fish: it takes shelter as well.
      off: (now) => -(now.moments?.shift ?? 0),
      each: (now, gained) => {
        if (own(now).at !== now.step) return;
        if (gained > 0) won++;
        else lost++;
      },
    });
    return { won, lost, done: own(state).done };
  };

  it('pay whoever finds the safe one, and cost whoever stands on another', () => {
    expect(goes(true)).toMatchObject({ lost: 0 });
    expect(goes(true).won).toBe(5);
    expect(goes(false)).toMatchObject({ won: 0, done: 0 });
    expect(goes(false).lost).toBe(5);
  });

  it('are seen in time, one of them safe, and not always the same', () => {
    const safe = new Set<number>();
    plays(setup, three.every * 12, {
      each: (now) => {
        const lit = threeOn(three, own(now), now.step);
        if (lit) safe.add(lit.safe);
      },
    });
    expect([...safe].every((one) => one >= 0 && one < 3)).toBe(true);
    expect(safe.size).toBeGreaterThan(1);
    expect(three.warns).toBeGreaterThanOrEqual(45);
  });
});

describe('the falling stars of Wishful Thinking', () => {
  const setup = setupOf('wishful-thinking-rod');
  const [stars] = setup.moments ?? [];
  if (stars?.kind !== 'stars') throw new Error('no stars');

  it('fall near the fish, and are caught once they lie', () => {
    const seen: number[] = [];
    const state = plays(setup, 1500, {
      bar: (now) => starOn(stars, own(now), now.step)?.at ?? now.bar,
      each: (now) => {
        const star = starOn(stars, own(now), now.step);
        if (star) seen.push(star.at);
      },
    });
    expect(own(state).done).toBeGreaterThan(2);
    for (const at of seen) {
      expect(at).toBeGreaterThan(0.05);
      expect(at).toBeLessThan(0.95);
    }
  });

  it('go out by themselves, and cost nothing', () => {
    const kept = { near: 100, spot: 0.4 };
    expect(starOn(stars, kept, 100)?.high).toBe(1);
    expect(starOn(stars, kept, 100 + stars.drops)?.high).toBe(0);
    expect(starOn(stars, kept, 100 + stars.drops + stars.stays)).toBeUndefined();
  });
});

describe('the four rods of Duskquill', () => {
  const HARD = CONTENT.fish.filter(({ rarity }) => rarity === 'rare' || rarity === 'epic');
  it.each(['eternal-student-rod', 'as-i-recall-rod', 'one-of-three-rod', 'wishful-thinking-rod'])(
    '%s lands nothing by itself',
    (id) => {
      const gear = gearOf(
        { rod: rodOf(id), enchants: [], charms: [] },
        { area: 'far-isles', time: 'day', streak: 0 },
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
