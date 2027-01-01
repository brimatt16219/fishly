import { FIRST_KINDS, FIRST_TITLES, FIRSTS, type First, PENNANT } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { placesFound } from './chart.ts';
import {
  type FirstsKept,
  type FirstsLanded,
  type FirstsNow,
  isKept,
  isLanded,
  isPennantWorthy,
  isStood,
  readFirsts,
  takesIn,
  within,
  writeFirsts,
} from './firsts.ts';

const named = (id: string): First => {
  const first = FIRSTS.find((one) => one.id === id);
  if (!first) throw new Error(`No first ${id}`);
  return first;
};

const NOW: FirstsNow = { weather: 'clear', season: 'spring', hour: 10, others: 0, still: 0 };
const FISH: FirstsLanded = {
  rarity: 'common',
  grams: 500,
  clean: false,
  lava: false,
  shoal: false,
  second: false,
  weather: 'clear',
  pets: [],
  inARow: 1,
};
const KEPT: FirstsKept = {
  deeds: {},
  book: [],
  visited: [],
  people: new Set(),
  counts: {
    quests: 0,
    people: 0,
    rods: 1,
    bosses: 0,
    places: 0,
    pets: 0,
    pages: 0,
    friends: 0,
    tiny: 0,
    blessed: 0,
  },
};

