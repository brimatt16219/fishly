import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { crossLeft, gratesOn, isSkyFull, spellOn } from './moments.ts';
import {
  NO_HELP,
  placeOf,
  type ReelSetup,
  type ReelState,
  reelSetup,
  startReel,
  stepReel,
  widthOf,
} from './reel.ts';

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
  /** How far the fish is from the middle of the track. */
  off?: (state: ReelState) => number;
  bar?: (state: ReelState) => number;
  hand?: boolean;
  each?: (state: ReelState, gained: number) => void;
}
/** Plays so many steps with a hand on the reel and the bar in the middle of the track. */
function plays(setup: ReelSetup, steps: number, play: Play = {}): ReelState {
  const { off = () => 0, bar = () => 0.5, hand = true, each } = play;
  const state = startReel(setup);
  while (state.step < steps) {
    state.progress = 0.4;
    state.bar = bar(state);
    state.barSpeed = 0;
    stepReel(state, setup, 0.5 + off(state), hand && state.step % 2 === 0);
    each?.(state, state.progress - 0.4);
  }
  return state;
}

describe('the gates of Not That Way', () => {
  const setup = setupOf('not-that-way-rod');
  const [gate] = setup.moments ?? [];
  if (gate?.kind !== 'grates') throw new Error('no gates');

  it('shut once the fish was held, and keep it in for as long as they stand', () => {
    const places: number[] = [];
    const state = plays(setup, gate.holds + gate.stays - 2, {
      off: ({ step }) => (step > gate.holds ? 0.3 : 0),
      each: (now) => {
        if (gratesOn(gate, own(now), now.step)) places.push(placeOf(now, 0.8));
      },
    });
    expect(own(state).done).toBe(1);
    expect(places.length).toBeGreaterThan(gate.stays / 2);
    // The last ones, when its path has long been out.
    for (const place of places.slice(5)) expect(Math.abs(place - 0.5)).toBeLessThan(0.05);
  });

  it('let it go its own way again after, and not at a jump', () => {
    let last = 0.5;
    let most = 0;
    const steps = gate.holds + gate.stays * 2;
    const state = plays(setup, steps, {
      off: ({ step }) => (step > gate.holds ? 0.12 : 0),
      each: (now) => {
        const place = placeOf(now, now.step > gate.holds + 1 ? 0.62 : 0.5);
        if (now.step > gate.holds + 3) most = Math.max(most, Math.abs(place - last));
        last = place;
      },
    });
    expect(most).toBeLessThan(0.02);
    expect(Math.abs(state.moments?.shift ?? 1)).toBeLessThan(0.001);
  });

  it('need a hand on the reel', () => {
    const alone = plays(setup, gate.holds * 8, { hand: false });
    expect(own(alone).done).toBeLessThanOrEqual(Math.floor(setup.helped.steps / gate.holds));
  });
});

describe('the temper of On Second Thoughts', () => {
  const setup = setupOf('on-second-thoughts-rod');
  const [temper] = setup.moments ?? [];
  if (temper?.kind !== 'temper') throw new Error('no temper');
  const slip =
    (from: number, long = 10) =>
    (state: ReelState) =>
      state.step >= from && state.step < from + long ? 0.45 : 0;

  it('is calm as long as nothing slips', () => {
    const state = plays(setup, 600);
    expect(own(state).done).toBe(0);
    expect(widthOf(state, setup)).toBeCloseTo(setup.barWidth);
  });

  it('is cross after a slip: a narrower bar, more for each step, and then it is over', () => {
    let [plain, cross, narrow] = [0, 0, 1];
    const state = plays(setup, 200 + temper.lasts + 5, {
      off: slip(200),
      each: (now, gained) => {
        if (now.step === 190) plain = gained;
        if (now.step === 200 + Math.round(temper.lasts / 2)) {
          cross = gained;
          narrow = widthOf(now, setup) / setup.barWidth;
        }
      },
    });
    expect(cross - plain).toBeCloseTo(temper.brings, 8);
    expect(narrow).toBeCloseTo(1 - temper.narrower);
    expect(crossLeft(temper, own(state), state.step)).toBe(0);
    expect(widthOf(state, setup)).toBeCloseTo(setup.barWidth);
  });

  it('brings nothing to whoever stays off the fish, or never touches the reel', () => {
    const away = plays(setup, 900, { off: ({ step }) => (step > 200 ? 0.45 : 0) });
    expect(own(away).done).toBe(1);
    const alone = plays(setup, 2400, { hand: false, off: slip(2000) });
    expect(own(alone).done).toBe(0);
  });
});

