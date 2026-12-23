import { CRUST, SEA_MAP } from '@fishly/content';
import { CUT_AT, inCut, SLAGWATER_CUT } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { castDistance, castLanding } from './cast.ts';
import { catchTable } from './catch.ts';
import { crackAt, crackState, crustWater, dripAt, isWarm } from './slagwater.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const { dock, sea } = SLAGWATER_CUT;
const landing = { x: sea.x + dock.x, z: sea.z + dock.z };
/** Spots along the hot side of the path, a metre apart, each as near to the lava as one can stand. */
const path = Array.from({ length: 43 }, (_, i) =>
  Array.from({ length: 20 }, (_, k) => inCut(-21 + i, -0.3 + k * 0.1)).find(({ x, z }) =>
    walk.fits(x, z),
  ),
).flatMap((spot) => spot ?? []);
/** Every place a full turn of casts from a spot can land in. */
function* castsFrom({ x, z }: { x: number; z: number }) {
  for (let way = 0; way < 48; way++) {
    for (let power = 0; power <= 1; power += 0.1) {
      yield castLanding(x, z, (way * Math.PI) / 24, power, CONTENT.cast);
    }
  }
}
const waterAt = (spot: { x: number; z: number }, hour: number) => {
  const water = walk.waterAt(spot.x, spot.z);
  return water && crustWater(CRUST, water, spot, hour);
};

