import { ISLAND_PATHS, LANTERNQUAY_MAP, TOWNSFOLK } from '@fishly/content';
import { WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { FAR, falloff, NEAR, panFor, stepGain } from './mix';
import { surfaceAt } from './surface';

describe('the mix', () => {
  it('turns volume steps into gains from silent to full, louder at every step', () => {
    expect(stepGain(0)).toBe(0);
    expect(stepGain(10)).toBe(1);
    expect(stepGain(5)).toBeCloseTo(0.25);
    for (let step = 1; step <= 10; step++)
      expect(stepGain(step)).toBeGreaterThan(stepGain(step - 1));
    expect(stepGain(-3)).toBe(0);
    expect(stepGain(40)).toBe(1);
  });

  it('hears a sound fully nearby, not at all far away, and less with every metre between', () => {
    expect(falloff(0)).toBe(1);
    expect(falloff(NEAR)).toBe(1);
    expect(falloff(FAR)).toBe(0);
    expect(falloff(FAR + 10)).toBe(0);
    let last = 1;
    for (let distance = NEAR + 1; distance < FAR; distance++) {
      const now = falloff(distance);
      expect(now).toBeLessThan(last);
      last = now;
    }
  });

  it('pans a sound to the side it is on, never all the way', () => {
    // The camera's right is +x.
    expect(panFor(0, 0, 10, 0, 1, 0)).toBeCloseTo(0.7);
    expect(panFor(0, 0, -10, 0, 1, 0)).toBeCloseTo(-0.7);
    expect(panFor(0, 0, 0, 10, 1, 0)).toBeCloseTo(0);
    expect(panFor(0, 0, 0.1, 0, 1, 0)).toBe(0);
  });
});

describe('footstep surfaces on Lanternquay', () => {
  const walk = new WalkMap(LANTERNQUAY_MAP);
  const at = (x: number, z: number) => surfaceAt(walk, ISLAND_PATHS, x, z);

  it('hears boards on the pier and stone on the quay', () => {
    expect(at(2, 16)).toBe('boards');
    expect(at(2, 7.4)).toBe('stone');
  });

  it('hears sand where the shopkeeper of the beach stands, and grass by the woodcutter', () => {
    const nell = TOWNSFOLK.people.find((person) => person.id === 'nell');
    const gideon = TOWNSFOLK.people.find((person) => person.id === 'gideon');
    if (!nell || !gideon) throw new Error('Missing townsfolk');
    expect(at(nell.x, nell.z)).toBe('sand');
    expect(at(gideon.x, gideon.z)).toBe('grass');
  });

  it('hears stone on the paved market lane and water off the land', () => {
    const lane = ISLAND_PATHS[0]?.[1];
    if (!lane) throw new Error('No market lane');
    expect(at(lane[0], lane[1])).toBe('stone');
    expect(at(60, 60)).toBe('water');
  });
});
