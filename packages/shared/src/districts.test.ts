import {
  DISTRICTS,
  type District,
  OLD_PLACES,
  placeNamed,
  SEA,
  type SeaRules,
} from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { chartOf, districtAt, placeAt, placeSky, placesFound } from './chart.ts';
import { carryTrap, districtFrom } from './districts.ts';
import { WalkMap } from './walk.ts';

/**
 * Fewer and bigger islands (task 5.133): nothing that a player found, set or stood on is lost
 * when a small place becomes a district. All of it is asked of every old place, so an island
 * that is added has nothing to write here.
 */

const walk = new WalkMap(SEA_MAP);
const OLD = Object.entries(OLD_PLACES);
/** The districts that were places. An island may have new ones besides. */
const GROWN = DISTRICTS.filter(({ id }) => OLD_PLACES[id]);

describe('the 46 small places', () => {
  it('are each still a place of the sea, or a district of an island that is there', () => {
    expect(OLD).toHaveLength(46);
    for (const [id, [x, z, radius]] of OLD) {
      const isPlace = SEA.places.some((one) => one.id === id);
      const districts = DISTRICTS.filter((one) => one.id === id);
      expect(Number(isPlace) + districts.length, id).toBe(1);
      expect(placeNamed(SEA, id)?.id).toBe(id);
      // Until it moves it lies where the table says that it lay.
      if (isPlace) expect(placeNamed(SEA, id), id).toMatchObject({ x, z, radius });
    }
  });

  it('stay found, and the island with them', () => {
    for (const [id] of OLD) {
      const chart = chartOf(SEA, [id]);
      const district = DISTRICTS.find((one) => one.id === id);
      expect(chart, id).toContain(id);
      if (district) expect(chart, id).toContain(district.of);
      // It counts once, as it always has.
      expect(placesFound(SEA, chart), id).toBe(1);
    }
  });

  it('that are districts are found by walking there, from dry land by their middle', () => {
    for (const { id, of, x, z, radius } of DISTRICTS) {
      expect(placeAt(SEA, x, z)?.id, id).toBe(of);
      expect(districtAt(SEA, x, z)?.id, id).toBe(id);
      // Two rings round the middle, which may be a pool or the water between two forts.
      const spots = [5, radius / 2].flatMap((away) =>
        Array.from({ length: 24 }, (_, i) => ({
          x: x + Math.sin((i * Math.PI) / 12) * away,
          z: z + Math.cos((i * Math.PI) / 12) * away,
        })),
      );
      expect(
        spots.some((spot) => walk.fits(spot.x, spot.z)),
        id,
      ).toBe(true);
    }
  });

  it('put down whoever stood on them within the same island', () => {
    for (const { id, of } of GROWN) {
      const [x, z] = OLD_PLACES[id] ?? [0, 0];
      const now = districtFrom(SEA, { x: x + 3, z: z - 4 });
      expect(now?.id, id).toBe(id);
      expect(now && placeAt(SEA, now.x, now.z)?.id, id).toBe(of);
    }
    expect(districtFrom(SEA, { x: 0, z: 0 })).toBeUndefined();
  });

  it('keep the traps that lay round them, in water and with what they catch', () => {
    const waterAt = (x: number, z: number) => walk.waterAt(x, z);
    for (const { id, of } of GROWN) {
      const [x, z, radius] = OLD_PLACES[id] ?? [0, 0, 0];
      const island = placeNamed(SEA, of);
      for (const place of [1, 2, 3, 4]) {
        const was = { place, area: 'near-isles', habitat: `gone-from-${id}`, x: x + radius, z };
        const now = carryTrap(SEA, waterAt, was);
        expect(now, id).toMatchObject({ place, area: was.area, habitat: was.habitat });
        expect(walk.waterAt(now.x, now.z), `${id}, trap ${place}`).toBeDefined();
        const far = Math.hypot(now.x - (island?.x ?? 0), now.z - (island?.z ?? 0));
        expect(far, id).toBeLessThanOrEqual(island?.radius ?? 0);
        expect(carryTrap(SEA, waterAt, now)).toEqual(now);
      }
    }
  });
});

describe('a district', () => {
  const island = { id: 'big', name: 'Big', note: '', x: 500, z: 0, radius: 110 };
  const part = (id: string, x: number, sky?: District['sky']): District => ({
    ...{ id, name: id, note: '', of: 'big', x, z: 0, radius: 40, trap: [0, 45] },
    ...(sky && { sky }),
  });
  const home = { id: 'home', name: 'Home', note: '', x: 0, z: 0, radius: 60 };
  const sea: SeaRules = {
    ...SEA,
    places: [home, island],
    districts: [part('wet', 470, { weather: 'rain' }), part('dry', 530)],
  };

  it('has a sky of its own, which ends where it does', () => {
    expect(placeSky(sea, 470, 0)).toEqual({ weather: 'rain' });
    expect(placeSky(sea, 560, 0)).toEqual({});
  });

  it('is the nearest of two that hold a spot, and none far from them', () => {
    expect(districtAt(sea, 490, 0)?.id).toBe('wet');
    expect(districtAt(sea, 510, 0)?.id).toBe('dry');
    expect(districtAt(sea, 500, 90)).toBeUndefined();
  });

  it('counts, and its island with it does not count again', () => {
    expect(chartOf(sea, ['wet'])).toEqual(['home', 'big', 'wet']);
    expect(placesFound(sea, chartOf(sea, ['wet', 'dry']))).toBe(2);
  });
});
