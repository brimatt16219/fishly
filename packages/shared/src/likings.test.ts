import type { RarityId } from '@fishly/content';
import { CONTENT, type Content, SEASONS } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable } from './catch.ts';
import { likesNow } from './likings.ts';
import { RIDDLE_KINDS, riddleKey, riddleOf } from './riddle.ts';
import { DAY_PARTS, hoursIn } from './time.ts';
import { weatherShares } from './weather.ts';

/** The game data with none of the even likings, as it was before there were any. */
const BEFORE: Content = {
  ...CONTENT,
  secrets: Object.fromEntries(
    Object.entries(CONTENT.secrets).map(([id, { even = [], ...secret }]) => {
      const prefers = { ...secret.prefers };
      for (const liking of even) delete prefers[liking];
      return [id, { ...secret, prefers }];
    }),
  ),
};

const ROD = { lure: 0, luck: 0, control: 0, calm: 0, strength: 1e9 };

type Moment = Pick<CatchConditions, 'time' | 'weather' | 'season'> & { share: number };
/** Every moment there is, with how much of all time it is. */
const MOMENTS: Moment[] = DAY_PARTS.flatMap(({ id: time }) => {
  const half = time === 'dawn' || time === 'day' ? 'day' : 'night';
  return [...weatherShares(CONTENT)[half]].flatMap(([weather, often]) =>
    SEASONS.map((season) => ({
      time,
      weather,
      season,
      share: (hoursIn(time) / 24) * (often / SEASONS.length),
    })),
  );
});

const WATERS = CONTENT.areas
  .filter(
    ({ id }) =>
      !['great-fish', 'wayfarers', 'high-days'].includes(id) &&
      CONTENT.fish.some(({ area }) => area === id),
  )
  .flatMap(({ id: area, habitats }) => habitats.map(({ id }) => ({ area, habitat: id })));

describe('what a fish likes', () => {
  it('has a weather for every moment, and all of them together are all of time', () => {
    expect(MOMENTS.reduce((sum, { share }) => sum + share, 0)).toBeCloseTo(1, 9);
  });

  it('leaves every rarity of every water as likely over the days as it was, luck or none', () => {
    for (const water of WATERS) {
      for (const luck of [0, 80]) {
        const over = (content: Content): Map<RarityId, number> => {
          const sums = new Map<RarityId, number>();
          for (const { share, ...now } of MOMENTS) {
            const rod = { ...ROD, luck };
            const cast = { ...water, ...now, rod, past: true, poured: 9, fruit: 'apple' } as const;
            for (const { fish, chance } of catchTable(content, cast)) {
              sums.set(fish.rarity, (sums.get(fish.rarity) ?? 0) + chance * share);
            }
          }
          return sums;
        };
        const now = over(CONTENT);
        for (const [rarity, before] of over(BEFORE)) {
          const change = (now.get(rarity) ?? 0) / before - 1;
          // A tenth for the bells that ring for two minutes, where little is Common under much luck.
          const most = water.habitat === 'second-bell' && luck > 0 ? 0.1 : 0.05;
          expect(Math.abs(change), `${rarity} of ${water.habitat}`).toBeLessThan(most);
        }
      }
    }
  }, 60_000);

  it('makes nobody with another fish in mind wait: only the plain ones make room', () => {
    // At the old quay only Common fish came to like an hour, so all others bite as ever, always.
    for (const { share: _, ...now } of MOMENTS) {
      for (const habitat of ['harbour', 'rocks', 'shallows']) {
        const cast = { area: 'lanternquay', habitat, rod: ROD, ...now } as const;
        const before = catchTable(BEFORE, cast);
        for (const { fish, chance } of catchTable(CONTENT, cast)) {
          if (fish.rarity === 'common') continue;
          expect(chance).toBeCloseTo(before.find((one) => one.fish.id === fish.id)?.chance ?? 0, 9);
        }
      }
    }
  });

  it('brings a fish about twice as often in its hour as out of it', () => {
    const fish = { id: 'pier-darter' };
    const at = (time: Moment['time']) =>
      likesNow(CONTENT, fish, { time, weather: 'clear', season: 'spring' });
    expect(at('day')).toBeGreaterThan(1);
    expect(at('night')).toBeLessThan(1);
    expect(at('day') / at('night')).toBeCloseTo(2, 9);
    // Under a sky that nobody saw, a liking for a weather does not count.
    const crab = { id: 'bollard-crab' };
    const sky = { time: 'day', weather: 'clear', season: 'spring' } as const;
    expect(likesNow(CONTENT, crab, sky)).toBeLessThan(1);
    expect(likesNow(CONTENT, crab, { ...sky, skyless: true })).toBe(1);
  });

  it('has words of its own for every choice that a fish makes', () => {
    for (const [id, { prefers }] of Object.entries(CONTENT.secrets)) {
      for (const liking of RIDDLE_KINDS) {
        const wish = prefers[liking];
        if (wish) expect(CONTENT.riddles[liking], id).toHaveProperty([riddleKey(liking, wish)]);
      }
      expect(riddleOf(CONTENT, { prefers }).length, id).toBeLessThan(150);
    }
    expect(riddleOf(CONTENT, { prefers: { bait: ['lugworm'] } })).toBe(CONTENT.riddles.none);
  });
});
