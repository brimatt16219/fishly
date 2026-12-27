import {
  BOAT_DOCKS,
  BOATS,
  FISH,
  HIDDEN_PLACES,
  QUESTS,
  SEA,
  SEA_MAP,
  SHOPS,
  TOWNSFOLK,
} from '@fishly/content';
import { ISLETS } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { chooseMooring, moored, SeaMap } from './sail.ts';
import { WalkMap } from './walk.ts';

/** Lashings: a town made of wrecks, walked all round and up and down, with nobody shut in and nothing in the way. */
const place = SEA.places.find(({ id }) => id === 'lashings');
if (!place) throw new Error('No Lashings');
const walk = new WalkMap(SEA_MAP);
const local = ({ x, z }: { x: number; z: number }): string =>
  `${Math.round(x - place.x)}, ${Math.round(z - place.z)}`;
/** A spot so far from the middle of the town, in the direction of an angle. */
const polar = (angle: number, out: number) => ({
  x: place.x + out * Math.sin((angle * Math.PI) / 180),
  z: place.z + out * Math.cos((angle * Math.PI) / 180),
});
const PIER = polar(45, 52);
const SHIPS = [75, 105, 135, 165, 195, 225, 255, 285, 315, 345, 15];
/** Before the gates of a ship of the ring, in the middle of her. */
const waist = (angle: number) => polar(angle, 29);

/** Every spot one can walk to from another, on a grid. */
function reached(from: { x: number; z: number }, grid = 0.4, most = 120): Set<string> {
  const seen = new Set(['0 0']);
  const open: [number, number][] = [[0, 0]];
  for (let next = open.pop(); next; next = open.pop()) {
    const [i, j] = next;
    const here = { x: from.x + i * grid, z: from.z + j * grid };
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const key = `${i + di} ${j + dj}`;
      if (seen.has(key)) continue;
      const to = { x: here.x + di * grid, z: here.z + dj * grid };
      if (Math.hypot(to.x - from.x, to.z - from.z) > most * 1.6) continue;
      if (!walk.fits(to.x, to.z) || walk.crossesWall(here.x, here.z, to.x, to.z)) continue;
      seen.add(key);
      open.push([i + di, j + dj]);
    }
  }
  return seen;
}
const GRID = 0.4;
const all = reached(PIER, GRID);
/** Whether somebody from the pier gets to within a step of a spot. */
const gets = ({ x, z }: { x: number; z: number }, near: number): boolean => {
  const [i, j] = [(x - PIER.x) / GRID, (z - PIER.z) / GRID];
  const far = Math.ceil(near / GRID);
  for (let a = Math.floor(i) - far; a <= Math.ceil(i) + far; a++) {
    for (let b = Math.floor(j) - far; b <= Math.ceil(j) + far; b++) {
      if (Math.hypot(a - i, b - j) * GRID <= near && all.has(`${a} ${b}`)) return true;
    }
  }
  return false;
};

