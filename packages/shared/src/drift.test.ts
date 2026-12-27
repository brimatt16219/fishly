import { BOATS, DRIFT_SPOTS, LANTERN_DRIFT, WORLD_RULES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { gapBeside, hitchedAt } from './dawdler.ts';
import { DriftWay, driftShare, driftWater, isSlot, lightSpot, slotLight } from './drift.ts';
import { byTheWater, readMidwayRequest } from './index.ts';
import { deckHeight, fitsDeck, toSea } from './sail.ts';

const { jellies, slots, body, people, rack, bell, waters } = LANTERN_DRIFT;
const way = new DriftWay(LANTERN_DRIFT, WORLD_RULES.dayLengthSeconds);
const at = way.at(way.secondsAt(1, 0.4));
const all = () => true;

describe('the way of the Lantern Drift', () => {
  it('is gone by night alone, over midnight', () => {
    expect(driftShare(LANTERN_DRIFT, 12)).toBeUndefined();
    expect(driftShare(LANTERN_DRIFT, 20.4)).toBeUndefined();
    expect(driftShare(LANTERN_DRIFT, 20.5)).toBe(0);
    expect(driftShare(LANTERN_DRIFT, 0)).toBeCloseTo(3.5 / 9);
    expect(driftShare(LANTERN_DRIFT, 5.4)).toBeCloseTo(8.9 / 9);
    expect(driftShare(LANTERN_DRIFT, 5.5)).toBeUndefined();
  });

  it('goes on each night where it stopped, and begins again in the west', () => {
    const from = LANTERN_DRIFT.way[0] ?? [0, 0];
    const first = way.at(way.secondsAt(0, 0));
    expect([first.x, first.z]).toEqual(from);
    for (const night of [0, 1]) {
      const evening = way.at(way.secondsAt(night + 1, 0));
      const dawn = way.at(way.secondsAt(night, 1));
      expect(Math.hypot(evening.x - dawn.x, evening.z - dawn.z)).toBeLessThan(1);
    }
    expect(way.secondsAt(3, 0.5)).toBe(way.secondsAt(0, 0.5));
    expect(way.left(way.secondsAt(2, 0.5))).toBeCloseTo(way.night / 2);
  });

  it('is slow enough for every boat to catch up with, and turns slowly', () => {
    const slowest = Math.min(...BOATS.map(({ speed }) => speed));
    for (let s = 1; s < way.seconds; s++) {
      const [was, now] = [way.at(s - 1), way.at(s)];
      expect(Math.hypot(now.x - was.x, now.z - was.z)).toBeLessThan(slowest * 0.75);
      expect(Math.abs(now.facing - was.facing)).toBeLessThan(0.1);
    }
  });
});

describe('its lights and its waters', () => {
  it('has another water on a light than between them, and none under the boards', () => {
    const water = (x: number, z: number, burns: (light: number) => boolean = all) =>
      driftWater(LANTERN_DRIFT, at, toSea(at, x, z), burns);
    const [jx, jz] = jellies[0] ?? [0, 0];
    expect(water(jx + 0.8, jz)?.habitat).toBe('drift-lights');
    expect(water(jx, jz, () => false)?.habitat).toBe('drift-dark');
    const [sx, sz] = slots[0] ?? [0, 0];
    expect(water(sx, sz)?.habitat).toBe('set-light');
    // A slot that nobody has set a light in is only the dark.
    expect(water(sx, sz, (light) => !isSlot(LANTERN_DRIFT, light))?.habitat).toBe('drift-dark');
    expect(water(0, 0)).toBeNull();
    expect(water(0, waters + 1)).toBeUndefined();
    expect(water(0, waters - 0.2)?.habitat).toBe('drift-dark');
  });

  it('numbers each light once', () => {
    expect(lightSpot(LANTERN_DRIFT, slotLight(LANTERN_DRIFT, 2))).toBe(slots[2]);
    expect(isSlot(LANTERN_DRIFT, jellies.length - 1)).toBe(false);
    expect(lightSpot(LANTERN_DRIFT, jellies.length + slots.length)).toBeUndefined();
  });

  it('has every light within a cast of where one can stand', () => {
    for (const [x, z] of [...jellies, ...slots]) {
      const near = Math.hypot(Math.max(0, Math.abs(x) - 3), Math.max(0, Math.abs(z) - 4.2));
      expect(near).toBeLessThan(10);
    }
  });
});

describe('its raft', () => {
  it('has room to stand by everything on it', () => {
    for (const { x, z, reach } of [rack, bell, ...people]) {
      const stands = [];
      for (let dx = -2; dx <= 2; dx += 0.25) {
        for (let dz = -2; dz <= 2; dz += 0.25) {
          const [sx, sz] = [x + dx, z + dz];
          if (Math.hypot(dx, dz) > reach - 0.4) continue;
          if (deckHeight(body, sx, sz) !== undefined && fitsDeck(body, sx, sz)) stands.push(sx);
        }
      }
      expect(stands.length).toBeGreaterThan(3);
    }
    expect(deckHeight(body, DRIFT_SPOTS.door[0], DRIFT_SPOTS.door[2])).toBeDefined();
    expect(byTheWater(LANTERN_DRIFT, { x: 4, z: 0 })).toBe(true);
    expect(byTheWater(LANTERN_DRIFT, { x: 0, z: 2 })).toBe(false);
  });

  it('has boats lie beside it, and not on it', () => {
    for (const boat of BOATS) {
      LANTERN_DRIFT.hitches.forEach((_, spot) => {
        const lies = hitchedAt(LANTERN_DRIFT, at, boat, spot);
        expect(gapBeside(LANTERN_DRIFT, at, boat, lies), boat.id).toBeGreaterThan(-0.2);
      });
    }
  });

  it('knows what a page may ask', () => {
    expect(readMidwayRequest({ type: 'set-light' })).toEqual({ type: 'set-light' });
  });
});
