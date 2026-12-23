import { HOLD_HATCH, OFF_CHART, SEA, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable } from './catch.ts';
import { placeAt } from './chart.ts';
import { HOLD_AT, insideOf, isIndoors } from './hall.ts';
import { chestWithKey, holdWater } from './hold.ts';
import { readIsleRequest } from './isles.ts';
import { WalkMap } from './walk.ts';

const { hold } = CONTENT;

describe('the Low Hold', () => {
  const walk = new WalkMap(SEA_MAP);

  it('is a floor of its own beyond the sea, on no chart', () => {
    expect(OFF_CHART.find(({ id }) => id === 'low-hold')).toMatchObject(HOLD_AT);
    expect(HOLD_AT.z).toBeGreaterThan(SEA.reach);
    const { entrance, ladder, out } = hold;
    for (const spot of [entrance, ladder, HOLD_HATCH]) {
      expect(insideOf(spot.x, spot.z)).toBe('hold');
    }
    expect(isIndoors(entrance.z)).toBe(false);
    expect(placeAt(SEA, entrance.x, entrance.z)).toBeUndefined();
    expect(insideOf(out.x, out.z)).toBeUndefined();
    expect(placeAt(SEA, out.x, out.z)?.id).toBe('brokenback-reef');
  });

  it('can be stood in, fished in and left, and nobody walks out of it', () => {
    const { entrance, ladder } = hold;
    expect(walk.fits(entrance.x, entrance.z)).toBe(true);
    expect(walk.waterAt(HOLD_AT.x, HOLD_AT.z - 2)).toEqual({
      area: hold.area,
      habitat: hold.habitat,
    });
    for (const x of [-8, -5, 0, 4, 7.4]) {
      const spot = { x: HOLD_AT.x + x, z: HOLD_AT.z + 2.4 };
      expect(walk.route(spot, entrance), `${x}`).toBeDefined();
    }
    for (const [x, z] of [
      [0, -3],
      [0, 8],
      [-12, 3],
      [12, 3],
    ] as const) {
      expect(walk.route(entrance, { x: HOLD_AT.x + x, z: HOLD_AT.z + z })).toBeUndefined();
    }
    expect(Math.hypot(entrance.x - ladder.x, entrance.z - ladder.z)).toBeLessThan(ladder.reach);
  });

  it('has a hatch that can be walked to and come out by', () => {
    const hatch = CONTENT.hidden.find(({ id }) => id === hold.hidden);
    const dock = CONTENT.boatDocks.find(({ name }) => name === 'Brokenback Reef');
    if (!hatch || !dock) throw new Error('No hatch or no dock');
    expect(walk.fits(hold.out.x, hold.out.z)).toBe(true);
    expect(walk.route(dock, hold.out)).toBeDefined();
    expect(Math.hypot(hold.out.x - hatch.x, hold.out.z - hatch.z)).toBeLessThan(hatch.reach);
  });

  it('is two waters, by whether a lamp is lit, with fish that come only to the one or the other', () => {
    const water = { area: hold.area, habitat: hold.habitat };
    expect(holdWater(hold, water, true).habitat).toBe(hold.lit);
    expect(holdWater(hold, water, false).habitat).toBe(hold.dark);
    const sea = { area: 'open-sea', habitat: 'reef' };
    expect(holdWater(hold, sea, true)).toBe(sea);
    const fish = (habitat: string) =>
      catchTable(CONTENT, {
        area: hold.area,
        habitat,
        time: 'night',
        weather: 'clear',
        season: 'summer',
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 1000 },
      }).map(({ fish: { id } }) => id);
    const [lit, dark] = [fish(hold.lit), fish(hold.dark)];
    expect(lit.filter((id) => !dark.includes(id)).length).toBeGreaterThan(1);
    expect(dark.filter((id) => !lit.includes(id)).length).toBeGreaterThan(1);
  });

  it('has its key in the first, the second or the third chest, by who digs, and always the same', () => {
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < 3000; i++) {
      const at = chestWithKey(hold, `player-${i}`);
      expect(chestWithKey(hold, `player-${i}`)).toBe(at);
      counts[at] = (counts[at] ?? 0) + 1;
    }
    expect(counts[0]).toBe(0);
    for (const count of counts.slice(1)) expect(count).toBeGreaterThan(800);
    expect(counts).toHaveLength(hold.sure + 1);
  });

  it('is asked for in these ways only', () => {
    expect(readIsleRequest({ type: 'climb', extra: 1 })).toEqual({ type: 'climb' });
    expect(readIsleRequest({ type: 'lamp', lit: false })).toEqual({ type: 'lamp', lit: false });
    for (const wrong of [{ type: 'lamp' }, { type: 'lamp', lit: 'yes' }, { type: 'hold' }]) {
      expect(readIsleRequest(wrong)).toBeUndefined();
    }
  });
});
