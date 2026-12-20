import { describe, expect, it } from 'vitest';
import { devKey } from './devKey';

function memoryStorage(): Storage {
  const kept = new Map<string, string>();
  return {
    get length() {
      return kept.size;
    },
    clear: () => kept.clear(),
    getItem: (key) => kept.get(key) ?? null,
    key: (index) => [...kept.keys()][index] ?? null,
    removeItem: (key) => void kept.delete(key),
    setItem: (key, value) => void kept.set(key, value),
  };
}

describe('the development key', () => {
  it('is made once and kept, so a reload is the same player', () => {
    const storage = memoryStorage();
    let made = 0;
    const make = () => `key-${++made}`;
    expect(devKey(null, storage, make)).toBe('key-1');
    expect(devKey(null, storage, make)).toBe('key-1');
  });

  it('is another player for another ?player= slot, and ignores a slot that is not a plain word', () => {
    const storage = memoryStorage();
    let made = 0;
    const make = () => `key-${++made}`;
    expect(devKey(null, storage, make)).toBe('key-1');
    expect(devKey('2', storage, make)).toBe('key-2');
    expect(devKey('2', storage, make)).toBe('key-2');
    expect(devKey('../x', storage, make)).toBe('key-1');
  });
});
