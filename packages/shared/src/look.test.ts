import { LOOKS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { changedParts, onlyWornChanged, readLook, wardrobeDistance } from './look.ts';

const START = LOOKS.starting;

describe('a look sent by a browser', () => {
  it('is read when every part is there and in the catalogue', () => {
    expect(readLook(START, LOOKS)).toEqual(START);
    const other = { ...START, hat: 'beanie', top: 0xb5483a, face: 'grin', hairStyle: 'curls' };
    expect(readLook(other, LOOKS)).toEqual(other);
  });

  it('is refused with a part missing or one too many', () => {
    const { hat: _, ...missing } = START;
    expect(readLook(missing, LOOKS)).toBeUndefined();
    expect(readLook({ ...START, cape: 'red' }, LOOKS)).toBeUndefined();
  });

  it('is refused with a style the catalogue does not have', () => {
    expect(readLook({ ...START, hat: 'crown' }, LOOKS)).toBeUndefined();
    expect(readLook({ ...START, build: 'giant' }, LOOKS)).toBeUndefined();
    expect(readLook({ ...START, face: 'none' }, LOOKS)).toBeUndefined();
    expect(readLook({ ...START, back: 3 }, LOOKS)).toBeUndefined();
  });

  it('is refused with a colour that is not one of its part’s swatches', () => {
    expect(readLook({ ...START, top: 0xffffff }, LOOKS)).toBeUndefined();
    expect(readLook({ ...START, top: -1 }, LOOKS)).toBeUndefined();
    expect(readLook({ ...START, top: '0x3f6fb5' }, LOOKS)).toBeUndefined();
    // A skin tone is not a shoe colour.
    expect(readLook({ ...START, shoes: LOOKS.swatches.skin[0] }, LOOKS)).toBeUndefined();
  });

  it('is refused when it is not an object', () => {
    for (const value of [null, undefined, 'look', 3, [START]]) {
      expect(readLook(value, LOOKS)).toBeUndefined();
    }
  });
});

describe('the wardrobe', () => {
  it('may change only what is worn', () => {
    const clothes = { ...START, hat: 'cap', hatColor: 0xb5483a, top: 0x4f8f45, back: 'none' };
    expect(changedParts(START, clothes).sort()).toEqual(['back', 'hat', 'hatColor', 'top']);
    expect(onlyWornChanged(START, clothes, LOOKS)).toBe(true);
    expect(onlyWornChanged(START, START, LOOKS)).toBe(true);
    for (const body of [
      { skin: 0x5e3c28 },
      { face: 'grin' },
      { hairStyle: 'bun' },
      { build: 'slim' },
    ]) {
      expect(onlyWornChanged(START, { ...clothes, ...body }, LOOKS)).toBe(false);
    }
  });

  it('is reached by standing near one in its area', () => {
    const [wardrobe] = LOOKS.wardrobes;
    if (!wardrobe) throw new Error('No wardrobe');
    expect(wardrobeDistance(LOOKS, wardrobe.area, wardrobe.x + 1, wardrobe.z)).toBeCloseTo(1);
    expect(wardrobeDistance(LOOKS, 'nowhere', wardrobe.x, wardrobe.z)).toBe(
      Number.POSITIVE_INFINITY,
    );
  });
});
