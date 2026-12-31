import { BAITS, type GearGives, NOTHING_KEPT, RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { baitClassOf, type Gear, gearOf } from './gear.ts';
import {
  heatOf,
  NO_HELP,
  type ReelHelp,
  type ReelSetup,
  reelSetup,
  replayReel,
  startReel,
  stepReel,
  untilBeat,
} from './reel.ts';
import { playReel, playWithoutSteering } from './reelBot.ts';
import {
  isHungry,
  keptAfterCatch,
  keptAfterLoss,
  nothingKept,
  readKept,
  readRodRequest,
  remembers,
  rodGrowth,
  turned,
  writeKept,
} from './rodKept.ts';

const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};
const givesOf = (id: string): GearGives => rodOf(id).gives ?? {};
const DAY = {
  area: 'coral-steps',
  time: 'day',
  sky: { id: 'clear', effects: {} },
  streak: 0,
} as unknown as Parameters<typeof gearOf>[1];
const gearWith = (id: string, more: Partial<Parameters<typeof gearOf>[0]> = {}): Gear =>
  gearOf({ rod: rodOf(id), enchants: [], charms: [], ...more }, DAY);

const setupWith = (help: Partial<ReelHelp>, stamina = 0.5): ReelSetup =>
  reelSetup(stamina, rodOf('quayside-rod').stats, CONTENT.reel, { ...NO_HELP, ...help });
/** Holds and lets go in turn: a hand is on the bar, wherever it drifts. The fish is put under it. */
const inTurn = (step: number): boolean => step % 4 < 2;

describe('a beat in the fight', () => {
  const beat = { every: 2, window: 0.1, seconds: 1 };
  const setup = setupWith({ beat }, 1);
  const playTo = (steps: number, beats: readonly number[]) => {
    const state = startReel(setup);
    while (state.step < steps) {
      stepReel(state, setup, state.bar, inTurn(state.step), beats.includes(state.step));
    }
    return state;
  };
  const plain = playTo(250, []).progress;

  it('pulls the fish in at the moment, and a few steps to each side of it', () => {
    for (const off of [-6, 0, 6]) {
      const state = playTo(250, [120 + off]);
      expect(state.progress).toBeGreaterThan(plain);
      expect(state.pulledAt).toBe(120 + off);
    }
    expect(playTo(250, [120, 240]).progress).toBeGreaterThan(playTo(250, [120]).progress);
  });

  it('does nothing at any other moment, and too early it costs that beat', () => {
    expect(playTo(250, [60]).progress).toBeCloseTo(plain, 10);
    // Too early at 100: the beat at 120 is passed over, and the one after it is good again.
    expect(playTo(230, [100, 120]).progress).toBeCloseTo(playTo(230, []).progress, 10);
    expect(playTo(250, [100, 120, 240]).pulledAt).toBe(240);
    // Too late for the first is no harm to the second.
    expect(playTo(250, [140, 240]).pulledAt).toBe(240);
  });

  it('is good for one press each, so that pressing without end brings nothing', () => {
    expect(playTo(125, [119, 120, 121]).progress).toBeCloseTo(playTo(125, [120]).progress, 10);
    const always = Array.from({ length: 250 }, (_, step) => step);
    expect(playTo(250, always).progress).toBeCloseTo(plain, 10);
  });

  it('is nothing with the bar off the fish', () => {
    const state = startReel(setup);
    while (state.step < 121) stepReel(state, setup, 0.95, false, state.step === 120);
    expect(state.pulledAt).toBe(Number.NEGATIVE_INFINITY);
  });

  it('tells the page how long it is to the next that counts', () => {
    const state = startReel(setup);
    expect(untilBeat(state, setup)).toBe(120);
    expect(untilBeat(playTo(120, []), setup)).toBe(0);
    expect(untilBeat(playTo(101, [100]), setup)).toBe(240 - 101);
    expect(untilBeat(state, setupWith({}))).toBeUndefined();
  });
});

describe('a rod that grows hot', () => {
  const setup = setupWith({ heat: { seconds: 1, most: 3, fill: 0.1 } }, 1);

  it('tires the fish the faster the longer the bar stays on it, up to its most', () => {
    const state = startReel(setup);
    const gained: number[] = [];
    const heats: number[] = [];
    for (let i = 0; i < 300; i++) {
      const before = state.progress;
      heats.push(heatOf(state, setup));
      stepReel(state, setup, state.bar, inTurn(i));
      gained.push(state.progress - before);
    }
    expect(heats[59]).toBe(0);
    expect(heats[60]).toBe(1);
    expect(heats.at(-1)).toBe(3);
    expect(gained[70]).toBeCloseTo((gained[0] ?? 0) * 1.1, 10);
    expect(gained[290]).toBeCloseTo((gained[0] ?? 0) * 1.3, 10);
    stepReel(state, setup, 0.95, false);
    expect(heatOf(state, setup)).toBe(0);
  });
});

