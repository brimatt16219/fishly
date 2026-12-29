import { RODS, type RodMoment, type TimeOfDay } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { formAt, gearOf, type Moment, type Worn } from './gear.ts';
import { dodgeOn, noteAfter, noteAt, notesOn } from './moments.ts';
import { NO_HELP, type ReelSetup, type ReelState, reelSetup, startReel, stepReel } from './reel.ts';
import { playReel } from './reelBot.ts';
import { keptAfterCatch, keptAfterLoss, nothingKept } from './rodKept.ts';

const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};
const setupOf = (moment: RodMoment): ReelSetup =>
  reelSetup(1, rodOf('quayside-rod').stats, CONTENT.reel, { ...NO_HELP, moments: [moment] });
const keptOf = (state: ReelState) => {
  const kept = state.moments?.each[0];
  if (!kept) throw new Error('nothing kept');
  return kept;
};
const works = (step: number): boolean => step % 4 < 2;
const only = <K extends string>(setup: ReelSetup, kind: K) => {
  const step = setup.moments?.[0];
  if (step?.kind !== kind) throw new Error(`no ${kind}`);
  return step as Extract<typeof step, { kind: K }>;
};
const at = (time: TimeOfDay): Moment =>
  ({
    area: 'midway-isles',
    time,
    sky: { id: 'clear', effects: {} },
    streak: 0,
  }) as unknown as Moment;
const gearWith = (id: string, time: TimeOfDay, more: Partial<Worn> = {}) =>
  gearOf({ rod: rodOf(id), enchants: [], charms: [], ...more }, at(time));

describe('tiptoe', () => {
  const tiptoe = { kind: 'tiptoe', from: 0.67 } as const;
  /** Steps of a hundred that the fish stands, with so much of the catch done. */
  const stood = (progress: number, hand: (step: number) => boolean, off = 0): number => {
    const setup = setupOf(tiptoe);
    const state = startReel(setup);
    let still = 0;
    while (state.step < 300) {
      state.progress = progress;
      stepReel(state, setup, state.bar + off, hand(state.step));
      if (state.step > 200 && state.asleep > 0) still++;
    }
    return still;
  };

  it('has the fish stand still over the last third, while somebody holds it', () => {
    expect(stood(0.7, works)).toBe(100);
    expect(stood(0.6, works)).toBe(0);
    expect(stood(0.7, () => false)).toBe(0);
    expect(stood(0.7, works, 0.4)).toBe(0);
  });
});

describe('what is to be dodged', () => {
  const dodge = {
    kind: 'dodge',
    of: 'conker',
    every: 4,
    drops: 1.2,
    seconds: 0.9,
    near: 0.08,
    far: 0.24,
  } as const;

  it('costs whoever is under it as it lands, whether they play or not, and nobody else', () => {
    const setup = setupOf(dodge);
    const moment = only(setup, 'dodge');
    const hits = (off: number, hand: (step: number) => boolean): number => {
      const state = startReel(setup);
      while (state.step < 1000) {
        const falls = dodgeOn(moment, keptOf(state), state.step);
        if (falls && falls.high < 0.2) state.bar = falls.at + (falls.at > 0.5 ? -off : off);
        stepReel(state, setup, 0.5, hand(state.step));
        state.progress = 0.4;
      }
      return keptOf(state).done;
    };
    expect(hits(0, works)).toBe(3);
    expect(hits(0, () => false)).toBe(3);
    expect(hits(0.3, works)).toBe(0);
    expect(moment.brings).toBeLessThan(0);
  });
});

describe('two fish on one track', () => {
  const pair = { kind: 'pair', share: 0.6, strays: 0.3 } as const;

  it('pockets the second one only for a hand that keeps the bar over it', () => {
    const setup = setupOf(pair);
    const pocketed = (hand: (step: number) => boolean): boolean => {
      const state = startReel(setup);
      while (state.step < 1500) {
        const { spot } = keptOf(state);
        state.bar = Math.min(0.85, Math.max(0.15, spot));
        stepReel(state, setup, 0.5, hand(state.step));
        state.progress = 0.4;
      }
      return keptOf(state).done > 0;
    };
    expect(pocketed(works)).toBe(true);
    expect(pocketed(() => false)).toBe(false);
  });

  it('comes up with the first one, and not without it', () => {
    const { stats, gives } = rodOf('second-pocket-rod');
    const help = { reel: { ...NO_HELP, moments: gives?.moments ?? [] }, path: {} };
    let both = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const { setup, path } = startFight(CONTENT, 'harbourlight', stats, seed, help);
      const { outcome, pocketed } = playReel(setup, path, 14);
      if (pocketed) {
        both++;
        expect(outcome).toBe('landed');
      }
    }
    expect(both).toBeGreaterThan(8);
  });

  it('swims smoothly, and the same whatever is on the hook', () => {
    const setup = setupOf(pair);
    const swims = (stamina: number): number[] => {
      const own = reelSetup(stamina, rodOf('quayside-rod').stats, CONTENT.reel, {
        ...NO_HELP,
        moments: [pair],
      });
      const state = startReel(own);
      const all: number[] = [];
      while (state.step < 600) {
        stepReel(state, own, 0.5, false);
        state.progress = 0.4;
        all.push(keptOf(state).spot);
      }
      return all;
    };
    const [weak, strong] = [swims(0.1), swims(1)];
    expect(weak).toEqual(strong);
    const { swims: most } = only(setup, 'pair');
    weak.forEach((spot, i) => {
      expect(Math.abs(spot - (weak[i - 1] ?? 0.5))).toBeLessThanOrEqual(most + 1e-9);
      expect(spot).toBeGreaterThan(0.05);
      expect(spot).toBeLessThan(0.95);
    });
    expect(Math.max(...weak) - Math.min(...weak)).toBeGreaterThan(0.35);
  });
});

