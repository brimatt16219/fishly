import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { Lights } from './Lights.ts';

describe('the drifting light of a room', () => {
  const { lasts, rest, radius, spots } = CONTENT.lights;
  const waterOf = (at: { x: number; z: number }) =>
    spots.find((spot) => spot.x === at.x && spot.z === at.z)?.habitat;
  const make = () => {
    let seed = 0;
    return new Lights(CONTENT, () => ++seed);
  };

  it('lies five minutes, rests, and settles on another water', () => {
    const lights = make();
    let now = 0;
    for (let turn = 0; turn < 40; turn++) {
      const light = lights.at(now);
      if (!light) throw new Error('No light');
      expect(lights.at(now + lasts - 1)).toEqual(light);
      expect(lights.at(now + lasts)).toBeUndefined();
      expect(lights.at(now + lasts + rest.least - 1)).toBeUndefined();
      // Looked at once a second, as the room does.
      let next = lights.at(now + lasts + rest.least);
      let later = now + lasts + rest.least;
      while (!next) next = lights.at(++later);
      expect(later - now).toBeLessThanOrEqual(lasts + rest.most + 1);
      expect(next.id).not.toBe(light.id);
      expect(waterOf(next)).not.toBe(waterOf(light));
      now = later;
    }
  });

  it('covers what is near it while it lies there, and nothing after', () => {
    const lights = make();
    const light = lights.at(0);
    if (!light) throw new Error('No light');
    expect(lights.covers(light.x + radius - 0.1, light.z, 1)).toBe(true);
    expect(lights.covers(light.x + radius + 0.1, light.z, 1)).toBe(false);
    expect(lights.covers(light.x, light.z, lasts + 1)).toBe(false);
  });

  it('can be moved to a place for testing, for as long as it always lies', () => {
    const lights = make();
    lights.at(0);
    lights.move(10, 'mound');
    const mound = spots.find(({ id }) => id === 'mound');
    expect(lights.at(11)).toMatchObject({ x: mound?.x, z: mound?.z });
    expect(lights.at(9 + lasts)).toBeDefined();
    expect(lights.at(10 + lasts)).toBeUndefined();
  });
});