describe('the page of Firsts', () => {
  it('has about a hundred, of four kinds, each with an id, a name and words of its own', () => {
    expect(FIRSTS.length).toBeGreaterThanOrEqual(95);
    for (const what of ['id', 'name', 'words'] as const) {
      expect(new Set(FIRSTS.map((first) => first[what])).size).toBe(FIRSTS.length);
    }
    for (const kind of FIRST_KINDS) {
      expect(FIRSTS.filter((first) => first.kind === kind).length).toBeGreaterThanOrEqual(20);
    }
    // Saved as "id:day", so no id may have a colon.
    for (const { id, name } of FIRSTS) {
      expect(id).toMatch(/^[a-z0-9-]+$/);
      expect(CONTENT.titles.map((title) => title.name)).not.toContain(name);
    }
  });

  it('names only what is in the game', () => {
    const { sea, boats, baits, bobbers, rods, townsfolk, social, pets } = CONTENT;
    const has = (list: readonly { id: string }[], id: string | undefined): void => {
      if (id !== undefined) expect(list.map((one) => one.id)).toContain(id);
    };
    for (const { how } of FIRSTS) {
      if (how.by === 'been') has(sea.places, how.place);
      if (how.by === 'person') has(townsfolk.people, how.person);
      if (how.by === 'stood') {
        has([...sea.places, ...sea.districts], how.place);
        has(boats, how.boat);
        has(social.emotes, how.pose);
      }
      if (how.by === 'landed') {
        has(boats, how.boat);
        has(baits, how.bait);
        has(bobbers, how.bobber);
        has(rods, how.rod);
        has(pets.kinds, how.pet);
      }
      if (how.by === 'count' && how.of === 'pets') {
        expect(how.least).toBeLessThanOrEqual(pets.kinds.length);
      }
      if (how.by === 'count' && how.of === 'places') {
        // A big island counts by its districts, as the room counts them.
        const all = [...sea.places, ...sea.districts].map(({ id }) => id);
        expect(how.least).toBeLessThan(placesFound(sea, all));
      }
    }
  });

  it('gives its last title long before the last of them', () => {
    const most = Math.max(
      ...FIRST_TITLES.map(({ earn }) => (earn.by === 'firsts' ? earn.count : 0)),
    );
    expect(most).toBeLessThan(FIRSTS.length * 0.7);
  });

  it('keeps the day of each, and reads it back', () => {
    const has = new Map([
      ['rain', 20_800],
      ['fog', 0],
    ]);
    expect(readFirsts(writeFirsts(has))).toEqual(has);
    expect(readFirsts(undefined).size).toBe(0);
  });

  it('tells hours that go past midnight', () => {
    expect(within({ from: 22, to: 4 }, 23)).toBe(true);
    expect(within({ from: 22, to: 4 }, 3.9)).toBe(true);
    expect(within({ from: 22, to: 4 }, 4)).toBe(false);
    expect(within({ from: 5, to: 6 }, 4.9)).toBe(false);
  });

  it('knows an old place that has become a part of a big island', () => {
    const now = { ...NOW, hour: 23, place: 'duskquill' };
    expect(isStood(named('two-skies'), now)).toBe(false);
    expect(isStood(named('two-skies'), { ...now, district: 'skyglass-flats' })).toBe(true);
  });

  it('counts what one stands in', () => {
    expect(isStood(named('rain'), NOW)).toBe(false);
    expect(isStood(named('rain'), { ...NOW, weather: 'rain' })).toBe(true);
    expect(isStood(named('dance-in-rain'), { ...NOW, weather: 'rain' })).toBe(false);
    expect(isStood(named('dance-in-rain'), { ...NOW, weather: 'rain', pose: 'dance' })).toBe(true);
    const midnight = { ...NOW, hour: 0.5, pose: 'dance' };
    expect(isStood(named('dance-alone'), midnight)).toBe(true);
    expect(isStood(named('dance-alone'), { ...midnight, others: 1 })).toBe(false);
    expect(isStood(named('did-nothing'), { ...NOW, pose: 'sit', still: 119 })).toBe(false);
    expect(isStood(named('did-nothing'), { ...NOW, pose: 'sit', still: 120 })).toBe(true);
  });

  it('tells a guest from somebody aboard their own boat', () => {
    expect(isStood(named('as-a-guest'), NOW)).toBe(false);
    expect(isStood(named('as-a-guest'), { ...NOW, boat: 'ketch', own: true })).toBe(false);
    expect(isStood(named('as-a-guest'), { ...NOW, boat: 'ketch', own: false })).toBe(true);
  });

  it('counts a fish by what it is and what it was landed with', () => {
    const duck = { ...FISH, bobber: 'bath-duck', boat: 'bathtub' };
    expect(isLanded(named('duck-in-bath'), duck)).toBe(true);
    expect(isLanded(named('duck-in-bath'), { ...duck, boat: 'ketch' })).toBe(false);
    const legend = { ...FISH, rod: 'driftwood-rod', rarity: 'mythic' as const };
    expect(isLanded(named('driftwood-legend'), legend)).toBe(true);
    expect(isLanded(named('driftwood-legend'), { ...legend, rarity: 'epic' })).toBe(false);
    expect(isLanded(named('for-the-cat'), { ...FISH, grams: 30, pets: ['cat'] })).toBe(true);
    expect(isLanded(named('for-the-cat'), { ...FISH, grams: 30 })).toBe(false);
    expect(isLanded(named('same-again'), { ...FISH, inARow: 3 })).toBe(false);
    expect(isLanded(named('same-again'), { ...FISH, inARow: 4 })).toBe(true);
  });

  it('counts what a save tells', () => {
    const { fish, book } = CONTENT;
    const rules = { fish, book };
    expect(FIRSTS.filter((first) => isKept(first, rules, KEPT))).toEqual([]);
    const counts = { ...KEPT.counts, places: 5 };
    const some = { ...KEPT, counts, visited: ['swelter'], people: new Set(['pip']) };
    const got = FIRSTS.filter((first) => isKept(first, rules, some)).map(({ id }) => id);
    expect(got.sort()).toEqual(['away', 'five-shores', 'met-pip', 'the-jungle'].sort());
  });
});

describe('a pennant', () => {
  it('goes up for a Legendary fish or a rarer one', () => {
    expect(isPennantWorthy(PENNANT, 'epic')).toBe(false);
    expect(isPennantWorthy(PENNANT, 'legendary')).toBe(true);
    expect(isPennantWorthy(PENNANT, 'divine')).toBe(true);
  });

  it('is taken in as the clock goes over dawn or dusk, and at no other time', () => {
    expect(takesIn(PENNANT, 4.99, 5.01)).toBe(true);
    expect(takesIn(PENNANT, 17.9, 18)).toBe(true);
    expect(takesIn(PENNANT, 18, 18.1)).toBe(false);
    expect(takesIn(PENNANT, 23.9, 0.1)).toBe(false);
    expect(takesIn(PENNANT, 23.9, 5.5)).toBe(true);
  });
});
