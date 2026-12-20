import { describe, expect, it } from 'vitest';
import { DEFAULT_LOOK, readLook } from './look.ts';

describe('a look sent by another player', () => {
  it('is read when every part is there and allowed', () => {
    expect(readLook(DEFAULT_LOOK)).toEqual(DEFAULT_LOOK);
    expect(readLook({ ...DEFAULT_LOOK, hat: 'cap', top: 0xffffff, skin: 0 })).toEqual({
      ...DEFAULT_LOOK,
      hat: 'cap',
      top: 0xffffff,
      skin: 0,
    });
  });

  it('is refused with a part missing or one too many', () => {
    const { hat: _, ...missing } = DEFAULT_LOOK;
    expect(readLook(missing)).toBeUndefined();
    expect(readLook({ ...DEFAULT_LOOK, cape: 'red' })).toBeUndefined();
  });

  it('is refused with a part the game does not have', () => {
    expect(readLook({ ...DEFAULT_LOOK, hat: 'crown' })).toBeUndefined();
    expect(readLook({ ...DEFAULT_LOOK, build: 'giant' })).toBeUndefined();
    expect(readLook({ ...DEFAULT_LOOK, back: 3 })).toBeUndefined();
  });

  it('is refused with a colour that is not a whole number from black to white', () => {
    expect(readLook({ ...DEFAULT_LOOK, top: -1 })).toBeUndefined();
    expect(readLook({ ...DEFAULT_LOOK, top: 0x1000000 })).toBeUndefined();
    expect(readLook({ ...DEFAULT_LOOK, top: 0.5 })).toBeUndefined();
    expect(readLook({ ...DEFAULT_LOOK, top: '#ff0000' })).toBeUndefined();
  });

  it('is refused when it is not an object', () => {
    for (const value of [undefined, null, 'look', 7, [DEFAULT_LOOK]]) {
      expect(readLook(value)).toBeUndefined();
    }
  });
});