describe('saved hearts', () => {
  const lost = { hearts: { left: 2, back: 0.3 } };

  it('carry a fight on that was lost, one at a time, and it is never clean', () => {
    const setup = setupWith(lost);
    const state = startReel(setup);
    let spentAt = 0;
    while (state.outcome === 'fighting') {
      stepReel(state, setup, 0.95, inTurn(state.step));
      if (state.hearts === 1 && !spentAt) {
        spentAt = state.step;
        expect(state.progress).toBeCloseTo(0.3, 5);
      }
    }
    expect(spentAt).toBeGreaterThan(0);
    expect(state.hearts).toBe(0);
    expect(state.outcome).toBe('escaped');
  });

  it('are not there for a hand that lies still', () => {
    const setup = setupWith(lost);
    const state = startReel(setup);
    while (state.outcome === 'fighting') stepReel(state, setup, 0.95, false);
    expect(state.hearts).toBe(2);
  });
});

describe('the abilities of rods', () => {
  const able = RODS.filter(({ gives }) => {
    const { beat, heat, hearts, falls, helper, byBait, grows, leaves, cup } = gives ?? {};
    return [beat, heat, hearts, falls, helper, byBait, grows, leaves, cup].some((one) => one);
  });

  it('are one to a rod, and four are from the trials', () => {
    expect(able.map(({ id }) => id).sort()).toEqual(
      [
        'all-thumbs-rod',
        'borrowed-reed-rod',
        'cradlerail-rod',
        'eighth-cup-rod',
        'gullwake-rod',
        'hundredheat-rod',
        'kettle-lid-rod',
        'latelight-rod',
        'manyhands-rod',
        'moonrake-rod',
        'mothwing-rod',
        'not-today-rod',
        'reefheart-rod',
        'snooze-rod',
        'spare-verse-rod',
        'weather-permitting-rod',
      ].sort(),
    );
  });

  it('come out the same for the page and the room', () => {
    for (const id of ['cradlerail-rod', 'hundredheat-rod', 'manyhands-rod']) {
      const gear = gearWith(id, { kept: { ...NOTHING_KEPT, hearts: 3 } });
      for (let seed = 1; seed < 40; seed++) {
        const play = () => startFight(CONTENT, 'tidewarden', gear.stats, seed, gear);
        const { setup, path } = play();
        const { toggles, beats, ...result } = playReel(setup, path, 24);
        // As it comes over the wire.
        const sent: ReelSetup = JSON.parse(JSON.stringify(setup));
        const again = replayReel(sent, play().path, toggles, undefined, undefined, beats);
        expect(again).toEqual(result);
      }
    }
  });

  it('land nothing for whoever does not play', () => {
    const landed = (id: string | undefined, holding: boolean): number => {
      const rod =
        id === undefined ? undefined : gearWith(id, { kept: { ...NOTHING_KEPT, hearts: 3 } });
      let count = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const stats = rodOf(id ?? 'quayside-rod').stats;
        const { setup, path } = startFight(CONTENT, 'tidewarden', stats, seed, rod);
        if (playWithoutSteering(setup, path, holding).outcome === 'landed') count++;
      }
      return count;
    };
    for (const id of ['cradlerail-rod', 'hundredheat-rod', 'manyhands-rod']) {
      for (const holding of [false, true]) expect(landed(id, holding), id).toBeLessThan(20);
    }
  });

  it('never make a rod worse than it was without them', () => {
    for (const { id, gives } of able) {
      const { beat, heat, hearts, falls, helper, byBait, grows, leaves, ...before } = gives ?? {};
      const bare = gearOf({ rod: { ...rodOf(id), gives: before }, enchants: [], charms: [] }, DAY);
      for (const bait of [undefined, ...BAITS]) {
        for (const kept of [NOTHING_KEPT, { hearts: 3, falls: 3, meals: 99, turns: 3 }]) {
          const worn = { rod: rodOf(id), enchants: [], charms: [], kept, ...(bait && { bait }) };
          const now = gearOf(worn, DAY);
          const then = gearOf({ ...worn, rod: { ...rodOf(id), gives: before } }, DAY);
          for (const stat of ['lure', 'luck', 'control', 'calm', 'strength'] as const) {
            expect(now.stats[stat]).toBeGreaterThanOrEqual(then.stats[stat]);
          }
          for (const one of ['coatBoost', 'heavier', 'xp', 'baitKept', 'baitStronger'] as const) {
            expect(now[one]).toBeGreaterThanOrEqual(then[one]);
          }
          expect(now.reel.start).toBeGreaterThanOrEqual(then.reel.start);
          expect(now.shiny).toBe(then.shiny);
          expect(now.blessed).toBe(then.blessed);
        }
      }
      expect(bare.stats).toBeDefined();
    }
  });
});

