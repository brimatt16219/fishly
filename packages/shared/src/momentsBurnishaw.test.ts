import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { gearOf } from './gear.ts';
import { blowsOf, isFull, parryOn, ringOn, steamLeft } from './moments.ts';
import {
  hasSecond,
  NO_HELP,
  type ReelSetup,
  type ReelState,
  reelSetup,
  startReel,
  stepReel as step,
} from './reel.ts';
import { playReel } from './reelBot.ts';
import { keptAfterCatch, nothingKept } from './rodKept.ts';

/** One step, or an error if the fight is over: these tests go on for as long as they like. */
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
const setupOf = (id: string, moments = rodOf(id).gives?.moments ?? []) =>
  reelSetup(1, rodOf('quayside-rod').stats, CONTENT.reel, { ...NO_HELP, moments });

/** Holds the fish for so many steps, and presses when `press` says so. The meter stays where it is. */
function holds(
  setup: ReelSetup,
  steps: number,
  press: (state: ReelState) => boolean,
  off = 0,
  each?: (state: ReelState) => void,
): ReelState {
  const state = startReel(setup);
  while (state.step < steps) {
    state.progress = 0.4;
    stepReel(state, setup, state.bar + off, state.step % 2 === 0, press(state));
    each?.(state);
  }
  return state;
}
const own = (state: ReelState) => {
  const kept = state.moments?.each[0];
  if (!kept) throw new Error('nothing kept');
  return kept;
};

describe('the closing ring of On the Dot', () => {
  const setup = setupOf('on-the-dot-rod');
  const [ring] = setup.moments ?? [];
  if (ring?.kind !== 'ring') throw new Error('no ring');
  const meets = (state: ReelState) => ringOn(ring, own(state), state.step)?.isNow === true;

  it('counts hits in a row, up to seven and no more', () => {
    const state = holds(setup, ring.every * 9.5, meets);
    expect(own(state).count).toBe(ring.most);
  });

  it('is worth more for each in a row', () => {
    const brings: number[] = [];
    const state = startReel(setup);
    let count = 0;
    while (state.step < ring.every * 7.5) {
      state.progress = 0.3;
      stepReel(state, setup, state.bar, state.step % 2 === 0, meets(state));
      if (own(state).count > count) {
        count = own(state).count;
        brings.push(state.progress - 0.3);
      }
    }
    expect(brings).toHaveLength(7);
    for (let i = 1; i < brings.length; i++) {
      expect(brings[i]).toBeGreaterThan(brings[i - 1] ?? 1);
    }
  });

  it('forgets the row after one that went by, or a press too soon, and takes nothing else', () => {
    const until = ring.every * 4.5;
    let last = 0;
    const missed = holds(setup, until, (state) => state.step < ring.every * 3.5 && meets(state));
    expect(own(missed).count).toBe(0);
    const early = holds(setup, until, (state) => {
      const seen = ringOn(ring, own(state), state.step);
      if (seen?.n === 4) return seen.away > 0.6;
      if (own(state).count > 0) last = own(state).count;
      return seen?.isNow === true;
    });
    expect(last).toBe(3);
    expect(own(early).count).toBe(0);
  });

  it('gives nothing for pressing all the time', () => {
    const state = holds(setup, ring.every * 9, () => true);
    expect(own(state).count).toBe(0);
  });
});

describe('Some Assembly, which comes apart', () => {
  const setup = setupOf('some-assembly-rod');
  const [moment] = setup.moments ?? [];
  if (moment?.kind !== 'breaks') throw new Error('it does not break');

  it('strikes three times, and then lies in four pieces', () => {
    const seen: number[] = [];
    const state = holds(
      setup,
      moment.holds * 3 + 4,
      () => false,
      0,
      (now) => seen.push(blowsOf(moment, own(now))),
    );
    expect(Math.max(...seen)).toBe(moment.blows);
    expect(own(state).done).toBe(moment.blows);
    expect(own(state).count).toBe(moment.pieces);
  });

  it('strikes no more until every piece is gathered, and is whole after the last', () => {
    // The bar stays where it is, so a piece that lies elsewhere is not had.
    const state = startReel(setup);
    const broken = moment.holds * 3 + 4;
    const pieces = new Set<number>();
    while (state.step < broken + moment.stays * 40 && own(state).done < moment.blows + 1) {
      state.progress = 0.4;
      const isApart = own(state).count > 0;
      // Towards the piece that lies there now, or else after the fish.
      const goal = isApart ? own(state).spot : 0.5;
      stepReel(state, setup, state.bar, state.bar < goal);
      if (own(state).count > 0) pieces.add(own(state).count);
      if (own(state).count > 0) expect(own(state).done).toBe(moment.blows);
    }
    expect([...pieces].sort()).toEqual([1, 2, 3, 4]);
    expect(own(state).done).toBe(moment.blows + 1);
  });

  it('lays every piece on the track', () => {
    const state = startReel(setup);
    while (state.step < 7000) {
      state.progress = 0.4;
      stepReel(state, setup, state.bar, state.step % 2 === 0);
      if (own(state).count === 0) continue;
      expect(own(state).spot).toBeGreaterThanOrEqual(0);
      expect(own(state).spot).toBeLessThanOrEqual(1);
    }
  });
});

