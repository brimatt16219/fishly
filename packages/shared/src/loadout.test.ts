import type { Bait, Charm, RodStats } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { readBagRequest } from './bag.ts';
import type { BookRecord } from './book.ts';
import { type CatchConditions, catchTable } from './catch.ts';
import {
  baitKept,
  charmSlots,
  coatBoost,
  earnProgress,
  finishesBook,
  isEarned,
  loadoutStats,
} from './loadout.ts';
import { outlineOf } from './passers.ts';
import { rollVariant, type VariantConditions } from './variants.ts';

const ROD: RodStats = { lure: 10, luck: 10, control: 5, calm: 5, strength: 15 };

const bait = (id: string): Bait => {
  const found = CONTENT.baits.find((entry) => entry.id === id);
  if (!found) throw new Error(`No bait ${id}`);
  return found;
};
const charm = (id: string): Charm => {
  const found = CONTENT.charms.find((entry) => entry.id === id);
  if (!found) throw new Error(`No charm ${id}`);
  return found;
};

describe('what bait and charms do to the rod', () => {
  it('adds their stats, up or down, and never touches strength', () => {
    expect(loadoutStats(ROD, { charms: [] }, 'day')).toEqual(ROD);
    const loadout = { bait: bait('silver-minnow'), charms: [charm('worn-cork')] };
    expect(loadoutStats(ROD, loadout, 'day')).toEqual({
      lure: -2,
      luck: 40,
      control: 9,
      calm: 5,
      strength: 15,
    });
  });

  it('counts a charm of one island only there', () => {
    const loadout = { charms: [charm('keepers-pebble')] };
    expect(loadoutStats(ROD, loadout, 'day', undefined, 'coral-steps').luck).toBe(30);
    expect(loadoutStats(ROD, loadout, 'day', undefined, 'lanternquay').luck).toBe(10);
  });

  it('counts a charm of the night only then', () => {
    const loadout = { charms: [charm('moth-jar')] };
    expect(loadoutStats(ROD, loadout, 'day').luck).toBe(10);
    expect(loadoutStats(ROD, loadout, 'night').luck).toBe(25);
  });

  it('holds lure and calm under their limits', () => {
    const strong = { ...ROD, lure: 80, calm: 85 };
    const loadout = {
      bait: { ...bait('lead-dough'), stats: { lure: 40, calm: 40 } },
      charms: [],
    };
    expect(loadoutStats(strong, loadout, 'day')).toMatchObject({ lure: 90, calm: 90 });
  });

  it('multiplies the ordinary coats and works out the chance of keeping bait', () => {
    expect(coatBoost({ charms: [] })).toBe(1);
    expect(
      coatBoost({ bait: bait('changeling-grub'), charms: [charm('bright-scale')] }),
    ).toBeCloseTo(2.4);
    expect(baitKept({ charms: [] })).toBe(0);
    expect(baitKept({ charms: [charm('bait-tin')] })).toBeCloseTo(0.25);
  });

  it('opens charm slots at the levels in the data', () => {
    expect(
      [1, 9, 10, 39, 40, 99, 100, 300].map((level) => charmSlots(level, CONTENT.levels)),
    ).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });
});