describe('a gift that follows the bait', () => {
  it('knows what each bait is for', () => {
    const classes = Object.fromEntries(BAITS.map((bait) => [bait.id, baitClassOf(bait)]));
    expect(classes['changeling-grub']).toBe('coat');
    expect(classes['silver-minnow']).toBe('luck');
    expect(classes['dancing-midge']).toBe('lure');
    expect(classes['lead-dough']).toBe('steady');
    expect(classes.lugworm).toBe('plain');
  });

  it('is there with that bait alone', () => {
    const bait = (id: string) => ({
      bait: BAITS.find((one) => one.id === id) as (typeof BAITS)[0],
    });
    expect(gearWith('mothwing-rod').xp).toBe(1);
    expect(gearWith('mothwing-rod', bait('dancing-midge')).xp).toBeCloseTo(1.1);
    expect(gearWith('mothwing-rod', bait('silver-minnow')).heavier).toBeCloseTo(1.2);
    expect(gearWith('mothwing-rod', bait('lead-dough')).reel.start).toBeCloseTo(0.1);
    expect(gearWith('mothwing-rod', bait('dancing-midge')).heavier).toBe(1);
  });
});

describe('what a rod remembers', () => {
  it('saves a heart for each clean catch, up to its most, and loses those it spent', () => {
    const gives = givesOf('manyhands-rod');
    let kept = nothingKept();
    for (let i = 0; i < 5; i++) kept = keptAfterCatch(kept, gives, { clean: true }).kept;
    expect(kept.hearts).toBe(3);
    kept = keptAfterCatch(kept, gives, { clean: false, spent: 2 }).kept;
    expect(kept.hearts).toBe(1);
    expect(keptAfterLoss(kept, gives, 1).hearts).toBe(0);
    expect(gearWith('manyhands-rod', { kept }).reel.hearts).toEqual({ left: 1, back: 0.3 });
  });

  it('counts clean catches alone, and stays full until somebody has come', () => {
    const gives = givesOf('gullwake-rod');
    let now = { kept: nothingKept(), due: false };
    for (let i = 1; i <= 8; i++) {
      now = keptAfterCatch(now.kept, gives, { clean: true });
      expect(now.due).toBe(i === 8);
      now.kept = keptAfterCatch(now.kept, gives, { clean: false }).kept;
    }
    // The bag was full: it is due again with the very next one.
    expect(keptAfterCatch(now.kept, gives, { clean: false }).due).toBe(true);
    expect(turned(now.kept).turns).toBe(0);
  });

  it('is kinder the more fish got away, and forgets it with the next one landed', () => {
    const gives = givesOf('all-thumbs-rod');
    let kept = nothingKept();
    const start = () => gearWith('all-thumbs-rod', { kept }).reel.start;
    expect(start()).toBe(0);
    for (const full of [0.1, 0.2, 0.3, 0.3]) {
      kept = keptAfterLoss(kept, gives);
      expect(start()).toBeCloseTo(full);
    }
    kept = keptAfterCatch(kept, gives, { clean: false }).kept;
    expect(start()).toBe(0);
  });

  it('grows by what it eats', () => {
    const gives = givesOf('reefheart-rod');
    expect(rodGrowth(gives, 0)).toEqual({ step: 0, next: 3 });
    expect(rodGrowth(gives, 3)).toEqual({ step: 1, name: 'A first bud', next: 7 });
    expect(rodGrowth(gives, 25)).toEqual({ step: 3, name: 'In full flower' });
    const luck = (meals: number) =>
      gearWith('reefheart-rod', { kept: { ...NOTHING_KEPT, meals } }).stats.luck;
    expect(luck(2)).toBe(60);
    expect(luck(3)).toBe(64);
    expect(luck(99)).toBe(70);
  });

  it('fills a cup with eight fish, and drinks it with the next one that comes up', () => {
    const gives = givesOf('eighth-cup-rod');
    const heavier = (meals: number) =>
      gearWith('eighth-cup-rod', { kept: { ...NOTHING_KEPT, meals } }).heavier;
    expect([0, 7, 8].map(heavier)).toEqual([1, 1, gives.cup?.heavier]);
    expect([0, 7, 8].map((meals) => isHungry(gives, meals))).toEqual([true, true, false]);
    const after = (meals: number) =>
      keptAfterCatch({ ...NOTHING_KEPT, meals }, gives, { clean: true }).kept.meals;
    expect([0, 7, 8].map(after)).toEqual([0, 7, 0]);
  });

  it('is written down and read again, whatever is in the way', () => {
    const all = new Map([
      ['reefheart-rod', { ...NOTHING_KEPT, meals: 12 }],
      ['manyhands-rod', { ...NOTHING_KEPT, hearts: 2 }],
    ]);
    expect(readKept(writeKept(all))).toEqual(all);
    expect(readKept(['x:-3:1.5:abc']).get('x')).toEqual(NOTHING_KEPT);
    expect(remembers(givesOf('quayside-rod'))).toBe(false);
    expect(readRodRequest({ type: 'feed', fish: 'a' })).toEqual({ type: 'feed', fish: 'a' });
    for (const bad of [null, {}, { type: 'feed' }, { type: 'feed', fish: 'x'.repeat(65) }]) {
      expect(readRodRequest(bad)).toBeUndefined();
    }
  });
});
