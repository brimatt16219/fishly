import { FISH, RARE_WEATHERS, SEA_EVENTS } from '@fishly/content';
import type { BagFish, SeaEventsView } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { SOUND_WORDS } from '../access/soundWords';
import { SKY_SOUNDS } from '../audio/skyRecipes';
import { eventRows, forTheCake, newsSince, nightGoal, readTable, tinyGoal } from './seaEvents';

const { night, cake, tiny } = SEA_EVENTS;
const kindOf = (rarity: string, nth = 0) =>
  FISH.filter((one) => one.rarity === rarity)[nth]?.id ?? '';
const fish = (id: string, fishId: string, more: object = {}): BagFish =>
  ({ id, fishId, favourite: false, ...more }) as BagFish;

const MINUTE = 60_000;
const lights = { slot: 1, step: 0, got: 0, needs: 2, mine: 0 };
const baking = {
  ...{ slot: 1, begins: 0, ends: 20 * MINUTE },
  ...{ kinds: [], mine: 0, had: false, done: false },
};
const fallen = {
  ...{ slot: 2, begins: 0, ends: 16 * MINUTE, id: 'mend', lit: 0, mine: [], had: false },
  parts: [{ x: 1, z: 1 }, { by: 'a' }, {}, {}],
};

describe('the fish for the cake', () => {
  it('is the plainest of a kind that is not in it, and none marked to keep', () => {
    const [plain, other, rare] = [kindOf('common'), kindOf('common', 1), kindOf('rare')];
    const bag = [
      ...[fish('a', rare), fish('b', plain), fish('c', other, { favourite: true })],
      fish('d', kindOf('legendary')),
    ];
    expect(forTheCake(bag, [])?.id).toBe('b');
    expect(forTheCake(bag, [plain])?.id).toBe('a');
    expect(forTheCake(bag, [plain, rare])).toBeUndefined();
  });
});

describe('news', () => {
  const say = (before: SeaEventsView | undefined, after: SeaEventsView) =>
    newsSince(before, after).map(({ words }) => words);

  it('tells whoever comes of all that is on, and says nothing twice', () => {
    const view: SeaEventsView = { now: 0, night: lights, cake: baking, tiny: fallen };
    expect(say(undefined, view)).toHaveLength(3);
    expect(say(view, { ...view, now: 5 })).toEqual([]);
  });

  it('tells of each step, and of a night that was over before one came as nothing', () => {
    const [before, first] = [lights, { ...lights, step: 1 }];
    expect(say({ now: 0, night: before }, { now: 1, night: first })).toEqual([
      night.words.steps[0],
    ]);
    const done = { ...lights, step: night.steps };
    expect(say({ now: 0, night: first }, { now: 1, night: done })).toEqual([night.words.done]);
    expect(say(undefined, { now: 1, night: done })).toEqual([]);
  });

  it('drops what does not hold any more by the time it can be said', () => {
    const [one] = newsSince(undefined, { now: 0, cake: baking });
    expect(one?.on({ now: 1, cake: baking })).toBe(true);
    expect(one?.on({ now: 1, cake: { ...baking, done: true } })).toBe(false);
    expect(one?.on({ now: 1 })).toBe(false);
  });

  it('has a word for every step but the last', () => {
    expect(night.words.steps).toHaveLength(night.steps - 1);
  });
});

describe('the line over the game', () => {
  it('counts the parts, then the fish, then the lamps, and then is quiet', () => {
    expect(tinyGoal(fallen)).toContain('2 of 4');
    const { parts: _, ...up } = fallen;
    expect(tinyGoal({ ...up, mine: ['a'] })).toContain(`1 of ${tiny.asks}`);
    expect(tinyGoal({ ...up, had: true, lit: 3 })).toContain(`3 of ${tiny.lamps}`);
    expect(tinyGoal({ ...up, had: true, lit: tiny.lamps })).toBeUndefined();
    expect(nightGoal(lights)).toContain('2 more fish');
    expect(nightGoal({ ...lights, step: night.steps })).toBeUndefined();
  });

  it('fits on a phone', () => {
    for (const { id } of tiny.festivals) {
      const { parts: _, ...up } = fallen;
      expect((tinyGoal({ ...up, id }) ?? '').length).toBeLessThanOrEqual(56);
    }
  });
});

describe('what is read', () => {
  it('says when the next cake is begun, and what is in this one', () => {
    expect(readTable({ now: 37 * MINUTE })).toContain('in a minute');
    expect(readTable({ now: 0 })).toContain('in 38 minutes');
    expect(readTable({ now: 0, cake: { ...baking, kinds: [kindOf('common')] } })).toContain(
      `1 of ${cake.needs}`,
    );
  });

  it('has a row for each thing that is on', () => {
    const joke = { id: SEA_EVENTS.joke.jokes[0]?.id ?? '', ends: MINUTE };
    expect(eventRows({ now: 0, night: lights, cake: baking, tiny: fallen, joke }, 0)).toHaveLength(
      4,
    );
    expect(eventRows(undefined, 0)).toEqual([]);
  });
});

describe('the rare skies', () => {
  it('have a sound each, and words for it', () => {
    const sounds = RARE_WEATHERS.map((id) => SKY_SOUNDS[id]);
    expect(new Set(sounds).size).toBe(RARE_WEATHERS.length);
    for (const sound of sounds) expect(SOUND_WORDS[sound]).toBeTruthy();
  });
});
