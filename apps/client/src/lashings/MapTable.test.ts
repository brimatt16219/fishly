import { describe, expect, it } from 'vitest';
import { liesRight, scatter, swapped, turned } from './MapTable.ts';

/** Numbers between 0 and 1 that are the same in every run. */
function numbers(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

describe('the map table', () => {
  it.each([4, 5])('lets a map in %i corners be laid by touches alone', (count) => {
    const corners = Array.from({ length: count }, (_, i) => i);
    for (let seed = 1; seed <= 50; seed++) {
      let table = scatter(corners, count, numbers(seed));
      expect(liesRight(table)).toBe(false);
      let inHand: number | undefined;
      // As the page has it: take up, turn what is held, or lay it in another place.
      const touch = (place: number): void => {
        if (liesRight(table)) return;
        if (inHand === undefined) inHand = place;
        else if (inHand === place) table = turned(table, place);
        else {
          table = swapped(table, inHand, place);
          inHand = undefined;
        }
      };
      for (const corner of corners) {
        const from = table.findIndex((one) => one?.corner === corner);
        touch(from);
        for (let i = 0; i < 4 && table[from]?.turns !== 0; i++) touch(from);
        // Whatever is in the hand goes down somewhere before the next is taken up.
        if (!liesRight(table)) touch((from + 1) % count);
      }
      for (const corner of corners) {
        const from = table.findIndex((one) => one?.corner === corner);
        if (from === corner) continue;
        touch(from);
        touch(corner);
      }
      expect(liesRight(table)).toBe(true);
    }
  });
});
