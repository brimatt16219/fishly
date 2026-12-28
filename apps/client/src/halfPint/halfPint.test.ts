import { HALF_PINT } from '@fishly/content';
import { type PintHull, pintWhalesAt } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { darkAt } from './PintWindow';
import { atHand, boardable, fromLine, heard, hullId, hullIndex, standing } from './state';

const [green, snow, lamps, road] = ['green', 'snow', 'lamps', 'road'].map((one) =>
  HALF_PINT.layers.find(({ id }) => id === one),
);
if (!green || !snow || !lamps || !road) throw new Error('One of the layers is not there');

describe('the Half-Pint on the page', () => {
  it('is known by the id of what somebody is aboard', () => {
    expect(hullIndex(hullId(7))).toBe(7);
    for (const id of [undefined, '', 'half-pint', 'half-pint-x', 'dawdler'])
      expect(hullIndex(id)).toBeUndefined();
  });

  it('has nothing grow on the chain, over a find or in a way', () => {
    for (const layer of HALF_PINT.layers) {
      const grown = new Set(layer.grows.models.map(([model]) => model));
      const put = layer.things.length;
      const plants = standing(layer)
        .slice(put)
        .filter(({ model }) => grown.has(model));
      expect(plants.length).toBeGreaterThan(400);
      for (const plant of plants) {
        expect(fromLine(layer.chain, plant)).toBeGreaterThan(1.8);
        for (const { x, z } of [...layer.finds, ...layer.ways]) {
          if (x === undefined || z === undefined) continue;
          expect(Math.hypot(x - plant.x, z - plant.z)).toBeGreaterThan(2.5);
        }
      }
      // The same for everybody who comes down.
      expect(standing(layer)).toEqual(standing(layer));
    }
  });

  it('offers what lies under it, and says what it lacks', () => {
    const lamp = green.finds.find(({ id }) => id === 'lamp');
    const at = { x: lamp?.x ?? 0, z: lamp?.z ?? 0 };
    const mine = { has: [] as string[], found: [] as string[], isHelm: true };
    expect(atHand(HALF_PINT, green, at, mine)).toMatchObject({ type: 'take', id: 'lamp' });
    expect(atHand(HALF_PINT, green, at, { ...mine, found: ['lamp'] })).toBeUndefined();
    const [edge] = green.ways;
    if (!edge) throw new Error('The Green has a way on');
    expect(atHand(HALF_PINT, green, edge, mine)?.without).toContain('stove');
    expect(atHand(HALF_PINT, green, edge, { ...mine, has: ['stove'] })?.without).toBeUndefined();
    // Whoever sits beside does not take her anywhere.
    expect(atHand(HALF_PINT, green, edge, { ...mine, isHelm: false })).toBeUndefined();
  });

  it('has a stop at the end of the road only for whoever has passed the milestones', () => {
    const [stop] = road.ways;
    if (!stop) throw new Error('The Road has a stop');
    const mine = { has: ['bell'], found: [] as string[], isHelm: true };
    expect(atHand(HALF_PINT, road, stop, { ...mine, passed: 8 })).toBeUndefined();
    expect(atHand(HALF_PINT, road, stop, { ...mine, passed: 9 })).toMatchObject({ type: 'way' });
  });

  it('leaves the lights, the lake and the road clear of what grows', () => {
    const grown = (layer: typeof lamps) => {
      const kinds = new Set(layer.grows.models.map(([model]) => model));
      return standing(layer).filter(({ model }) => kinds.has(model));
    };
    for (const plant of grown(lamps)) {
      for (const { x, z } of lamps.lights?.buoys ?? [])
        expect(Math.hypot(x - plant.x, z - plant.z)).toBeGreaterThan(3);
      for (const [x, z, far] of lamps.bare ?? [])
        expect(Math.hypot(x - plant.x, z - plant.z)).toBeGreaterThan(far);
    }
    for (const plant of grown(road)) expect(fromLine(road.chain, plant)).toBeGreaterThan(3.9);
  });

  it('hears whales and great fish past the window, and none in it', () => {
    const whales = pintWhalesAt(snow, 30);
    const at = { x: 0, z: -26 };
    const rings = heard(HALF_PINT, snow, [], whales, 30, at, 6);
    expect(rings.some(({ isWhale }) => isWhale)).toBe(true);
    for (const { x, z } of rings) {
      expect(Math.hypot(x, z)).toBeGreaterThanOrEqual(6);
      expect(Math.hypot(x, z)).toBeLessThanOrEqual(HALF_PINT.hears);
    }
    expect(heard(HALF_PINT, snow, [], whales, 30, at, 1000)).toEqual([]);
  });

  it('lets somebody in with a friend while there is room, and keeps the owner theirs', () => {
    const hull: PintHull = { index: 0, owner: 'a', crew: ['a', 'b'], has: [], entry: 'yard' };
    expect(boardable([hull], 'yard', 'c', 4)).toEqual(['a']);
    expect(boardable([hull], 'yard', 'a', 4)).toEqual([]);
    expect(boardable([hull], 'south-buoy', 'c', 4)).toEqual([]);
    expect(boardable([{ ...hull, layer: 'green' }], 'yard', 'c', 4)).toEqual([]);
    expect(boardable([{ ...hull, crew: ['b', 'd', 'e'] }], 'yard', 'c', 4)).toEqual([]);
  });

  it('is darker in a few flat steps the farther from the light', () => {
    const steps = Array.from({ length: 200 }, (_, i) => darkAt(i - 10));
    expect(steps[0]).toBe(0);
    expect(new Set(steps).size).toBeLessThanOrEqual(5);
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
    // Darker where it is night, and never quite black.
    expect(darkAt(20, 1.6)).toBeGreaterThan(darkAt(20));
    expect(darkAt(500, 9)).toBeLessThan(0.9);
  });
});
