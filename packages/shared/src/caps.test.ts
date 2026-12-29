import { CAPS, TOWNSFOLK } from '@fishly/content';
import { SEA_MAP, STEM_DOOR, TOAD_CAPS, TOADSTOOLS_AT } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { capAt, capWater, pressedCaps, stepsDown } from './caps.ts';
import { catchTable } from './catch.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
/** The end of the long jetty of Owlight, which the bog lies on. */
const ashore = { x: 321, z: 195 };
const at = (x: number, z: number) => ({ x: TOADSTOOLS_AT.x + x, z: TOADSTOOLS_AT.z + z });
const bog = { area: 'midway-isles', habitat: 'cap-shade' } as const;

describe('the caps of Toadstools', () => {
  it('go down a step at a time, to the last and no farther, and come up faster', () => {
    const sinks = (ago: number, steps = 0) => stepsDown(CAPS, { steps, sinks: true, ago });
    expect(sinks(0)).toBe(0);
    expect(sinks(CAPS.down - 0.01)).toBe(0);
    expect(sinks(CAPS.down)).toBe(1);
    expect(sinks(CAPS.down * 3.5, 4)).toBe(7);
    expect(sinks(9999)).toBe(CAPS.most);
    const rises = (ago: number, steps: number) => stepsDown(CAPS, { steps, sinks: false, ago });
    expect(rises(CAPS.up * 2, 9)).toBe(7);
    expect(rises(9999, 9)).toBe(0);
    // A page whose clock is a moment ahead of the room's has not gone wrong.
    expect(sinks(-0.5, 3)).toBe(3);
    // At its lowest a cap is still clear of the water.
    expect(CAPS.rest - CAPS.most * CAPS.step).toBeGreaterThan(0.2);
  });

  it('go down only under somebody who has kept still long enough, and not beside them', () => {
    const [cap, other] = CAPS.caps;
    if (!cap || !other) throw new Error('No caps');
    const on = (still: number) => ({ x: cap.x + 1, z: cap.z, still });
    expect([...pressedCaps(CAPS, [on(CAPS.settles - 0.1)])]).toEqual([]);
    expect([...pressedCaps(CAPS, [on(CAPS.settles)])]).toEqual([cap.id]);
    // One who dances about does not wake the other's cap.
    expect([...pressedCaps(CAPS, [on(0), on(60)])]).toEqual([cap.id]);
    expect(capAt(CAPS, cap.x, cap.z)?.id).toBe(cap.id);
    expect(capAt(CAPS, ashore.x, ashore.z)).toBeUndefined();
    // The step on and off does not sink.
    const step = TOAD_CAPS.find(({ sinks }) => !sinks);
    if (!step) throw new Error('No step');
    const foot = at(step.x, step.z + 1);
    expect(capAt(CAPS, foot.x, foot.z)).toBeUndefined();
  });

  it('say what the bog is, and nothing of any other water', () => {
    const under = (steps: number) => capWater(CAPS, bog, steps).habitat;
    expect([0, 4, 5, 11, 12, 14].map(under)).toEqual([
      'cap-shade',
      'cap-shade',
      'half-light',
      'half-light',
      'toad-light',
      'toad-light',
    ]);
    const sea = { area: 'open-sea', habitat: 'channels' } as const;
    expect(capWater(CAPS, sea, 14)).toBe(sea);
  });

  it('bring greater fish the lower they are', () => {
    const living = (habitat: string) =>
      catchTable(CONTENT, {
        area: 'midway-isles',
        habitat,
        time: 'night',
        weather: 'rain',
        season: 'autumn',
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 100 },
      }).map(({ fish }) => fish.id);
    expect(living('cap-shade')).not.toContain('old-sit-still');
    expect(living('half-light')).toContain('fairy-ring-eel');
    expect(living('toad-light')).toEqual(
      expect.arrayContaining(['night-light', 'inkcap-squid', 'old-sit-still']),
    );
  });
});

describe('Toadstools', () => {
  it('is gone round from cap to cap, over every one', () => {
    for (const { id, x, z } of TOAD_CAPS) {
      expect(walk.route(ashore, at(x, z), 0.5, 200), id).toBeDefined();
    }
    // Round without the bank: from the west cap over the back to the near one.
    const west = TOAD_CAPS.find(({ id }) => id === 'west');
    const near = TOAD_CAPS.find(({ id }) => id === 'near');
    if (!west || !near) throw new Error('No caps');
    expect(walk.straight(at(west.x, west.z), at(near.x, near.z))).toBe(false);
    for (const [i, cap] of TOAD_CAPS.entries()) {
      const next = TOAD_CAPS[(i + 1) % TOAD_CAPS.length];
      if (!next) continue;
      const way = walk.route(at(cap.x, cap.z), at(next.x, next.z), 0.25, 14) ?? [];
      const long = way.reduce((sum, spot, k) => {
        const from = k === 0 ? at(cap.x, cap.z) : (way[k - 1] ?? spot);
        return sum + Math.hypot(spot.x - from.x, spot.z - from.z);
      }, 0);
      expect(long, `${cap.id} to ${next.id}`).toBeGreaterThan(0);
      expect(long, `${cap.id} to ${next.id}`).toBeLessThan(11);
    }
  });

  it('lets nobody off a rim into the bog, whatever height a cap is at', () => {
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      for (const far of [0, 2, 3.4]) {
        const spot = at(Math.sin(a) * far - 0.4, Math.cos(a) * far - 0.6);
        if (walk.waterAt(spot.x, spot.z)) {
          expect(walk.route(ashore, spot, 0.5, 200), `${k} ${far}`).toBeUndefined();
        }
      }
    }
    expect(walk.waterAt(...(Object.values(at(-0.4, -0.6)) as [number, number]))).toEqual(bog);
  });

  it('has everybody within reach, and its door from the broad cap alone', () => {
    // Whoever stands on the broad cap has come from the jetty (the test above).
    const cap = TOAD_CAPS.find(({ id }) => id === 'broad');
    if (!cap) throw new Error('No broad cap');
    const broad = at(cap.x, cap.z);
    const near = (x: number, z: number, reach: number) =>
      Array.from({ length: 24 }, (_, k) => ({
        x: x + Math.cos((k * Math.PI) / 12) * (reach - 0.3),
        z: z + Math.sin((k * Math.PI) / 12) * (reach - 0.3),
      })).filter((spot) => walk.fits(spot.x, spot.z) && walk.route(broad, spot, 0.25, 30));
    for (const id of ['aldous', 'croke', 'hopkin', 'hyacinth']) {
      const person = TOWNSFOLK.people.find((one) => one.id === id);
      if (!person) throw new Error(id);
      expect(near(person.x, person.z, person.reach).length, id).toBeGreaterThan(0);
    }
    const door = at(STEM_DOOR.x, STEM_DOOR.z);
    const spots = near(door.x, door.z, 1.7);
    expect(spots.some(({ x, z }) => capAt(CAPS, x, z)?.id === 'broad')).toBe(true);
  });
});