describe('the spells of For Better or Worse', () => {
  const setup = setupOf('for-better-or-worse-rod');
  const [spells] = setup.moments ?? [];
  if (spells?.kind !== 'spells') throw new Error('no spells');

  it('are good ones and cursed ones, more good than not, in the same order each time', () => {
    const kinds = Array.from({ length: 20 }, (_, i) =>
      spellOn(spells, { held: 0, spot: 0.5 }, (i + 1) * spells.every),
    ).map((one) => one?.isGood);
    const good = kinds.filter(Boolean).length;
    expect(good).toBeGreaterThan(9);
    expect(good).toBeLessThan(16);
    // Both of them are met within the first four.
    expect(new Set(kinds.slice(0, 4)).size).toBe(2);
  });

  it('bring something or cost something once the bar is over them, and only once', () => {
    const met: number[] = [];
    let [last, before] = [0, 0];
    plays(setup, spells.every * 9, {
      // The bar goes to whatever lies there.
      bar: (now) => {
        const spell = spellOn(spells, own(now), now.step);
        return spell ? Math.min(0.8, Math.max(0.2, spell.at)) : 0.5;
      },
      each: (now, gained) => {
        if (own(now).held > last) met.push(Math.sign(Math.round((gained - before) * 1e4)));
        else before = gained;
        last = own(now).held;
      },
    });
    expect(met).toHaveLength(8);
    expect(new Set(met)).toEqual(new Set([1, -1]));
  });

  it('go by themselves', () => {
    const spell = { held: 0, spot: 0.5 };
    expect(spellOn(spells, spell, spells.every + spells.stays)).toBeUndefined();
    expect(spellOn(spells, spell, spells.every)?.isReady).toBe(false);
  });
});

describe('the northern lights of Up All Night', () => {
  const setup = setupOf('up-all-night-rod');
  const [lights] = setup.moments ?? [];
  if (lights?.kind !== 'aurora') throw new Error('no lights');

  it('come one after another, each with more for every step, and stop the fish with the last', () => {
    const gains = new Map<number, number>();
    let stopped = 0;
    plays(setup, lights.holds * lights.count + 4, {
      each: (now, gained) => {
        gains.set(own(now).count, gained);
        if (own(now).count === lights.count && now.asleep > 0) stopped++;
      },
    });
    for (let i = 0; i < lights.count; i++) {
      expect((gains.get(i + 1) ?? 0) - (gains.get(i) ?? 0)).toBeCloseTo(lights.brings, 8);
    }
    expect(stopped).toBeGreaterThan(0);
  });

  it('lose one to a long slip, and none while the sky is full', () => {
    const slipAt = lights.holds * 2 + 10;
    const slipped = plays(setup, slipAt + lights.slips + 10, {
      off: ({ step }) => (step >= slipAt ? 0.45 : 0),
    });
    expect(own(slipped).count).toBe(1);
    const full = lights.holds * lights.count + 10;
    const safe = plays(setup, full + lights.slips * 2, {
      off: ({ step }) => (step >= full ? 0.45 : 0),
    });
    expect(isSkyFull(lights, own(safe), safe.step)).toBe(true);
  });

  it('begin again after', () => {
    const state = plays(setup, lights.holds * lights.count + lights.lasts + 20);
    expect(own(state).done).toBe(1);
    expect(own(state).count).toBe(0);
  });
});
