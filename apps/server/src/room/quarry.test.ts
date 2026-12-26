import { QUARRY } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { Quarry } from './Quarry.ts';

const brim = { area: QUARRY.area, habitat: QUARRY.habitat };
const last = QUARRY.waters.at(-1)?.habitat ?? '';
const floor = QUARRY.ledges.at(-1);
if (!floor) throw new Error('No floor');
const onFloor = { x: floor.head.x, z: floor.head.z + 3 };

describe('the quarry in a room', () => {
  it('goes down by a finger for each fish out of it, whoever landed it, and for no other', () => {
    const quarry = new Quarry();
    quarry.tick(8);
    expect(quarry.took({ area: QUARRY.area, habitat: 'cap-shade' }, 1, 8)).toBe(false);
    expect(quarry.took(brim, 1, 8)).toBe(true);
    // Two on one line are two, and the names of its deeper waters count as well.
    expect(quarry.took({ area: QUARRY.area, habitat: last }, 2, 8)).toBe(true);
    expect(quarry.landed).toBe(3);
  });

  it('is emptied by one as by many, and then goes no lower', () => {
    const quarry = new Quarry();
    for (let i = 0; i < QUARRY.fingers; i++) quarry.took(brim, 1, 12);
    expect(quarry.took(brim, 1, 12)).toBe(false);
    expect(quarry.landed).toBe(QUARRY.fingers);
    expect(quarry.dry(12)).toEqual(QUARRY.ledges.map(({ id }) => id));
    expect(quarry.water(brim, onFloor, 12)).toBeUndefined();
  });

  it('fills before dawn, takes no more meanwhile, and is told of once', () => {
    const quarry = new Quarry();
    quarry.tick(3.9);
    quarry.took(brim, QUARRY.fingers, 3.9);
    expect(quarry.carries(onFloor, 3.9)).toBeUndefined();
    expect(quarry.took(brim, 1, 4.5)).toBe(false);
    // Whoever is still down there is set down at the head of a stair, and never in the water.
    const to = quarry.carries(onFloor, 4.5);
    expect(QUARRY.ledges.map(({ head }) => head)).toContainEqual(to);
    expect(to && quarry.carries(to, 4.5)).toBeUndefined();
    expect(quarry.tick(4.9)).toBe(false);
    expect(quarry.tick(5.01)).toBe(true);
    expect(quarry.landed).toBe(0);
    expect(quarry.tick(5.02)).toBe(false);
    expect(quarry.dry(5.02)).toEqual([]);
  });
});
