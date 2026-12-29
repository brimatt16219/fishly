import { SEA, SEA_MARKS_RULES, STRAYS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable } from './catch.ts';
import { luckMultiplier } from './luck.ts';
import { strayAt, strayOver } from './strays.ts';
import { WalkMap } from './walk.ts';

const [map] = CONTENT.maps;
if (!map) throw new Error('No sea');
const walk = new WalkMap(map);
const DAY = 86_400;

describe('the stray weathers', () => {
  it('keep to the open sea, clear of every place, mark and hunt', () => {
    const places = [...SEA.places, ...SEA.keptClear, ...SEA_MARKS_RULES.marks];
    for (const stray of STRAYS.weathers) {
      for (let at = 0; at < DAY; at += 20) {
        const { x, z } = strayAt(STRAYS, stray, 1.7e9 + at);
        expect(walk.waterAt(x, z)?.area, `${stray.id} ${x} ${z}`).toBe('open-sea');
        for (const place of places) {
          const radius = 'radius' in place ? place.radius : 0;
          const away = Math.hypot(place.x - x, place.z - z) - radius;
          expect(away, `${stray.id} ${place.x} ${place.z}`).toBeGreaterThan(STRAYS.radius);
        }
      }
    }
  }, 60_000);

  it('go the same way for everybody, slower than any boat, and never jump', () => {
    for (const stray of STRAYS.weathers) {
      for (let at = 0; at < DAY; at += 60) {
        const [a, b] = [strayAt(STRAYS, stray, at), strayAt(STRAYS, stray, at + 1)];
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThanOrEqual(STRAYS.speed + 0.001);
        // Two may cross, and then the first of the list has the say.
        expect(strayOver(STRAYS, a.x + 3, a.z, at)).toBeDefined();
        expect(strayOver(STRAYS, a.x + STRAYS.radius + 1, a.z, at)).not.toBe(stray);
      }
    }
  });

  it('bring two fish of their own, seldom, and take the room from the Common ones alone', () => {
    for (const stray of STRAYS.weathers) {
      const conditions: CatchConditions = {
        area: 'open-sea',
        habitat: 'deep',
        time: 'day',
        weather: 'clear',
        season: 'summer',
        borrowed: stray.lends,
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 5000 },
      };
      const plain = catchTable(CONTENT, conditions);
      const under = catchTable(CONTENT, { ...conditions, visitors: stray.fish });
      const own = under.filter(({ fish }) => stray.fish.includes(fish.id));
      expect(own).toHaveLength(2);
      for (const { fish, chance } of own) {
        // It likes its own weather, and has a favourite bait besides.
        const most = CONTENT.strayOdds[fish.rarity] ?? 0;
        expect(chance).toBeLessThanOrEqual(most);
        expect(chance).toBeGreaterThan(most / 3);
      }
      for (const { fish, chance } of plain) {
        const now = under.find((one) => one.fish === fish)?.chance ?? 0;
        if (fish.rarity === 'common') expect(now).toBeLessThan(chance);
        else expect(now).toBeCloseTo(chance, 8);
      }
    }
  });

  it('bring no luck, so the cap on it holds under them as anywhere', () => {
    for (const stray of STRAYS.weathers) {
      expect(Object.keys(stray.lends).every((key) => key === 'weather' || key === 'season')).toBe(
        true,
      );
    }
    const { rules } = CONTENT;
    expect(luckMultiplier(0, 50, rules)).toBe(luckMultiplier(0, 2, rules));
  });
});