describe('what a bait draws', () => {
  const cast: CatchConditions = {
    area: 'lanternquay',
    habitat: 'rocks',
    time: 'night',
    weather: 'clear',
    season: 'summer',
    rod: { ...ROD, strength: 40 },
  };
  const chances = (conditions: CatchConditions) =>
    new Map(catchTable(CONTENT, conditions).map((row) => [row.fish.id, row.chance]));

  it('makes the fish that prefer it likelier, at most twice as likely, and the rest less', () => {
    for (const { id, draw, kin, plain: isPlain } of CONTENT.baits) {
      if (isPlain) continue;
      for (const habitat of ['harbour', 'shallows', 'rocks']) {
        const plain = chances({ ...cast, habitat });
        const baited = chances({ ...cast, habitat, bait: id });
        expect([...baited.values()].reduce((sum, chance) => sum + chance, 0)).toBeCloseTo(1, 10);
        for (const [fishId, chance] of baited) {
          const before = plain.get(fishId) ?? 0;
          const species = CONTENT.fish.find((one) => one.id === fishId);
          // One for a family goes by the shape of a fish.
          const likes = kin
            ? species && outlineOf(species) === kin
            : CONTENT.secrets[fishId]?.prefers.bait?.includes(id);
          if (!draw) expect(chance).toBe(before);
          else if (likes) expect(chance / before).toBeLessThanOrEqual(2);
          else expect(chance).toBeLessThanOrEqual(before);
        }
      }
    }
    // The only Legendary: a bait for it must help though it shares its rarity with nothing.
    const before = chances(cast).get('tidewarden') ?? 0;
    expect(chances({ ...cast, bait: 'eel-strip' }).get('tidewarden')).toBeGreaterThan(before * 1.6);
  });

  it('never draws a rarity past the ceiling luck has', () => {
    const lucky = { ...cast, rod: { ...cast.rod, luck: 300 } };
    const share = (conditions: CatchConditions) => {
      const table = catchTable(CONTENT, conditions);
      const of = (rarity: string) =>
        table.filter((row) => row.fish.rarity === rarity).reduce((sum, row) => sum + row.chance, 0);
      return of('legendary') / of('common');
    };
    // At the ceiling already, so eel strip cannot lift Legendary against Common.
    expect(share({ ...lucky, bait: 'eel-strip' })).toBeCloseTo(share(lucky), 10);
  });

  it('does nothing for a bait that is not in the game', () => {
    expect(chances({ ...cast, bait: 'moon-cheese' })).toEqual(chances(cast));
  });
});

describe('what a bait can turn a fish into', () => {
  const at: VariantConditions = {
    time: 'day',
    weather: 'clear',
    season: 'summer',
    clean: false,
    sinceShiny: 0,
  };
  const rolls = 40_000;
  const share = (conditions: VariantConditions, wanted: (coat: string) => boolean): number => {
    let count = 0;
    for (let seed = 0; seed < rolls; seed++) {
      const { coat } = rollVariant(CONTENT, conditions, seed);
      if (coat && wanted(coat)) count++;
    }
    return count / rolls;
  };

  it('gives its own coat as often as the data says, and that coat never comes without it', () => {
    const own = bait('peppered-prawn').coat;
    if (!own) throw new Error('No coat');
    expect(
      share({ ...at, own: [{ from: 'bait', ...own }] }, (coat) => coat === own.id),
    ).toBeCloseTo(own.chance, 1.9);
    expect(share(at, (coat) => coat === own.id)).toBe(0);
  });

  it('never takes the place of an ordinary coat', () => {
    for (let seed = 0; seed < 5000; seed++) {
      const { coat } = rollVariant(CONTENT, at, seed);
      if (!coat) continue;
      const own = [{ from: 'bait', id: 'peppered', chance: 0.9 }] as const;
      expect(rollVariant(CONTENT, { ...at, own }, seed).coat).toBe(coat);
    }
  });

  it('can make the ordinary coats twice as common', () => {
    const plain = share(at, () => true);
    expect(share({ ...at, coatBoost: 2 }, () => true) / plain).toBeCloseTo(2, 0.7);
  });
});

