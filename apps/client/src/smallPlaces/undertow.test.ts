import { UNDERTOW } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { BED_HATCH, goesTo, noteAt, undertowSpot } from './undertow';

describe('the Undertow on the page', () => {
  it('sounds each note of a tune once, in order, and none before or after', () => {
    const heard: number[] = [];
    for (let t = -1; t < 6; t += 0.05) {
      const now = noteAt(t, 4);
      if (now !== undefined && heard.at(-1) !== now) heard.push(now);
    }
    expect(heard).toEqual([0, 1, 2, 3]);
    expect(noteAt(-0.01, 4)).toBeUndefined();
    expect(noteAt(60, 4)).toBeUndefined();
  });

  it('leads a quest to the chain, the pipes or the nearest capstan', () => {
    const { plug, tune, fleet } = UNDERTOW;
    const from = { x: 0, z: 0 };
    expect(undertowSpot('plug', from)).toBe(plug.chain);
    expect(undertowSpot('tune', from)).toBe(tune.pipes[1]);
    for (const { capstan } of fleet.ships) {
      expect(undertowSpot('dress', capstan)).toBe(capstan);
    }
    expect(undertowSpot('dig' as never, from)).toBeUndefined();
  });

  it('knows where the hatch is, and lifts a ship by a deck for each window below', () => {
    expect(BED_HATCH.x).not.toBe(0);
    expect(goesTo(0) - goesTo(1)).toBeCloseTo(goesTo(1) - goesTo(2));
  });
});