describe('a tune', () => {
  const tune = {
    kind: 'tune',
    beat: 0.5,
    round: 8,
    notes: [0, 2, 3, 4, 6],
    window: 0.17,
    seconds: 0.45,
    sleeps: 9,
  } as const;
  const setup = setupOf(tune);
  const moment = only(setup, 'tune');
  const notes = Array.from({ length: 30 }, (_, i) => noteAt(moment, i + 1));
  const play = (press: readonly number[], hand = works, off = 0) => {
    const state = startReel(setup);
    let stood = 0;
    while (state.step < 700) {
      stepReel(state, setup, state.bar + off, hand(state.step), press.includes(state.step));
      state.progress = 0.4;
      if (state.step > 600 && state.asleep > 0) stood++;
    }
    return { hits: keptOf(state).held, stood };
  };

  it('has its notes in order, round after round, and says which are on their way', () => {
    expect(notes.slice(0, 7)).toEqual([90, 150, 180, 210, 270, 330, 390]);
    for (const [i, step] of notes.entries()) {
      expect(noteAfter(moment, step)).toBe(i + 1);
      expect(noteAfter(moment, step + 1)).toBe(i + 2);
    }
    expect(notesOn(moment, { done: 1 }, 85, 100)).toEqual([
      { n: 1, in: 5, isDone: true },
      { n: 2, in: 65, isDone: false },
      { n: 3, in: 95, isDone: false },
    ]);
  });

  it('counts a press near a note, with a hand on the reel and the bar on the fish', () => {
    expect(play(notes.map((step) => step + 9)).hits).toBeGreaterThanOrEqual(9);
    expect(play(notes.map((step) => step - 9)).hits).toBeGreaterThanOrEqual(9);
    expect(play(notes.map((step) => step - 13)).hits).toBe(0);
    expect(play(notes, works, 0.4).hits).toBe(0);
    expect(play(notes, () => false).hits).toBe(0);
  });

  it('gives nothing for pressing without end', () => {
    const all = Array.from({ length: 700 }, (_, step) => step);
    expect(play(all).hits).toBe(0);
  });

  it('puts the fish to sleep, a little more with each note', () => {
    expect(play([]).stood).toBe(0);
    const some = play(notes.slice(0, 4)).stood;
    expect(some).toBeGreaterThan(8);
    expect(some).toBeLessThan(60);
    expect(play(notes).stood).toBe(100);
  });
});

describe('a rod of two forms, and what it stakes', () => {
  const gives = rodOf('day-job-rod').gives ?? {};

  it('is one thing by day and another by night', () => {
    expect(formAt(gives, 'day')?.name).toContain('cane');
    expect(formAt(gives, 'dusk')?.name).toContain('grapnel');
    const [day, night] = [gearWith('day-job-rod', 'dawn'), gearWith('day-job-rod', 'night')];
    expect(day.stats.control).toBeGreaterThan(night.stats.control);
    expect(day.reel.stands).toBeGreaterThan(0);
    expect(day.reel.moments).toBeUndefined();
    expect(night.reel.stands).toBeUndefined();
    expect(night.reel.moments?.map(({ kind }) => kind)).toEqual(['grapnel']);
  });

  it('wins a little more and has a little less bar with each clean catch of the night', () => {
    const staked = (turns: number, time: TimeOfDay = 'night') =>
      gearWith('day-job-rod', time, { kept: { ...nothingKept(), turns } });
    for (let i = 1; i <= 5; i++) {
      expect(staked(i).stats.control).toBeLessThan(staked(i - 1).stats.control);
      expect(staked(i).heavier).toBeGreaterThan(staked(i - 1).heavier);
    }
    expect(staked(9).stats).toEqual(staked(5).stats);
    expect(staked(5, 'day').stats).toEqual(staked(0, 'day').stats);
  });

  it('loses it at a slip or a loss by night, and keeps it over the day', () => {
    const three = { ...nothingKept(), turns: 3 };
    const lands = (clean: boolean, time: TimeOfDay) =>
      keptAfterCatch(three, gives, { clean, time }).kept.turns;
    expect(lands(true, 'night')).toBe(4);
    expect(lands(false, 'dusk')).toBe(0);
    expect(lands(false, 'day')).toBe(3);
    expect(lands(true, 'day')).toBe(3);
    expect(keptAfterLoss(three, gives, 0, 'x', 'night').turns).toBe(0);
    expect(keptAfterLoss(three, gives, 0, 'x', 'dawn').turns).toBe(3);
  });
});

describe('a rod that dreams', () => {
  const rod = rodOf('sit-up-late-rod');
  const dreams = rod.gives?.dreams ?? [];

  it('is never less than it is awake', () => {
    const awake = gearWith(rod.id, 'day');
    expect(awake.stats).toEqual(rod.stats);
    expect(dreams.length).toBeGreaterThanOrEqual(5);
    dreams.forEach((_, dream) => {
      const now = gearWith(rod.id, 'day', { dream });
      for (const stat of ['lure', 'luck', 'control', 'calm', 'strength'] as const) {
        expect(now.stats[stat]).toBeGreaterThanOrEqual(awake.stats[stat]);
      }
      for (const by of ['heavier', 'luckier', 'xp'] as const) {
        expect(now[by]).toBeGreaterThanOrEqual(awake[by]);
      }
      expect(now).not.toEqual(awake);
    });
  });
});
