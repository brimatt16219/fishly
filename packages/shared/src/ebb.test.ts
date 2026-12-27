import { EBB } from '@fishly/content';
import { EBB_AT, EBB_HOUSES, EBB_STREET, SEA_MAP } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable } from './catch.ts';
import {
  ebbBells,
  ebbCarries,
  ebbLevel,
  ebbPhase,
  ebbTimes,
  ebbWater,
  ebbWays,
  inEbb,
  isAtRim,
  isEbbDry,
  tubAt,
} from './ebb.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const at = (x: number, z: number) => ({ x: EBB_AT.x + x, z: EBB_AT.z + z });
const quay = at(EBB_STREET.dock.x, EBB_STREET.dock.z);
const both = EBB.stairs.map(({ id }) => id);
const HOURS = Array.from({ length: 24 * 20 }, (_, i) => i / 20);
const water = (habitat: string) => ({ area: EBB.area, habitat });
const [TUB = { x: 0, z: 0 }] = EBB.tubs;

describe('the tide of Ebb Street', () => {
  it('goes out twice a day for four hours, and never jumps', () => {
    expect(HOURS.filter((hour) => ebbPhase(EBB, hour) === 'out').length / 20).toBe(8);
    for (const hour of HOURS) {
      const step = Math.abs(ebbLevel(EBB, hour) - ebbLevel(EBB, (hour + 0.01) % 24));
      expect(step).toBeLessThan(0.04);
    }
    expect(ebbLevel(EBB, 3)).toBe(EBB.brim);
    expect(ebbLevel(EBB, 9)).toBeLessThan(EBB.floor);
  });

  it('says rightly how long it is until the stairs open, and until they shut', () => {
    for (const hour of HOURS) {
      const { opens, shuts } = ebbTimes(EBB, hour);
      const wait = opens || shuts;
      expect(isEbbDry(EBB, hour)).toBe(opens === 0);
      expect(isEbbDry(EBB, (hour + wait - 0.005) % 24), `${hour}`).toBe(opens === 0);
      expect(isEbbDry(EBB, (hour + wait + 0.005) % 24), `${hour}`).toBe(opens !== 0);
    }
  });

  it('rings twice before the sea comes back, while there is still time to come up', () => {
    for (const { comes } of EBB.tides) {
      expect(ebbBells(EBB, comes - 1.01)).toBe(0);
      expect(ebbBells(EBB, comes - 0.99)).toBe(1);
      expect(ebbBells(EBB, comes - 0.2)).toBe(2);
      expect(isEbbDry(EBB, comes)).toBe(true);
    }
    expect(ebbBells(EBB, 15)).toBe(0);
  });

  it('opens its stairs only while it is out', () => {
    const street = at(0, 0.8);
    expect(walk.route(quay, at(-18, 1))).toBeDefined();
    expect(walk.with(ebbWays(EBB, 15)).route(quay, street, 0.5)).toBeUndefined();
    for (const id of both) expect(walk.with([id]).route(quay, street), id).toBeDefined();
    expect(ebbWays(EBB, 9)).toEqual(both);
    // To each of the doors, too.
    for (const { x } of [...EBB_HOUSES, { x: 2.1 }]) {
      expect(walk.with(both).route(quay, at(x, -7.5), 0.6), `${x}`).toBeDefined();
    }
  });

  it('sets down whoever it reaches at the head of a stair, with a way out', () => {
    for (const spot of [at(-10, 0), at(12, -5), at(0, 7), at(-13, 1), at(13, 1)]) {
      expect(inEbb(EBB, spot.x, spot.z)).toBe(true);
      expect(ebbCarries(EBB, spot, 9)).toBeUndefined();
      const to = ebbCarries(EBB, spot, 12) ?? { x: 0, z: 0 };
      expect(walk.fits(to.x, to.z)).toBe(true);
      expect(walk.route(to, quay)).toBeDefined();
      expect(ebbCarries(EBB, to, 12)).toBeUndefined();
    }
  });

  it('is one water while it is in, another while it turns, and at its lowest tubs and a pool', () => {
    const now = (habitat: string, hour: number, where = at(0, 0.8), taken: number[] = []) =>
      ebbWater(EBB, water(habitat), where, hour, taken)?.habitat;
    expect(now('street-high', 15)).toBe('street-high');
    expect(now('kept-tub', 15, TUB)).toBe('street-high');
    expect(now('gate-pool', 6.4)).toBe('turning-tide');
    expect(now('street-high', 11.6)).toBe('turning-tide');
    expect(now('street-high', 9)).toBeUndefined();
    expect(now('gate-pool', 9)).toBe('gate-pool');
    expect(now('cellar-tide', 9)).toBe('cellar-tide');
    expect(now('kept-tub', 9, TUB)).toBe('kept-tub');
    expect(now('kept-tub', 9, TUB, [0])).toBeUndefined();
    expect(now('kept-tub', 9, TUB, [1, 2])).toBe('kept-tub');
  });

  it('knows who stands against a tub and throws past it', () => {
    const [tub] = EBB.tubs;
    if (!tub) throw new Error('No tub');
    const { x, z } = tub;
    expect(isAtRim(EBB, { x, z: z + 1.8 }, { x, z: z - 1.5 })).toBe(true);
    expect(isAtRim(EBB, { x, z: z + 1.8 }, { x, z: z - 0.8 })).toBe(false);
    expect(isAtRim(EBB, { x, z: z + 4 }, { x, z: z - 3 })).toBe(false);
  });

  it('has a tub on the map wherever it says so, within a cast of the street', () => {
    EBB.tubs.forEach(({ x, z }, i) => {
      expect(tubAt(EBB, x, z)).toBe(i);
      expect(walk.waterAt(x, z), `tub ${i}`).toEqual(water('kept-tub'));
      expect(walk.with(both).castReaches(x, EBB_AT.z + 0.8, x, z), `tub ${i}`).toBe(true);
    });
  });

  it('has a Common in each of its waters', () => {
    for (const habitat of ['street-high', 'turning-tide', 'gate-pool', 'kept-tub', 'cellar-tide']) {
      const fish = catchTable(CONTENT, {
        ...water(habitat),
        time: 'day',
        weather: 'clear',
        season: 'summer',
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 600 },
      });
      expect(
        fish.some((one) => one.fish.rarity === 'common'),
        habitat,
      ).toBe(true);
    }
  });
});
