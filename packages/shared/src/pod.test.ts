import { BOATS, POD, RAFTMARKET, SEA, SEA_MARKS_RULES, SWALLOW } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable } from './catch.ts';
import { PodRoad } from './pod.ts';
import { SwallowRoad } from './swallow.ts';
import { WalkMap } from './walk.ts';

const [map] = CONTENT.maps;
if (!map) throw new Error('No sea');
const walk = new WalkMap(map);
const road = new PodRoad(POD, SWALLOW);
const crossings = POD.roads.map((_, crossing) => crossing);
/** Half the length of the largest, and a little water. */
const ROOM = 7;

describe('the travelling whales', () => {
  it('keep to the open sea, clear of every place, mark, mooring and berth', () => {
    const places = [...SEA.places, ...SEA.keptClear, ...SEA_MARKS_RULES.marks];
    const berths = RAFTMARKET.berths;
    for (const crossing of crossings) {
      for (let into = 0; into < road.takes; into += 5) {
        const now = road.at(road.into(crossing, into));
        expect(now?.crossing).toBe(crossing);
        for (const { x, z } of now ? road.whales(now) : []) {
          const spot = `${crossing} at ${into}: ${x.toFixed()} ${z.toFixed()}`;
          expect(walk.waterAt(x, z)?.area, spot).toBe('open-sea');
          for (const place of places) {
            const radius = 'radius' in place ? place.radius : 0;
            const away = Math.hypot(place.x - x, place.z - z) - radius;
            expect(away, `${spot} by ${place.x} ${place.z}`).toBeGreaterThan(ROOM);
          }
          for (const berth of berths) {
            const away = Math.hypot(berth.x - x, berth.z - z) - RAFTMARKET.radius;
            expect(away, `${spot} by a berth`).toBeGreaterThan(ROOM);
          }
          for (const { x: mx, z: mz } of CONTENT.boatDocks.flatMap(({ moorings }) => moorings)) {
            expect(Math.hypot(mx - x, mz - z), `${spot} by a mooring`).toBeGreaterThan(20);
          }
        }
      }
    }
  });

  it('go slower than any boat, and never jump', () => {
    const slowest = Math.min(...BOATS.map(({ speed }) => speed));
    for (const crossing of crossings) {
      for (let into = 0; into < road.takes - 1; into += 3) {
        const [a, b] = [0, 1].map((s) => road.at(road.into(crossing, into + s)));
        if (!a || !b) throw new Error('They are gone');
        const [from, to] = [road.whales(a), road.whales(b)];
        expect(b.metres - a.metres).toBeLessThan(slowest);
        from.forEach((at, i) => {
          const on = to[i];
          // One on the outside of a bend goes a little faster than the first.
          if (on) expect(Math.hypot(on.x - at.x, on.z - at.z)).toBeLessThan(slowest * 1.6);
        });
      }
    }
  });

  it('lie beside their aunt at every full hour, clear of her, and over her as she swims', () => {
    const aunt = new SwallowRoad(SWALLOW);
    expect(road.seconds % aunt.seconds).toBe(0);
    for (const crossing of crossings) {
      for (let into = 0; into < road.takes; into += 5) {
        const seconds = road.into(crossing, into);
        const now = road.at(seconds);
        const her = aunt.at(seconds % aunt.seconds);
        if (now?.phase === 'rests') expect(her.phase, `${crossing} ${into}`).not.toBe('under');
        if (
          now?.phase === 'along' &&
          into > POD.comes + SWALLOW.up + 30 &&
          into < POD.comes + SWALLOW.up + SWALLOW.under
        ) {
          expect(['under', 'rising', 'sinking']).toContain(her.phase);
        }
        if (!now || her.phase === 'under') continue;
        for (const { x, z } of road.whales(now)) {
          expect(Math.hypot(her.x - x, her.z - z), `${crossing} ${into}`).toBeGreaterThan(
            SWALLOW.radius,
          );
          if (now.phase === 'rests') expect(Math.hypot(her.x - x, her.z - z)).toBeLessThan(80);
        }
      }
    }
  });

  it('are away for the rest of the hour', () => {
    const gone = road.into(1, road.takes + 1);
    expect(road.at(gone)).toBeUndefined();
    expect(road.away(gone, 0, 0)).toBeUndefined();
    expect(road.inWake(gone, 0, 0)).toBe(false);
  });

  it('leave a wake behind them and nowhere else', () => {
    const seconds = road.into(0, 200);
    const now = road.at(seconds);
    if (!now) throw new Error('They are gone');
    const behind = road.spot(0, now.metres - 40);
    expect(road.inWake(seconds, behind.x, behind.z)).toBe(true);
    const ahead = road.spot(0, now.metres + 30);
    expect(road.inWake(seconds, ahead.x, ahead.z)).toBe(false);
    const past = road.spot(0, now.metres - 260);
    expect(road.inWake(seconds, past.x, past.z)).toBe(false);
  });

  it('bring fish of their own, seldom, which bite nowhere else', () => {
    const conditions: CatchConditions = {
      area: 'open-sea',
      habitat: 'deep',
      time: 'day',
      weather: 'clear',
      season: 'summer',
      rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 5000 },
    };
    const own = (table: ReturnType<typeof catchTable>) =>
      table.filter(({ fish }) => POD.fish.includes(fish.id));
    expect(own(catchTable(CONTENT, conditions))).toHaveLength(0);
    const found = own(catchTable(CONTENT, { ...conditions, visitors: POD.fish }));
    expect(found).toHaveLength(POD.fish.length);
    for (const { fish, chance } of found) {
      expect(chance, fish.id).toBeGreaterThan(0);
      expect(chance, fish.id).toBeLessThanOrEqual(CONTENT.strayOdds[fish.rarity] ?? 0);
    }
  });
});
