import { NOTHING_KEPT, RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable } from './catch.ts';
import { gearOf, isCold } from './gear.ts';
import { keptAfterCatch, keptAfterLoss, keptShown, remembers } from './rodKept.ts';

/** The instruments and the warm rods (task 5.64). */
const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};
const at = (cold: boolean) =>
  ({
    area: 'coral-steps',
    time: 'day',
    sky: { id: 'clear', effects: {} },
    streak: 0,
    cold,
  }) as unknown as Parameters<typeof gearOf>[1];
const gear = (id: string, cold = false, kept = NOTHING_KEPT) =>
  gearOf({ rod: rodOf(id), enchants: [], charms: [], kept }, at(cold));

describe('a refrain', () => {
  const { gives = {} } = rodOf('tin-banjo-rod');
  const water = {
    area: 'lanternquay',
    habitat: 'harbour',
    time: 'day',
    weather: 'clear',
    season: 'summer',
    rod: rodOf('tin-banjo-rod').stats,
  } as unknown as CatchConditions;

  it('is of the kind landed last, clean or not', () => {
    const one = keptAfterCatch(NOTHING_KEPT, gives, { clean: false, fish: 'pip' } as never);
    expect(one.kept.kinds).toEqual(['pip']);
    expect(gear('tin-banjo-rod', false, one.kept).refrain).toEqual({ fishId: 'pip', times: 3 });
    expect(gear('tin-banjo-rod').refrain).toBeUndefined();
  });

  it('makes that kind likelier, and its rarity no likelier than it was', () => {
    const before = catchTable(CONTENT, water);
    const rarityOf = (id: string) => CONTENT.fish.find((fish) => fish.id === id)?.rarity;
    const fishId = before.find((row) => rarityOf(row.fish.id) === 'common')?.fish.id ?? '';
    const after = catchTable(CONTENT, { ...water, gear: { refrain: { fishId, times: 3 } } });
    const chance = (table: typeof before, id: string) =>
      table.find((row) => row.fish.id === id)?.chance ?? 0;
    expect(chance(after, fishId)).toBeGreaterThan(chance(before, fishId) * 1.2);
    for (const rarity of new Set(before.map((row) => rarityOf(row.fish.id)))) {
      const sum = (table: typeof before) =>
        table
          .filter((row) => rarityOf(row.fish.id) === rarity)
          .reduce((all, row) => all + row.chance, 0);
      expect(sum(after)).toBeCloseTo(sum(before), 9);
    }
  });
});

describe('an encore', () => {
  const { gives = {} } = rodOf('soup-drum-rod');
  const landed = (kept: typeof NOTHING_KEPT, clean: boolean) =>
    keptAfterCatch(kept, gives, { clean, fish: 'pip' } as never).kept;

  it('comes after four clean catches, for one bite, and begins again', () => {
    let kept = NOTHING_KEPT;
    for (const clean of [true, false, true, true]) kept = landed(kept, clean);
    expect(kept.turns).toBe(3);
    expect(gear('soup-drum-rod', false, kept).encore).toBe(1);
    kept = landed(kept, true);
    expect(gear('soup-drum-rod', false, kept).encore).toBe(0.2);
    expect(landed(kept, true).turns).toBe(0);
  });
});

describe('what comes in again', () => {
  const { gives = {} } = rodOf('squeezebox-rod');

  it('is the fish that got away last, until something is landed', () => {
    expect(remembers(gives)).toBe(true);
    const lost = keptAfterLoss(NOTHING_KEPT, gives, 0, 'pip');
    expect(gear('squeezebox-rod', false, lost).returns).toEqual({ fishId: 'pip', chance: 0.5 });
    const { kept } = keptAfterCatch(lost, gives, { clean: true, fish: 'pip' } as never);
    expect(gear('squeezebox-rod', false, kept).returns).toBeUndefined();
  });

  it('is never named to a page', () => {
    const lost = keptAfterLoss(NOTHING_KEPT, gives, 0, 'pip');
    expect(JSON.stringify(keptShown(lost, gives))).not.toContain('pip');
    expect(keptShown(lost, gives).kinds).toHaveLength(1);
    expect(keptShown(NOTHING_KEPT, gives)).toEqual(NOTHING_KEPT);
  });
});

describe('the cold', () => {
  it('is in the Reach all year, and everywhere in winter', () => {
    expect(isCold('frostspire-reach', 'summer')).toBe(true);
    expect(isCold('coral-steps', 'summer')).toBe(false);
    expect(isCold('coral-steps', 'winter')).toBe(true);
  });

  it('is where a warm rod gives more, and it is a plain one elsewhere', () => {
    const lure = (cold: boolean) => gear('bed-warmer-rod', cold).stats.lure;
    expect(lure(true) - lure(false)).toBe(14);
    expect(gear('toasting-fork-rod', false).baitStronger).toBe(1);
    expect(gear('toasting-fork-rod', true).baitStronger).toBeCloseTo(1.3);
    expect(gear('stovepipe-rod', false).reel.drain).toBe(1);
    expect(gear('stovepipe-rod', true).reel.drain).toBeCloseTo(0.72);
  });
});
