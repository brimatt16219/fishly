import { TOYS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { type LetOff, readBox, readToyRequest, roomFor, toyLimit, writeBox } from './toys.ts';

const { limits } = TOYS;
const one = (by: string, at: number, x = 0): LetOff => ({ by, at, x, z: 0 });

describe('the toy box', () => {
  it('is read as it was written, and never holds more than it may', () => {
    const box = new Map([
      ['harbour-rocket', 7],
      ['firefly-jar', 1],
    ]);
    expect(readBox(TOYS, { found: writeBox(box) })).toEqual(box);
    const odd = ['harbour-rocket:999', 'firefly-jar:4', 'no-such:3', 'lost-eel:-1', 'fish-supper'];
    expect(readBox(TOYS, { found: odd })).toEqual(
      new Map([
        ['harbour-rocket', TOYS.most],
        ['firefly-jar', 1],
      ]),
    );
    expect(readBox(TOYS, undefined).size).toBe(0);
  });

  it('takes a toy once, and fireworks up to the most', () => {
    for (const toy of TOYS.toys) {
      expect(roomFor(TOYS, toy, 0)).toBe(toy.kind === 'toy' ? 1 : TOYS.most);
      expect(roomFor(TOYS, toy, TOYS.most)).toBe(0);
    }
  });
});

describe('the limits on letting one off', () => {
  it('makes one player rest between two, and stops them after a few', () => {
    expect(toyLimit(TOYS, [], one('a', 100))).toBeUndefined();
    expect(toyLimit(TOYS, [one('a', 100)], one('a', 100 + limits.rest - 0.1))).toBe('rest');
    expect(toyLimit(TOYS, [one('a', 100)], one('a', 100 + limits.rest))).toBeUndefined();
    const many = Array.from({ length: limits.each }, (_, i) => one('a', i * limits.rest));
    const next = limits.each * limits.rest;
    expect(toyLimit(TOYS, many, one('a', next))).toBe('enough');
    expect(toyLimit(TOYS, many, one('b', next))).toBeUndefined();
    expect(toyLimit(TOYS, many, one('a', limits.span))).toBeUndefined();
  });

  it('lets a spot have only so many, whoever they are from', () => {
    const many = Array.from({ length: limits.spot }, (_, i) => one(`p${i}`, 10));
    expect(toyLimit(TOYS, many, one('new', 12))).toBe('crowded');
    expect(toyLimit(TOYS, many, one('new', 12, limits.near + 1))).toBeUndefined();
    expect(toyLimit(TOYS, many, one('new', 10 + limits.span))).toBeUndefined();
  });
});

it('reads only requests that are ones', () => {
  expect(readToyRequest({ type: 'use', toy: 'lost-eel' })).toEqual({
    type: 'use',
    toy: 'lost-eel',
  });
  for (const bad of [
    null,
    { type: 'use' },
    { type: 'use', toy: 'No Such' },
    { type: 'buy', toy: 'lost-eel' },
    { type: 'buy', toy: 'lost-eel', count: 0 },
    { type: 'buy', toy: 'lost-eel', count: 1.5 },
  ]) {
    expect(readToyRequest(bad)).toBeUndefined();
  }
});