describe('the ring of Lashings', () => {
  it('is walked from the pier up the ramps and all the way round, bridge by bridge', () => {
    let from = PIER;
    for (const angle of SHIPS) {
      const to = waist(angle);
      expect(walk.route(from, to, 0.4, 90), `${angle}`).toBeDefined();
      from = to;
    }
    expect(walk.route(from, PIER, 0.4, 90)).toBeDefined();
  });

  it('can be left again from wherever one gets to', () => {
    // Every step goes both ways, so whoever was let in is let out; what is left is ground nobody comes to.
    const parts = ISLETS.filter(({ part }) => part?.of === place.id);
    const lost: string[] = [];
    for (const { walkways } of parts) {
      for (const { x, z, model } of walkways) {
        // The rooms of a sawn stern are looked into, and never walked in.
        if (model === 'hull-cutaway') continue;
        if (!gets({ x, z }, 2.6)) lost.push(`${model} ${local({ x, z })}`);
      }
    }
    expect(lost).toEqual([]);
  });

  it('has a stair to every stern deck, the lookout, both ends of the Low Row and the bell', () => {
    for (const angle of [135, 165, 195, 255, 285, 315]) {
      expect(gets(polar(angle, 39), 1.2), `the stern at ${angle}`).toBe(true);
    }
    expect(gets(polar(225, 54), 0.8), 'the lookout').toBe(true);
    expect(gets(polar(114, 45), 0.8), 'the raft').toBe(true);
    // The bell, at the end of the thirteenth ship.
    expect(gets({ x: place.x - 32.4, z: place.z + 92 }, 1.4), 'the bell').toBe(true);
  });

  it('has everybody and everything in it where one can come up to it', () => {
    const near = ({ x, z }: { x: number; z: number }) =>
      Math.hypot(x - place.x, z - place.z) < place.radius;
    const folk = TOWNSFOLK.people.filter(near);
    expect(folk).toHaveLength(11);
    for (const person of folk) expect(gets(person, person.reach * 0.8), person.id).toBe(true);
    for (const shop of SHOPS.merchants.filter(near)) expect(gets(shop, 0.6)).toBe(true);
    // What lies within it is on floors of its own (`insides.test.ts`).
    const hidden = HIDDEN_PLACES.filter((spot) => spot.island === place.id && near(spot));
    expect(hidden).toHaveLength(5);
    for (const spot of hidden) expect(gets(spot, spot.reach * 0.7), spot.id).toBe(true);
    const corks = QUESTS.find(({ id }) => id === 'three-corks')?.steps[0]?.task;
    if (corks?.by !== 'find') throw new Error('No corks');
    for (const spot of corks.spots) expect(gets(spot, corks.reach * 0.7), spot.id).toBe(true);
  });

  it('keeps people out of the rooms of the sawn sterns and off the third gangway', () => {
    for (const angle of [75, 105, 15, 345]) expect(gets(polar(angle, 39.6), 0.3)).toBe(false);
    expect(gets(polar(225, 16.6), 0.3)).toBe(false);
  });
});

describe('the water of Lashings', () => {
  it('is the Dregs all round and the Drop within the ring', () => {
    for (const [angle, out, habitat] of [
      [45, 70, 'dregs'],
      [200, 90, 'dregs'],
      [45, 5, 'drop'],
      [225, 12, 'drop'],
      [320, 100, 'dregs'],
    ] as const) {
      const { x, z } = polar(angle, out);
      expect(walk.waterAt(x, z), `${angle}, ${out}`).toEqual({
        area: 'lashings',
        habitat,
      });
    }
  });

  it('has fish for the first rod: all but one of its kinds', () => {
    const dregs = new Set(
      Object.entries(CONTENT.secrets).flatMap(([id, { habitats }]) =>
        habitats.includes('dregs') ? [id] : [],
      ),
    );
    const fish = FISH.filter(({ area, id }) => area === 'lashings' && dregs.has(id));
    expect(fish).toHaveLength(8);
    const strength = (id: string) => CONTENT.rods.find((rod) => rod.id === id)?.stats.strength ?? 0;
    expect(fish.filter(({ weight }) => weight.min <= strength('driftwood-rod'))).toHaveLength(7);
    expect(fish.every(({ weight }) => weight.min <= strength('lamplighter-rod'))).toBe(true);
  });

  it('lets every boat come in from home, along the masts, to a mooring of its size', () => {
    const sea = new SeaMap(SEA_MAP, walk);
    const dock = BOAT_DOCKS.find(({ name }) => name === 'The Empty Berth');
    if (!dock) throw new Error('No dock');
    // Along the outside of the lane of masts, and in towards the pier.
    const way = [
      [112, -40],
      [107.5, -12],
      [98, 14],
      [90, 40],
      [76, 60],
      [54, 68],
    ] as const;
    for (const boat of BOATS) {
      way.slice(1).forEach(([x, z], i) => {
        const [fromX = 0, fromZ = 0] = way[i] ?? [];
        const facing = Math.atan2(x - fromX, z - fromZ);
        for (let t = 0; t <= 1; t += 0.1) {
          const at = {
            x: place.x + fromX + (x - fromX) * t,
            z: place.z + fromZ + (z - fromZ) * t,
            facing,
          };
          expect(sea.clearance(boat, at), `${boat.id} towards ${x}, ${z}`).toBeGreaterThan(0);
        }
      });
      const mooring = chooseMooring(boat, dock, []);
      if (!mooring) throw new Error(`No mooring for ${boat.id}`);
      expect(sea.clearance(boat, moored(mooring)), boat.id).toBeGreaterThan(0);
    }
  });
});