describe('Slagwater Cut', () => {
  it('can be walked from the dock to both ends of the path, and nobody gets behind the field', () => {
    expect(path.length).toBeGreaterThan(28);
    for (const to of [inCut(-22, 4.6), inCut(24.4, 2.6)]) {
      expect(walk.route(landing, to)).toBeDefined();
    }
    for (const [x, z] of [
      [-27.6, -6],
      [27, -6],
      [0, -19],
      [0, -8],
    ] as const) {
      const to = inCut(x, z);
      expect(walk.route(landing, to, 0.5), `${x}, ${z}`).toBeUndefined();
    }
  });

  it('has lava on one side of the path and sea on the other, each within a cast from all along it', () => {
    for (const from of path) {
      const waters = new Set([...castsFrom(from)].map(({ x, z }) => walk.waterAt(x, z)?.habitat));
      expect(waters.has('red-cracks')).toBe(true);
      expect(waters.has('quench')).toBe(true);
    }
    expect(walk.waterAt(CRUST.cracks[0]?.x ?? 0, CRUST.cracks[0]?.z ?? 0)).toMatchObject({
      area: 'ember-isles',
      liquid: 'lava',
    });
  });

  it('has cracks that lie in the field, clear of one another, and that a cast reaches', () => {
    for (const crack of CRUST.cracks) {
      expect(crackAt(CRUST, crack.x, crack.z)).toBe(crack);
      const [half, turn] = [crack.long / 2, crack.turn];
      for (const share of [-0.98, -0.5, 0, 0.5, 0.98]) {
        // Along its middle line, which bends if it smiles.
        const [u, v] = [share * half, -crack.bend * share * share];
        const x = crack.x + u * Math.cos(turn) + v * Math.sin(turn);
        const z = crack.z + v * Math.cos(turn) - u * Math.sin(turn);
        expect(crackAt(CRUST, x, z)?.id, `${crack.id} ${share}`).toBe(crack.id);
        expect(walk.waterAt(x, z)?.habitat, `${crack.id} ${share}`).toBe('red-cracks');
      }
      const reached = path.some((from) => {
        const away = Math.hypot(crack.x - from.x, crack.z - from.z);
        return away < castDistance(1, CONTENT.cast) - 0.5;
      });
      expect(reached, crack.id).toBe(true);
    }
  });

  it('glows before a crack parts, dulls before it shuts, and does so by the clock alone', () => {
    const small = CRUST.cracks.find(({ first, kind }) => first === 1 && kind === 'small');
    if (!small) throw new Error('No crack');
    expect(crackState(CRUST, small, 0.5)).toMatchObject({ state: 'shut' });
    expect(crackState(CRUST, small, 0.8)).toMatchObject({ state: 'glows' });
    expect(crackState(CRUST, small, 1)).toMatchObject({ state: 'open', left: 1.2 });
    expect(crackState(CRUST, small, 2.1)).toMatchObject({ state: 'dulls' });
    expect(crackState(CRUST, small, 2.3)).toMatchObject({ state: 'shut' });
    for (const crack of CRUST.cracks) {
      for (let hour = 0; hour < 24; hour += 0.13) {
        const now = crackState(CRUST, crack, hour);
        expect(crackState(CRUST, crack, hour + 24).state).toBe(now.state);
        expect(now.left).toBeGreaterThan(0);
        if ('share' in now) expect(now.share >= 0 && now.share <= 1).toBe(true);
      }
    }
  });

  it('has an open crack at every hour within a few steps and a cast, from all along the path', () => {
    for (const from of path.filter((_, i) => i % 4 === 0)) {
      const casts = path
        .filter(({ x, z }) => Math.hypot(x - from.x, z - from.z) < 7)
        .flatMap((near) => [...castsFrom(near)]);
      for (let hour = 0; hour < 24; hour += 0.2) {
        const open = casts.some((spot) => {
          const water = waterAt(spot, hour);
          return water?.liquid === 'lava' && !water.covered;
        });
        expect(open, `${from.x}, ${from.z} at ${hour.toFixed(1)}`).toBe(true);
      }
    }
  });

  it('opens the Grin at two and at eight, morning and evening, with fish that come to nothing else', () => {
    const grin = CRUST.cracks.find(({ kind }) => kind === 'grin');
    if (!grin) throw new Error('No Grin');
    const open = Array.from({ length: 24 }, (_, i) => i).filter((hour) => {
      const { state } = crackState(CRUST, grin, hour);
      return state === 'open' || state === 'dulls';
    });
    expect(open).toEqual([2, 3, 8, 9, 14, 15, 20, 21]);
    expect(waterAt(grin, 2)).toMatchObject({ habitat: 'the-grin', liquid: 'lava' });
    expect(waterAt(grin, 5)).toMatchObject({ habitat: 'red-cracks', covered: true });
    const fish = (habitat: string) =>
      catchTable(CONTENT, {
        area: CRUST.area,
        habitat,
        time: 'day',
        weather: 'clear',
        season: 'summer',
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 1000 },
      }).map(({ fish: { id } }) => id);
    const only = fish('the-grin').filter((id) => !fish('red-cracks').includes(id));
    expect(only.sort()).toEqual(['ear-to-ear', 'mantle-ray']);
  });

  it('leaves every other water alone, and allows a page that is a moment behind', () => {
    const sea = { area: 'ember-isles', habitat: 'quench' } as const;
    expect(crustWater(CRUST, sea, CUT_AT, 2)).toBe(sea);
    const [crack] = CRUST.cracks;
    if (!crack) throw new Error('No crack');
    const water = { area: CRUST.area, habitat: CRUST.habitat };
    // It shuts at 1.2, counted from its first hour.
    const shut = crack.first + 1.21;
    expect(crustWater(CRUST, water, crack, shut).covered).toBe(true);
    expect(crustWater(CRUST, water, crack, shut, 0.03).covered).toBeUndefined();
  });

  it('drips into the sea in one place after another, each in reach of the path', () => {
    const { spots } = CRUST.drips;
    expect([0, 1, 2, 3, 4].map((hour) => dripAt(CRUST, hour).spot)).toEqual([0, 1, 2, 3, 0]);
    expect(dripAt(CRUST, 25).spot).toBe(1);
    spots.forEach((spot, i) => {
      expect(walk.waterAt(spot.x, spot.z)?.habitat).toBe('quench');
      expect(path.some(({ x, z }) => Math.hypot(x - spot.x, z - spot.z) < 8.5)).toBe(true);
      expect(isWarm(CRUST, spot.x + 1, spot.z, i + 0.3)).toBe(true);
      expect(isWarm(CRUST, spot.x + 1, spot.z, i + 0.9)).toBe(false);
      expect(isWarm(CRUST, spot.x + 1, spot.z, i + 1.3)).toBe(false);
    });
  });
});
