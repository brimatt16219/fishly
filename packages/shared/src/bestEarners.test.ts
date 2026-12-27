import { AQUARIUM, FISH, type FishSpecies, HALL_GUESTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { bestEarners, type Earner, type OwnTank } from './bestEarners.ts';
import { fishLength, type TankView } from './hall.ts';
import { choiceState, hallGuest, hallGuestWords } from './hallGuests.ts';
import { hallRates, totalRate } from './income.ts';
import { createRandom } from './random.ts';
import { averageGrams } from './weight.ts';

const speciesOf = (fishId: string): FishSpecies => {
  const species = FISH.find(({ id }) => id === fishId);
  if (!species) throw new Error(`No ${fishId}`);
  return species;
};
let made = 0;
const fish = (fishId: string, more: Partial<Earner> = {}): Earner => {
  made += 1;
  const grams = averageGrams(speciesOf(fishId), CONTENT.rules);
  return { id: `f${String(made).padStart(4, '0')}`, fishId, grams, favourite: false, ...more };
};
const tank = (id: string, holds: number, fits = 99, habitat = 'bare'): OwnTank => ({
  id,
  holds,
  fits,
  habitat,
});
const none = () => 0;
const plan = (
  tanks: OwnTank[],
  held: { tankId: string; fish: Earner }[],
  bag: Earner[],
  room = 99,
) => bestEarners(tanks, held, bag, room, CONTENT, none);
const alone = (one: Earner): number =>
  totalRate(hallRates([{ ...one, habitat: '' }], CONTENT, none).values()).coins;
const lengthOf = (one: Earner): number => fishLength(speciesOf(one.fishId), one.grams);

/** Some fish of the first waters, the best earner first. */
const some = FISH.filter(({ area }) => area === 'lanternquay')
  .map(({ id }) => fish(id))
  .sort((a, b) => alone(b) - alone(a));
const [dear, good, fair, cheap] = some as [Earner, Earner, Earner, Earner];
const cheapest = some[some.length - 1] as Earner;

describe('best earners into the tanks', () => {
  it('puts the dearest in, and what gives way into the bag', () => {
    const now = plan([tank('a', 2)], [{ tankId: 'a', fish: cheapest }], [cheap, good, dear, fair]);
    expect(now.moves).toHaveLength(3);
    expect(now.moves).toContainEqual({ id: dear.id, to: 'a' });
    expect(now.moves).toContainEqual({ id: good.id, to: 'a' });
    expect(now.moves).toContainEqual({ id: cheapest.id, to: null });
    expect(now).toMatchObject({ put: 2, taken: 1, favourites: 0 });
    expect(now.after).toBeGreaterThan(now.before);
  });

  it('never moves a favourite, either way, and counts those left in the bag', () => {
    const kept = { ...cheapest, favourite: true };
    const loved = { ...dear, favourite: true };
    const now = plan([tank('a', 2)], [{ tankId: 'a', fish: kept }], [loved, good, fair]);
    expect(now.moves).toEqual([{ id: good.id, to: 'a' }]);
    expect(now.favourites).toBe(1);
  });

  it('leaves a fish that is too long for every tank in the bag', () => {
    const byLength = [...some].sort((a, b) => lengthOf(b) - lengthOf(a));
    const [longest, next, ...rest] = byLength as [Earner, Earner, ...Earner[]];
    const fits = lengthOf(next);
    const now = plan([tank('a', some.length, fits)], [], [longest, next, ...rest]);
    expect(now.moves.length).toBeGreaterThan(0);
    expect(now.moves.some(({ id }) => id === longest.id)).toBe(false);
    // With one large tank for it, nothing shorter takes the place that only that one has.
    const both = plan([tank('a', 1, fits), tank('b', 1)], [], [longest, next]);
    expect(both.moves).toContainEqual({ id: longest.id, to: 'b' });
    expect(both.moves).toContainEqual({ id: next.id, to: 'a' });
  });

  it('takes the habitat of a fish’s own waters where it can', () => {
    const own = AQUARIUM.habitats.find(({ area }) => area);
    const native = FISH.find(({ area }) => area === own?.area);
    if (!own || !native) throw new Error('No habitat has its waters');
    const one = fish(native.id);
    const now = plan([tank('a', 1), tank('b', 1, 99, own.id)], [], [one]);
    expect(now.moves).toEqual([{ id: one.id, to: 'b' }]);
  });

  it('does nothing when they are in already, or when there is no tank', () => {
    const first = plan([tank('a', 3)], [], some);
    const isIn = ({ id }: Earner): boolean => first.moves.some((move) => move.id === id);
    const held = some.filter(isIn).map((one) => ({ tankId: 'a', fish: one }));
    expect(held).toHaveLength(3);
    expect(
      plan(
        [tank('a', 3)],
        held,
        some.filter((one) => !isIn(one)),
      ).moves,
    ).toEqual([]);
    expect(plan([], [], some).moves).toEqual([]);
    // One for one needs no room in the bag.
    const swap = plan([tank('a', 1)], [{ tankId: 'a', fish: cheapest }], [dear], 0);
    expect(swap).toMatchObject({ put: 1, taken: 1 });
  });

  it('agrees with what the room pays, and never makes an hour bring less', () => {
    const random = createRandom(11);
    const kinds = FISH.slice(0, 40);
    for (let turn = 0; turn < 60; turn++) {
      const one = (): Earner =>
        fish(kinds[Math.floor(random() * kinds.length)]?.id ?? '', {
          favourite: random() < 0.15,
        });
      const tanks = [tank('a', 4, 1.2), tank('b', 5, 3, AQUARIUM.habitats[1]?.id), tank('c', 3)];
      const held = tanks.flatMap(({ id }) => [1, 2].map(() => ({ tankId: id, fish: one() })));
      const bag = Array.from({ length: 20 }, one);
      const now = plan(tanks, held, bag, 5);
      const at = new Map<string, string | null>(held.map((entry) => [entry.fish.id, entry.tankId]));
      for (const { id, to } of now.moves) at.set(id, to);
      const all = [...held.map((entry) => entry.fish), ...bag];
      const inside = all.flatMap((entry) => {
        const where = tanks.find(({ id }) => id === at.get(entry.id));
        return where ? [{ ...entry, habitat: where.habitat }] : [];
      });
      expect(now.after).toBeCloseTo(totalRate(hallRates(inside, CONTENT, none).values()).coins, 6);
      expect(now.after).toBeGreaterThanOrEqual(now.before);
      for (const { id, holds } of tanks) {
        expect([...at.values()].filter((where) => where === id).length).toBeLessThanOrEqual(holds);
      }
      for (const { id } of now.moves) {
        expect(all.find((entry) => entry.id === id)?.favourite).toBe(false);
      }
    }
  });
});

describe('who comes to look', () => {
  const tanks = [
    {
      id: 'a',
      fish: [
        { ...dear, size: 'normal' },
        { ...good, size: 'giant', shiny: true },
      ],
    },
  ] as unknown as TankView[];

  it('is one a day, who speaks of a fish that is in a tank', () => {
    const people = new Set<string>();
    for (let day = 1; day <= 90; day++) {
      const guest = hallGuest(HALL_GUESTS, FISH, tanks, 'p1', `day ${day}`);
      expect(guest).toEqual(hallGuest(HALL_GUESTS, FISH, tanks, 'p1', `day ${day}`));
      if (!guest) throw new Error('Nobody came');
      people.add(guest.person);
      expect([dear.id, good.id]).toContain(guest.fish);
      const words = hallGuestWords(HALL_GUESTS, guest, 'Humble Dab');
      expect(words).toContain('Humble Dab');
      expect(words).not.toContain('{');
    }
    // Those from the far steps come only to look at a fish of their own waters.
    const near = HALL_GUESTS.filter(({ from }) => !from).map(({ person }) => person);
    expect([...people].sort()).toEqual([...near].sort());
  });

  it('is nobody while the tanks are empty', () => {
    expect(hallGuest(HALL_GUESTS, FISH, [], 'p1', '2026-12-26')).toBeUndefined();
  });

  it('gives a prize to choose once, and only after the quest', () => {
    const [first] = CONTENT.prizeChoices;
    if (!first) throw new Error('No choice');
    const has = (id: string): number => (id === first.of[1] ? 1 : 0);
    expect(choiceState(AQUARIUM, first.quest, false, none)).toBe('waits');
    expect(choiceState(AQUARIUM, first.quest, true, none)).toBe('choose');
    expect(choiceState(AQUARIUM, first.quest, true, has)).toBe('taken');
  });
});
