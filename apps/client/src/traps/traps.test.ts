import { BOATS } from '@fishly/content';
import type { TrapView } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { haulLine, haulTitle } from '../ui/HaulPanel';
import { emptyLabel, trapLines, waitingWords } from '../ui/trapWords';
import { hullAway, TrapBook } from './TrapBook';

const trap = (more: Partial<TrapView> = {}): TrapView => ({
  place: 1,
  kindId: 'wicker-pot',
  area: 'lanternquay',
  habitat: 'harbour',
  x: 5,
  z: 16,
  fish: 1,
  nextIn: 90_000,
  baitId: null,
  baitLeft: 0,
  ...more,
});

function book(kept: string | null = null) {
  let now = 1000;
  let written = kept;
  const made = new TrapBook({
    now: () => now,
    kept: { read: () => written, write: (value) => (written = value) },
  });
  return { book: made, wait: (ms: number) => (now += ms), written: () => written };
}

describe('a player’s traps on the page', () => {
  it('counts down to the next fish by its own clock', () => {
    const { book: traps, wait } = book();
    traps.hear([trap()]);
    expect(traps.minutesLeft(trap())).toBe(2);
    wait(40_000);
    expect(traps.minutesLeft(trap())).toBe(1);
    wait(600_000);
    expect(traps.minutesLeft(trap())).toBe(1);
    expect(traps.minutesLeft(trap({ nextIn: null }))).toBeUndefined();
  });

  it('knows which are near, and never offers one that is lost', () => {
    const { book: traps } = book();
    traps.hear([trap(), trap({ place: 2, x: 9 }), trap({ place: 3, lost: true })]);
    const near = traps.inReach(({ x }) => Math.abs(x - 2));
    expect(near.map(({ place }) => place)).toEqual([1]);
    expect(traps.waiting).toBe(3);
  });

  it('has as many places as the level opens', () => {
    const { book: traps } = book();
    expect(traps.places(9)).toEqual({ open: 0, next: 10 });
    expect(traps.places(14)).toEqual({ open: 2, next: 22 });
    expect(traps.places(26)).toEqual({ open: 4 });
    traps.hear([trap()]);
    expect(traps.hasFreePlace(10)).toBe(false);
    expect(traps.hasFreePlace(14)).toBe(true);
  });

  it('keeps what was set last for the next visit, and takes nothing broken for it', () => {
    const first = book();
    first.book.remember({ kindId: 'wicker-pot', baitId: 'lugworm' });
    expect(book(first.written()).book.last).toEqual({ kindId: 'wicker-pot', baitId: 'lugworm' });
    for (const bad of ['', 'nonsense', '{}', '{"kindId":3}']) {
      expect(book(bad).book.last).toBeUndefined();
    }
  });

  it('measures from the side of a boat', () => {
    const [boat] = BOATS;
    if (!boat) throw new Error('No boats');
    const at = { x: 0, z: 0, facing: 0 };
    expect(hullAway(boat, at, 0, 0)).toBe(0);
    expect(hullAway(boat, at, boat.beam / 2 + 2, 0)).toBeCloseTo(2);
    expect(hullAway(boat, { ...at, facing: Math.PI / 2 }, boat.length / 2 + 1, 0)).toBeCloseTo(1);
  });
});

describe('what is said of them', () => {
  it('says how each stands', () => {
    expect(trapLines(trap({ baitId: 'lugworm', baitLeft: 14 }), 6)).toEqual([
      'Harbour: next fish in 6 min',
      'Lugworm, 14 left',
    ]);
    expect(trapLines(trap(), undefined)).toEqual(['Harbour: full', 'No bait']);
    expect(trapLines(trap({ lost: true }), 3)).toEqual(['There is no water there any more.']);
  });

  it('counts the fish on the button and on coming back', () => {
    expect(emptyLabel([trap({ fish: 2 })])).toBe('Empty trap (2)');
    expect(emptyLabel([trap({ fish: 2 }), trap({ fish: 5 })])).toBe('Empty all (7)');
    expect(waitingWords([trap({ fish: 0 })])).toBeUndefined();
    expect(waitingWords([trap()])).toBe('1 fish waits in your traps, in the Harbour.');
    const all = [trap(), trap({ habitat: 'rocks' }), trap({ habitat: 'shallows' })];
    expect(waitingWords(all)).toBe('3 fish wait in your traps, in 3 waters.');
  });

  it('tells a haul', () => {
    expect(haulTitle(7, 3)).toBe('7 fish from 3 traps');
    expect(haulTitle(1, 1)).toBe('1 fish from a trap');
    expect(haulTitle(4, undefined)).toBe('4 fish in the net');
    const fish = { fishId: 'dock-sprat', grams: 80, size: 'normal', value: 5, xp: 10 } as const;
    expect(haulLine({ ...fish, clean: false, isNew: false })).toMatch(
      /^80 g {3}5.coins {3}\+10.XP$/,
    );
  });
});