describe('Return to Sender, which sends things back', () => {
  const setup = setupOf('return-to-sender-rod');
  const [parry] = setup.moments ?? [];
  if (parry?.kind !== 'parry') throw new Error('nothing flies');

  /** Goes to each mark, and presses there at the time that `when` says. */
  const plays = (when: (away: number, isNow: boolean) => boolean, away = 0) => {
    const state = startReel(setup);
    const tally = { back: 0, hit: 0, lost: 0 };
    while (state.step < parry.every * 9) {
      state.progress = 0.4;
      const thing = parryOn(parry, own(state), state.step);
      const goal = thing ? thing.at + away : 0.5;
      const before = own(state).at;
      stepReel(
        state,
        setup,
        state.bar,
        state.bar < goal,
        thing ? when(thing.away, thing.isNow) : false,
      );
      if (own(state).at === before) continue;
      if (own(state).count > 0) tally.back++;
      else {
        tally.hit++;
        tally.lost = Math.max(tally.lost, 0.4 - state.progress);
      }
    }
    return tally;
  };

  it('sends back what is met at the mark in time', () => {
    const { back, hit } = plays((_, isNow) => isNow);
    expect(back).toBeGreaterThanOrEqual(6);
    expect(hit).toBeLessThanOrEqual(1);
  });

  it('is not had by pressing all the time', () => {
    expect(plays(() => true).back).toBe(0);
  });

  it('costs little when it hits the bar, and nothing when the bar is elsewhere', () => {
    const { hit, lost } = plays(() => false);
    expect(hit).toBeGreaterThan(3);
    expect(lost).toBeLessThan(0.06);
    expect(plays(() => false, 0.6).hit).toBeLessThan(hit);
  });

  it('comes from the far end, and every second one is quicker', () => {
    const flight = (n: number) => {
      let steps = 0;
      for (let i = 0; i < parry.every * 2; i++) {
        const thing = parryOn(parry, { done: n - 1, spot: 0.3 }, n * parry.every + i);
        if (thing?.n !== n) continue;
        expect(thing.from).toBe(1);
        steps++;
      }
      return steps;
    };
    expect(flight(2)).toBeLessThan(flight(1));
  });
});

describe('the tank of Head of Steam', () => {
  const rod = rodOf('head-of-steam-rod');
  const { tank, moments = [] } = rod.gives ?? {};
  if (!tank) throw new Error('no tank');
  const [SKY] = CONTENT.weather.kinds;
  if (!SKY) throw new Error('no weather');
  const cast = { area: 'lanternquay', time: 'day', sky: SKY, streak: 0 } as const;
  const wear = (turns: number, steam?: number) =>
    gearOf(
      { rod, enchants: [], charms: [], kept: { ...nothingKept(), turns }, ...(steam && { steam }) },
      cast,
    );

  it('fills with every fish, and waits when it is full', () => {
    let kept = nothingKept();
    for (let i = 1; i <= tank.every + 3; i++) {
      kept = keptAfterCatch(kept, rod.gives ?? {}, { clean: i % 2 === 0, time: 'day' }).kept;
      expect(kept.turns).toBe(Math.min(tank.every, i));
    }
  });

  it('offers a button only when it is full', () => {
    const asks = (turns: number, steam?: number) =>
      hasSecond(reelSetup(1, rod.stats, CONTENT.reel, { ...NO_HELP, ...wear(turns, steam).reel }));
    expect(asks(tank.every - 1)).toBe(false);
    expect(asks(tank.every)).toBe(true);
    expect(asks(0, 30)).toBe(false);
  });

  it('makes bites quicker and fish heavier only while it blows off', () => {
    expect(wear(tank.every).heavier).toBe(wear(0).heavier);
    expect(wear(0, 30).heavier).toBeCloseTo(wear(0).heavier * tank.heavier);
    expect(wear(0, 30).encore).toBeCloseTo((wear(0).encore ?? 1) * tank.wait);
  });

  it('blows off once, for as long as it says, and the fight is told of it', () => {
    const setup = setupOf(rod.id, moments);
    const full = {
      ...setup,
      moments: setup.moments?.map((one) => (one.kind === 'steam' ? { ...one, left: 0 } : one)),
    };
    const [steam] = full.moments ?? [];
    if (steam?.kind !== 'steam') throw new Error('no steam');
    const state = holds(full, 400, (now) => now.step === 200 || now.step === 300);
    expect(isFull(steam, own(state))).toBe(false);
    expect(own(state).at).toBeLessThan(203);
    expect(steamLeft(steam, own(state), own(state).at + steam.lasts)).toBe(0);
    const path = { next: () => 0.5 } as never;
    expect(playReel(full, path, 12).steamed).toBeGreaterThan(0);
    expect(playReel({ ...full, moments: undefined }, path, 12).steamed).toBeUndefined();
  });

  it('counts more for the fish while it blows, and nothing off it', () => {
    const setup = setupOf(rod.id, moments);
    const gains = (left: number, off: number) => {
      const blowing = {
        ...setup,
        moments: setup.moments?.map((one) => (one.kind === 'steam' ? { ...one, left } : one)),
      };
      const state = startReel(blowing);
      state.progress = 0.3;
      for (let i = 0; i < 60; i++) stepReel(state, blowing, state.bar + off, i % 2 === 0);
      return state.progress - 0.3;
    };
    expect(gains(3000, 0)).toBeGreaterThan(gains(0, 0) * 1.5);
    expect(gains(3000, 0.6)).toBeCloseTo(gains(0, 0.6), 5);
  });
});
