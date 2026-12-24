import { BOATS, type GearGives, PETS, type PetKind, SEA_MAP, TIMES_OF_DAY } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { gearOf } from './gear.ts';
import {
  aloneGives,
  type Caller,
  deckSpots,
  isWon,
  newPet,
  petEats,
  petFed,
  petFull,
  petGives,
  petGrown,
  petKind,
  petLevel,
  petSpot,
  petsText,
  petTakesTo,
  readPetName,
  readPetRequest,
  readPets,
} from './pets.ts';
import { fitsDeck } from './sail.ts';
import { WalkMap } from './walk.ts';

const HOUR = 3_600_000;
const kind = (id: string): PetKind => {
  const found = petKind(PETS, id);
  if (!found) throw new Error(`No ${id}`);
  return found;
};
const calls = (change: Partial<Caller> = {}): Caller => ({
  x: 0,
  z: 0,
  facing: 0,
  still: 0,
  pose: '',
  ...change,
});
const AHEAD = { x: 0, z: 2, turn: 0 };

describe('meeting an animal', () => {
  const walk = new WalkMap(SEA_MAP);

  it('can be walked up to wherever it waits, and the pup has water under it', () => {
    for (const { id, meets } of PETS.kinds) {
      for (const { x, z } of meets.spots) {
        if (meets.asks.by === 'boat') {
          expect(walk.waterAt(x, z), id).toBeDefined();
          continue;
        }
        expect(walk.fits(x, z), `${id} at ${x}, ${z}`).toBe(true);
        // And there is room to stand beside it.
        const beside = [
          [1.2, 0],
          [-1.2, 0],
          [0, 1.2],
          [0, -1.2],
        ].filter(([dx = 0, dz = 0]) => walk.fits(x + dx, z + dz));
        expect(beside.length, `${id} at ${x}, ${z}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('is somewhere else at each time of day, and nowhere outside its hours', () => {
    expect(new Set(TIMES_OF_DAY.map((time) => petSpot(kind('cat'), time))).size).toBe(4);
    expect(petSpot(kind('dog'), 'day')).toBeUndefined();
    expect(petSpot(kind('dog'), 'night')).toBeDefined();
    const goat = kind('goat');
    expect(petSpot(goat, 'day', 1)).toBe(goat.meets.spots[1]);
    expect(petSpot(goat, 'day', 99)).toBe(goat.meets.spots.at(-1));
  });

  it('wants the one thing it asks for', () => {
    expect(petTakesTo(kind('cat'), AHEAD, calls({ still: 1 }))).toBe(false);
    expect(petTakesTo(kind('cat'), AHEAD, calls({ still: 5 }))).toBe(true);
    expect(petTakesTo(kind('dog'), AHEAD, calls({ still: 60 }))).toBe(false);
    expect(petTakesTo(kind('dog'), AHEAD, calls({ pose: 'sit:quay-1' }))).toBe(true);
    expect(petTakesTo(kind('penguin'), AHEAD, calls({ pose: 'wave' }))).toBe(false);
    expect(petTakesTo(kind('penguin'), AHEAD, calls({ pose: 'bow' }))).toBe(true);
    // A back turned to it, and not a face.
    expect(petTakesTo(kind('tortoise'), AHEAD, calls({ still: 9 }))).toBe(false);
    expect(petTakesTo(kind('tortoise'), AHEAD, calls({ still: 9, facing: Math.PI }))).toBe(true);
    // A boat that lies still, and nobody swimming.
    expect(petTakesTo(kind('seal'), AHEAD, calls({ still: 9 }))).toBe(false);
    expect(petTakesTo(kind('seal'), AHEAD, calls({ boat: { moves: true } }))).toBe(false);
    expect(petTakesTo(kind('seal'), AHEAD, calls({ boat: { moves: false } }))).toBe(true);
    expect(petTakesTo(kind('cat'), AHEAD, calls({ still: 9, boat: { moves: false } }))).toBe(false);
  });
});

describe('winning one', () => {
  it('takes several visits with what it eats, and hours between them', () => {
    let cat = newPet('cat');
    let now = 1_000_000 * HOUR;
    for (let visit = 1; visit <= kind('cat').visits; visit++) {
      expect(isWon(PETS, cat)).toBe(false);
      expect(petFull(PETS, cat, now)).toBe(0);
      cat = petFed(PETS, cat, now);
      expect(petFull(PETS, cat, now + HOUR)).toBe((PETS.restHours - 1) * HOUR);
      now += PETS.restHours * HOUR;
    }
    expect(isWon(PETS, cat)).toBe(true);
    // Nothing was grown by before it was anybody's, and a meal from now on is for that.
    expect(cat.grown).toBe(0);
    expect(petFed(PETS, cat, now).grown).toBe(PETS.grows.meal);
  });

  it('never waits longer than a rest, though a clock was set back', () => {
    const fed = petFed(PETS, newPet('cat'), 100 * HOUR);
    expect(petFull(PETS, fed, 0)).toBe(PETS.restHours * HOUR);
  });

  it('eats what it eats and nothing else', () => {
    expect(petEats(kind('cat'), { fish: { area: 'lanternquay', grams: 600 } })).toBe(true);
    expect(petEats(kind('cat'), { fish: { area: 'lanternquay', grams: 601 } })).toBe(false);
    expect(petEats(kind('cat'), { fish: { area: 'open-sea', grams: 100 } })).toBe(false);
    expect(petEats(kind('cat'), { bait: 'bread-crust' })).toBe(false);
    expect(petEats(kind('duck'), { bait: 'bread-crust' })).toBe(true);
    expect(petEats(kind('duck'), { fish: { area: 'lanternquay', grams: 10 } })).toBe(false);
  });
});

describe('growing up', () => {
  it('goes up level by level and stops at the last', () => {
    expect(petLevel(PETS, 0)).toEqual({ level: 1, into: 0, of: PETS.levels[1] });
    PETS.levels.forEach((need, i) => {
      expect(petLevel(PETS, need).level).toBe(i + 1);
    });
    const last = petGrown(PETS, newPet('cat'), 1_000_000);
    expect(last.grown).toBe(PETS.levels.at(-1));
    expect(petLevel(PETS, last.grown)).toEqual({ level: PETS.levels.length, into: 0, of: 0 });
  });

  it('gives a little more at every level, from the first of its numbers to the last', () => {
    for (const one of PETS.kinds) {
      expect(petGives(PETS, one, 1), one.id).toEqual(one.gives.first);
      expect(petGives(PETS, one, PETS.levels.length), one.id).toEqual(one.gives.last);
    }
    expect(petGives(PETS, kind('duck'), 4)).toEqual({
      when: { weather: ['rain', 'storm'], stats: { calm: 4 } },
    });
  });

  it('counts for the one that goes along, and never as luck', () => {
    const [rod] = CONTENT.rods;
    const sky = CONTENT.weather.kinds.find(({ id }) => id === 'rain');
    if (!rod || !sky) throw new Error('No rod or no rain');
    const moment = { area: 'lanternquay', time: 'day', sky, streak: 0 } as const;
    const cast = (pet?: GearGives) =>
      gearOf({ rod, enchants: [], charms: [], ...(pet && { pet }) }, moment);
    const bare = cast();
    for (const { id, visits } of PETS.kinds) {
      const grown = petGrown(PETS, { ...newPet(id), visits }, 1_000_000);
      expect(aloneGives(PETS, [grown]), id).toBeUndefined();
      const gives = aloneGives(PETS, [
        grown,
        { ...newPet('cat'), along: false },
        { ...grown, along: true },
      ]);
      const gear = cast(gives);
      expect(gear, id).not.toEqual(bare);
      const { luck } = bare.stats;
      expect(gear.stats.luck, id).toBe(luck);
      const { shiny, blessed, coatBoost, giants, second } = gear;
      expect({ shiny, blessed, coatBoost, giants, second }, id).toEqual({
        shiny: bare.shiny,
        blessed: bare.blessed,
        coatBoost: bare.coatBoost,
        giants: bare.giants,
        second: bare.second,
      });
    }
    // One that has only been met gives nothing, whatever is said of it.
    expect(aloneGives(PETS, [{ ...newPet('cat'), along: true }])).toBeUndefined();
  });
});

describe('an animal aboard', () => {
  it('has a place of its own on every deck, off the helm', () => {
    for (const boat of BOATS) {
      const spots = deckSpots(boat, PETS.kinds.length);
      expect(spots.length, boat.id).toBeGreaterThanOrEqual(1);
      for (const { x, z } of spots) {
        expect(fitsDeck(boat, x, z), boat.id).toBe(true);
        expect(Math.hypot(x - boat.helm.x, z - boat.helm.z), boat.id).toBeGreaterThan(0.5);
      }
    }
  });
});

describe('what pages send and see', () => {
  it('reads back what others are shown', () => {
    const seen = [
      { kind: 'cat', hat: 'paper', name: "Miss O'Fin" },
      { kind: 'dog', hat: '', name: '' },
    ];
    expect(readPets(petsText(seen))).toEqual(seen);
    expect(readPets('')).toEqual([]);
  });

  it('takes a plain short name and no other', () => {
    expect(readPetName(PETS, '  Biscuit   II ')).toBe('Biscuit II');
    for (const typed of ['', '   ', 'A name too long', 'a|b', 'x\ny|z', '<b>', '-']) {
      expect(readPetName(PETS, typed), typed).toBeUndefined();
    }
  });

  it('reads requests and nothing else', () => {
    expect(readPetRequest({ type: 'along', kind: null })).toEqual({ type: 'along', kind: null });
    expect(readPetRequest({ type: 'feed', kind: 'cat', itemId: 'a' })).toBeDefined();
    for (const wrong of [
      null,
      7,
      {},
      { type: 'feed', kind: 'cat' },
      { type: 'feed', kind: null, itemId: 'a' },
      { type: 'name', kind: 'cat', name: 'x'.repeat(81) },
      { type: 'hat', kind: 'cat', hat: 3 },
      { type: 'stroke', kind: 'cat' },
    ]) {
      expect(readPetRequest(wrong)).toBeUndefined();
    }
  });
});
