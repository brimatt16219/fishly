import { GUESTS, HANDS, ONCE, pageOf } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable, rollCatch } from './catch.ts';
import { guestsAbroad, guestsIn, guestsOf, onceDue } from './guests.ts';

const WEEK = 7 * 86_400_000;
/** Monday 21 December 2026, 00:00 UTC. */
const MONDAY = Date.UTC(2026, 11, 21);
const cast: CatchConditions = {
  area: 'lanternquay',
  habitat: 'harbour',
  time: 'day',
  weather: 'clear',
  season: 'spring',
  rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 600 },
};
const SEEDS = Array.from({ length: 4000 }, (_, seed) => seed);

describe('guests of the week', () => {
  it('stay from Monday to Sunday, and come round when all have been', () => {
    const now = guestsOf(GUESTS, MONDAY);
    expect(now).toHaveLength(GUESTS.atOnce);
    expect(guestsOf(GUESTS, MONDAY + WEEK - 1)).toEqual(now);
    expect(guestsOf(GUESTS, MONDAY + WEEK)).not.toEqual(now);
    const weeks = GUESTS.visits.length / GUESTS.atOnce;
    expect(guestsOf(GUESTS, MONDAY + weeks * WEEK)).toEqual(now);
    const [one] = now;
    if (!one) throw new Error('Nobody is away');
    expect(guestsIn(GUESTS, one, MONDAY)).toContain(one.fish);
    expect(guestsAbroad(GUESTS, MONDAY)['guest-of-the-week']?.where).toBe(one.where);
  });

  it('bite in every water they visit, at the cost of its Common fish alone', () => {
    for (const { fish, area, habitat } of GUESTS.visits) {
      const at = { ...cast, area, habitat };
      const plain = catchTable(CONTENT, at);
      const visited = catchTable(CONTENT, { ...at, visitors: [fish] });
      expect(visited.find((one) => one.fish.id === fish)?.chance ?? 0).toBeGreaterThan(0.001);
      for (const one of plain.filter((row) => row.fish.rarity !== 'common')) {
        const now = visited.find((row) => row.fish.id === one.fish.id)?.chance;
        expect(now).toBeCloseTo(one.chance, 9);
      }
    }
  });
});

describe('a fish that comes to one cast', () => {
  const comes = (chance: number, more: Partial<CatchConditions> = {}) =>
    SEEDS.map((seed) =>
      rollCatch(CONTENT, { ...cast, comes: [{ fishId: 'tidewarden', chance }], ...more }, seed),
    );

  it('takes the place of a Common one only, about as often as its chance says', () => {
    const plain = SEEDS.map((seed) => rollCatch(CONTENT, cast, seed));
    const asked = comes(0.25);
    let came = 0;
    let common = 0;
    plain.forEach((fish, i) => {
      const now = asked[i];
      if (fish?.rarity !== 'common') {
        expect(now).toEqual(fish);
        return;
      }
      common += 1;
      if (now?.fishId === 'tidewarden') came += 1;
      else expect(now).toEqual(fish);
    });
    expect(came / common).toBeGreaterThan(0.21);
    expect(came / common).toBeLessThan(0.29);
  });

  it('is there whatever the dice say once it is certain, but not in a trap or for a weak rod', () => {
    const isIt = (fish: { fishId: string } | undefined) => fish?.fishId === 'tidewarden';
    expect(comes(1).every(isIt)).toBe(true);
    expect(comes(1, { unheld: true }).every(isIt)).toBe(false);
    expect(comes(1, { rod: { ...cast.rod, strength: 5 } }).some(isIt)).toBe(false);
  });
});

describe('a fish that comes once in a life', () => {
  it('is due after so many of its area at the latest, and never again', () => {
    const rules = { once: ONCE, fish: CONTENT.fish };
    for (const { fish, area } of ONCE.fish) {
      const [first, second] = pageOf(CONTENT.fish, area);
      if (!first || !second) throw new Error('No page');
      const book = new Map([[first.id, { catches: 100 }]]);
      expect(onceDue(rules, area, book)).toEqual({ fishId: fish, left: ONCE.by - 100 });
      book.set(second.id, { catches: ONCE.by });
      expect(onceDue(rules, area, book)).toEqual({ fishId: fish, left: 0 });
      book.set(fish, { catches: 1 });
      expect(onceDue(rules, area, book)).toBeUndefined();
    }
    expect(onceDue(rules, 'lanternquay', new Map())).toBeUndefined();
  });
});

it('a dozen things and more are done in the hand', () => {
  expect(HANDS.acts.length).toBeGreaterThanOrEqual(12);
});
