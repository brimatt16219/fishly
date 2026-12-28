import { FISH, SEA_EVENTS, SEA_MAP } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { readMidwayRequest } from './midway.ts';
import {
  bakes,
  cakeShare,
  comingAt,
  isLightsHour,
  keepsFair,
  nightShare,
  readEvents,
  stepNeeds,
  tinyAt,
  writeEvents,
} from './seaEvents.ts';
import { WalkMap } from './walk.ts';

const { night, cake, tiny, joke, beside } = SEA_EVENTS;

describe('when they come', () => {
  it('has one in each round, for as long as it lasts', () => {
    const round = { every: 100, after: 30, lasts: 20 };
    expect(comingAt(round, 29_999)).toBeUndefined();
    expect(comingAt(round, 30_000)).toEqual({ slot: 0, begins: 30_000, ends: 50_000 });
    expect(comingAt(round, 50_000)).toBeUndefined();
    expect(comingAt(round, 130_000)?.slot).toBe(1);
  });

  it('has every tiny festival in turn, and the cake never at the same time as one', () => {
    const seen = new Set<string>();
    for (let at = 0; at < 2 * cake.round.every; at += 30) {
      const now = tinyAt(tiny, at * 1000);
      if (now) seen.add(now.festival.id);
      if (now) expect(comingAt(cake.round, at * 1000)).toBeUndefined();
    }
    expect([...seen].sort()).toEqual(tiny.festivals.map(({ id }) => id).sort());
  });

  it('has the lights over midnight', () => {
    expect([19.9, 20, 23, 0, 4, 4.5, 12].map((hour) => isLightsHour(night, hour))).toEqual([
      ...[false, true, true, true, true, false, false],
    ]);
  });
});

describe('what they take', () => {
  it('asks one alone for few enough, and many for no more than a crowd lands', () => {
    expect(stepNeeds(night, 0)).toBe(night.needs.least);
    expect(stepNeeds(night, 1)).toBe(night.needs.least);
    expect(stepNeeds(night, 3)).toBe(night.needs.least + 2 * night.needs.each);
    expect(stepNeeds(night, 100)).toBe(night.needs.most);
    // A night is some eight minutes long, and one alone lands a fish in half a minute or so.
    expect(night.steps * night.needs.least).toBeLessThanOrEqual(12);
    expect(nightShare(night, 0)).toBe(0);
    expect(nightShare(night, night.whole * 3)).toBe(1);
  });

  it('lets one alone fill the cake in less than half its time, and not at once', () => {
    expect(cakeShare(cake, 0, 0)).toBeLessThan(cake.needs);
    expect(cakeShare(cake, 0, cake.round.lasts * 500)).toBeGreaterThanOrEqual(cake.needs);
    expect(FISH.filter(({ rarity }) => rarity === 'common').length).toBeGreaterThan(cake.needs);
  });

  it('bakes plain fish of a new kind that is not marked as one to keep', () => {
    const fish = { id: 'a', fishId: 'dace', favourite: false } as Parameters<typeof bakes>[2];
    expect(bakes(cake, [], fish, 'common')).toBe(true);
    expect(bakes(cake, ['dace'], fish, 'common')).toBe(false);
    expect(bakes(cake, [], fish, 'legendary')).toBe(false);
    expect(bakes(cake, [], fish, undefined)).toBe(false);
    expect(bakes(cake, [], { ...fish, favourite: true }, 'common')).toBe(false);
  });

  it('counts by weight or by kind', () => {
    const fish = { fishId: 'dace', grams: 250 };
    expect(keepsFair({}, ['dace'], fish)).toBe(true);
    expect(keepsFair({ under: 250 }, [], fish)).toBe(false);
    expect(keepsFair({ under: 251 }, [], fish)).toBe(true);
    expect(keepsFair({ kinds: true }, ['dace'], fish)).toBe(false);
  });

  it('stays small: no luck near the limit, and less than a fifth of an hour for all of an hour', () => {
    for (const { luck } of joke.jokes) expect(luck).toBeLessThanOrEqual(1.5);
    expect(beside.xp).toBeLessThanOrEqual(1.05);
    const hour = 3600;
    const all =
      (night.pay * hour) / night.every +
      (cake.pay * hour) / cake.round.every +
      (tiny.pay * hour) / tiny.round.every;
    expect(all).toBeLessThan(0.2);
  });
});

describe('where they are', () => {
  it('stands every pole, part and the table where one can walk up to it', () => {
    const walk = new WalkMap(SEA_MAP);
    const spots = tiny.festivals.flatMap(({ pole, broken }) => [pole, ...(broken?.parts ?? [])]);
    for (const { x, z } of [...spots, cake.table]) {
      const isNear = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some((turn) =>
        walk.fits(x + Math.sin(turn) * 1.7, z + Math.cos(turn) * 1.7, 0),
      );
      expect(isNear, `${x}, ${z}`).toBe(true);
    }
  });
});

describe('what a record and a page say', () => {
  it('reads what it wrote, and nothing else', () => {
    const done = {
      night: { slot: 12, fish: ['dace', 'dace'], paid: false },
      cake: { slot: 3, fish: [], paid: true },
    };
    expect(readEvents({ found: writeEvents(done) })).toEqual(done);
    expect(readEvents({ found: ['what', 'night:x:0:a', 'joke:1:1:'] })).toEqual({});
    expect(readEvents(undefined)).toEqual({});
  });

  it('gives nothing for a request that makes no sense', () => {
    expect(readMidwayRequest({ type: 'slice', item: 'x' })).toEqual({ type: 'slice' });
    expect(readMidwayRequest({ type: 'mend' })).toEqual({ type: 'mend' });
    for (const item of [undefined, 4, '', 'a b', {}, ['a']]) {
      expect(readMidwayRequest({ type: 'bake', item })).toBeUndefined();
    }
  });
});
