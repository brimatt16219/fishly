import { LOOKS, onQuay, SHOPS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { atDoor } from './atDoor';
import { SERVICES } from './services';

const near = (a: { x: number; z: number }, b: { x: number; z: number }): number =>
  Math.hypot(a.x - b.x, a.z - b.z);

describe('shops that one walks into', () => {
  it('are at their doors on the map', () => {
    const rods = SERVICES.find(({ sign, name }) => sign === 'rods' && name === 'Tackle shop');
    const clothes = SERVICES.find(({ sign }) => sign === 'clothes');
    if (!rods || !clothes) throw new Error('A shop is on no map');
    expect(near(rods, onQuay('tackle'))).toBeLessThan(4);
    expect(near(clothes, onQuay('boutique'))).toBeLessThan(4);
  });

  it('are gone to by their doors, and the others where they are', () => {
    const [first, second] = SHOPS.rodShops;
    const [glass] = LOOKS.wardrobes;
    if (!first || !second || !glass) throw new Error('No shops');
    expect(near(atDoor(first), onQuay('tackle'))).toBeLessThan(4);
    expect(atDoor(first).reach).toBeLessThan(first.reach);
    expect(near(atDoor(glass), onQuay('boutique'))).toBeLessThan(4);
    expect(atDoor(second)).toBe(second);
  });
});
