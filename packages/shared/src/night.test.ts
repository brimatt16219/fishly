import {
  DREAMT,
  HUNTS,
  INSIDE_ROOMS,
  NIGHT,
  NIGHT_DREAMS,
  NIGHT_FISH,
  UNDREAMT,
} from '@fishly/content';
import { CONTENT, NIGHT_SECRETS } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { HuntRun } from './hunt/run.ts';
import { wayOf } from './hunt/way.ts';
import { earnProgress } from './loadout.ts';
import { differentGreat, nightOrder, nightProblem, watchPay } from './night.ts';
import { WalkMap } from './walk.ts';

const [map] = CONTENT.maps;
if (!map) throw new Error('No sea');
const walk = new WalkMap(map);

describe('who may lie down on the pillow', () => {
  const landed = (count: number) =>
    Array.from({ length: count }, (_, i) => ({ hunt: `one-${i}`, landings: 1 }));

  it('is whoever is far enough and has landed enough different ones', () => {
    const had = { hunts: landed(4), bosses: [{ boss: 'ondrath', wins: 2 }] };
    expect(nightProblem(NIGHT, NIGHT.level, had)).toBeUndefined();
    expect(nightProblem(NIGHT, NIGHT.level - 1, had)).toBe('level');
    expect(nightProblem(NIGHT, 200, { ...had, bosses: [] })).toBe('few');
  });

  it('does not count what one only helped with, nor a watch of the night itself', () => {
    const hunts = [
      { hunt: 'yawnshell', landings: 0 },
      { hunt: 'night-watch-1', landings: 9 },
      { hunt: 'bailiff', landings: 3 },
    ];
    expect(differentGreat({ hunts, bosses: [{ boss: 'ondrath', wins: 0 }] })).toBe(1);
    expect(earnProgress({ by: 'hunts', kinds: 6 }, CONTENT, [], { hunts }).have).toBe(1);
  });
});

describe('the order of a week', () => {
  const count = NIGHT_FISH.length;

  it('is two whole watches of different ones, the same for everybody', () => {
    for (let week = 2900; week < 2960; week++) {
      const order = nightOrder(NIGHT, count, week);
      expect(order).toEqual(nightOrder(NIGHT, count, week));
      expect(order.map((watch) => watch.length)).toEqual([NIGHT.watch, NIGHT.watch]);
      expect(new Set(order.flat()).size).toBe(NIGHT.watch * 2);
      for (const watch of order) expect([...watch].sort((a, b) => a - b)).toEqual(watch);
      const sum = (watch: number[] = []) => watch.reduce((all, one) => all + one, 0);
      expect(sum(order[0])).toBeLessThan(sum(order[1]));
    }
  });

  it('changes from week to week', () => {
    const all = Array.from({ length: 20 }, (_, i) => JSON.stringify(nightOrder(NIGHT, count, i)));
    expect(new Set(all).size).toBeGreaterThan(10);
  });
});

it('pays more the farther one is, and never less', () => {
  let before = 0;
  for (const level of [1, 40, 60, 95, 135, 180, 235, 300]) {
    const { coins, xp } = watchPay(NIGHT, level);
    expect(coins).toBeGreaterThanOrEqual(before);
    expect(xp).toBeGreaterThan(0);
    before = coins;
  }
});

describe('what is dreamt', () => {
  it('is every great fish that all pull at together, or it is said why not', () => {
    for (const { id, form } of HUNTS.hunts) {
      if (form !== 'together') continue;
      const isSaid = Object.hasOwn(DREAMT, id) !== Object.hasOwn(UNDREAMT, id);
      expect(isSaid, `${id} needs a line in DREAMT or in UNDREAMT (unquietNight.ts)`).toBe(true);
    }
    expect(NIGHT_FISH.length).toBeGreaterThanOrEqual(NIGHT.watch * NIGHT.watches.length);
    expect(NIGHT.rooms.length * NIGHT.party).toBeGreaterThanOrEqual(20);
  });

  it('stays in the pool, and has its work on the bank where somebody can stand', () => {
    const place = INSIDE_ROOMS.find(({ room }) => room.id === NIGHT.rooms[0])?.sea;
    if (!place) throw new Error('No room');
    for (const hunt of NIGHT_DREAMS[0] ?? []) {
      const way = wayOf(hunt);
      for (let along = 0; along <= way.length; along += 0.5) {
        const at = way.at(along);
        for (const [across, ahead, radius] of hunt.body) {
          const x = at.x + Math.sin(at.heading) * ahead + Math.cos(at.heading) * across;
          const z = at.z + Math.cos(at.heading) * ahead - Math.sin(at.heading) * across;
          const out = Math.hypot(x - place.x, z - place.z) + radius;
          expect(out, `${hunt.id} at ${along}`).toBeLessThan(13);
        }
      }
      const { thing } = hunt;
      const spots =
        thing.kind === 'ropes' ? thing.ropes : thing.kind === 'lamps' ? thing.lamps : [];
      const all = thing.kind === 'crust' ? thing.anvils : spots;
      const reach = 'reach' in thing ? thing.reach : 0;
      for (const [x, z] of all) {
        let stands = 0;
        for (let dx = -2; dx <= 2; dx += 0.25) {
          for (let dz = -2; dz <= 2; dz += 0.25) {
            if (Math.hypot(dx, dz) < reach && walk.fits(x + dx, z + dz)) stands++;
          }
        }
        expect(stands, `${hunt.id} at ${x - place.x} ${z - place.z}`).toBeGreaterThan(10);
      }
    }
  });

  it('can be reached with any rod from every place of the bank', () => {
    const place = INSIDE_ROOMS.find(({ room }) => room.id === NIGHT.rooms[0])?.sea;
    if (!place) throw new Error('No room');
    for (const hunt of NIGHT_DREAMS[0] ?? []) {
      // These go about, and one goes round to them.
      if (['lamps', 'climbs', 'gulps'].includes(hunt.thing.kind)) continue;
      const secret = NIGHT_SECRETS[hunt.id];
      if (!secret) throw new Error(`No secret ${hunt.id}`);
      const moves = CONTENT.fight;
      const run = new HuntRun({
        hunt,
        secret,
        rules: HUNTS,
        moves,
        seed: 1,
        now: 0,
        players: 1,
        kg: 9999,
      });
      for (let i = 0; i < 12; i++) {
        const way = (i / 12) * Math.PI * 2;
        const x = place.x + Math.sin(way) * 13.2;
        const z = place.z + Math.cos(way) * 13.2;
        const { most } = CONTENT.cast.distance;
        expect(run.away(x, z), `${hunt.id} from ${i}`).toBeLessThan(most + hunt.reach);
      }
      expect(run.holds({ strength: 5 })).toBe(true);
    }
  });
});