describe('earning a charm or a bobber', () => {
  const record = (fishId: string, change: Partial<BookRecord> = {}): BookRecord => ({
    fishId,
    catches: 1,
    heaviestGrams: 100,
    giant: false,
    tiny: false,
    shiny: false,
    blessed: false,
    coats: [],
    sinceShiny: 1,
    ...change,
  });

  it('is measured by the book', () => {
    const book = [
      record('pier-darter', { catches: 250, giant: true, coats: ['glass', 'mossback'] }),
      record('wickfish', { catches: 10, shiny: true, coats: ['glass'] }),
    ];
    const at = (earn: Parameters<typeof earnProgress>[0]) => earnProgress(earn, CONTENT, book);
    expect(at({ by: 'page', area: 'lanternquay' })).toEqual({ have: 2, need: 17 });
    // The charm and the boat ask for as many as when the page held only 12.
    expect(at({ by: 'page', area: 'lanternquay', share: 0.7 })).toEqual({ have: 2, need: 12 });
    expect(at({ by: 'mastery', tier: 3, species: 2 })).toEqual({ have: 1, need: 2 });
    // The whole book is every page but those that nobody can set out to finish.
    const pages = [...new Set(CONTENT.fish.map(({ area }) => area))].filter(
      (area) => !['great-fish', 'wayfarers', 'high-days', 'hearsay'].includes(area),
    );
    const need = pages.reduce((sum, area) => sum + at({ by: 'page', area }).need, 0);
    expect(at({ by: 'book' }).need).toBe(need);
    expect(isEarned({ by: 'book' }, CONTENT, book)).toBe(false);
    expect(at({ by: 'rarity', rarity: 'epic' })).toEqual({ have: 1, need: 1 });
    expect(at({ by: 'rarity', rarity: 'legendary' })).toEqual({ have: 0, need: 1 });
    expect(at({ by: 'catches', catches: 100 })).toEqual({ have: 100, need: 100 });
    expect(at({ by: 'giant', species: 4 })).toEqual({ have: 1, need: 4 });
    expect(at({ by: 'shiny', species: 1 })).toEqual({ have: 1, need: 1 });
    expect(at({ by: 'coats', coats: 10 })).toEqual({ have: 2, need: 10 });
  });

  it('knows the page that was the last of the whole book', () => {
    const { fish } = CONTENT;
    const but = (...without: string[]) =>
      fish.filter(({ id }) => !without.includes(id)).map(({ id }) => record(id));
    expect(finishesBook('lanternquay', fish, but())).toBe(true);
    // The records may not have the very last fish yet.
    expect(finishesBook('lanternquay', fish, but('pier-darter'))).toBe(true);
    expect(finishesBook('coral-steps', fish, but('pier-darter'))).toBe(false);
    // Great fish, travellers and the fish of festivals neither finish the book nor hold it up.
    const always = fish.filter(({ area }) =>
      ['great-fish', 'wayfarers', 'high-days'].includes(area),
    );
    expect(finishesBook('lanternquay', fish, but(...always.map(({ id }) => id)))).toBe(true);
    expect(finishesBook('great-fish', fish, but())).toBe(false);
  });

  it('is earned only when all of it is done', () => {
    const page = { by: 'page', area: 'lanternquay' } as const;
    const all = CONTENT.fish.map((fish) => record(fish.id));
    expect(isEarned(page, CONTENT, all)).toBe(true);
    expect(isEarned(page, CONTENT, all.slice(1))).toBe(false);
    // Half of a page of 17 is nine.
    const half = { by: 'page', area: 'coral-steps', share: 0.5 } as const;
    const steps = CONTENT.fish.filter((fish) => fish.area === 'coral-steps').map(({ id }) => id);
    const some = (count: number) => steps.slice(0, count).map((id) => record(id));
    expect(earnProgress(half, CONTENT, some(3))).toEqual({ have: 3, need: 9 });
    expect(isEarned(half, CONTENT, some(8))).toBe(false);
    expect(isEarned(half, CONTENT, some(9))).toBe(true);
    expect(earnProgress(half, CONTENT, some(17))).toEqual({ have: 9, need: 9 });
    // An area with no fish written yet has nothing to finish.
    const without = CONTENT.fish.filter(({ area }) => area !== 'godsdeep');
    const unwritten = { ...CONTENT, fish: without };
    expect(isEarned({ by: 'page', area: 'godsdeep' }, unwritten, all)).toBe(false);
  });
});

describe('gear requests from a browser', () => {
  it('are read only in the shapes the room understands', () => {
    expect(readBagRequest({ type: 'buyBait', baitId: 'lugworm', count: 10, extra: 1 })).toEqual({
      type: 'buyBait',
      baitId: 'lugworm',
      count: 10,
    });
    for (const count of [0, -10, 2, 1.5, 1e9, '10', undefined]) {
      expect(readBagRequest({ type: 'buyBait', baitId: 'lugworm', count })).toBeUndefined();
    }
    expect(readBagRequest({ type: 'bait', baitId: null })).toEqual({ type: 'bait', baitId: null });
    expect(readBagRequest({ type: 'bait' })).toBeUndefined();
    expect(readBagRequest({ type: 'bobber', bobberId: '../x' })).toBeUndefined();
    expect(readBagRequest({ type: 'charm', charmId: 'moth-jar', on: 'yes' })).toBeUndefined();
    expect(readBagRequest({ type: 'charm', charmId: 'moth-jar', on: true })).toEqual({
      type: 'charm',
      charmId: 'moth-jar',
      on: true,
    });
  });
});
