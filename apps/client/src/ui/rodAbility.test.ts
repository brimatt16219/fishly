import { NOTHING_KEPT, REEL_RULES, RODS } from '@fishly/content';
import { type BagFish, gearOf, reelSetup, startReel, stepReel } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { drawReel, type ReelPicture } from './FishingHud';
import { DARK, LIFT, PINK } from './palette';
import {
  beatMark,
  keptWords,
  mealWords,
  nextMeal,
  PIPS_TALL,
  pipsOf,
  withPips,
} from './rodAbility';

const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};
const fightWith = (id: string, kept = NOTHING_KEPT) => {
  const rod = rodOf(id);
  const at = { area: 'coral-steps', time: 'day', sky: { id: 'clear', effects: {} }, streak: 0 };
  const gear = gearOf({ rod, enchants: [], charms: [], kept }, at as never);
  const setup = reelSetup(0.8, gear.stats, REEL_RULES, gear.reel);
  return { setup, state: startReel(setup) };
};
const PICTURE: ReelPicture = { bar: 0.5, barWidth: 0.3, fish: 0.5, progress: 0.4, inside: true };

describe('what a rod counts, under the reel bar', () => {
  it('is one thing for each rod that has something to count', () => {
    const kept = { hearts: 2, falls: 1, meals: 0, turns: 2 };
    const pips = (id: string) => pipsOf(rodOf(id).gives, kept, fightWith(id, kept));
    expect(pips('manyhands-rod')).toEqual({ kind: 'heart', lit: 2, of: 3 });
    expect(pips('hundredheat-rod')).toEqual({ kind: 'flame', lit: 0, of: 4 });
    expect(pips('all-thumbs-rod')).toEqual({ kind: 'thumb', lit: 1, of: 3 });
    expect(pips('gullwake-rod')).toEqual({ kind: 'gull', lit: 2, of: 8 });
    expect(pips('moonrake-rod')).toEqual({ kind: 'moon', lit: 2, of: 3 });
    expect(pips('quayside-rod')).toBeUndefined();
  });

  it('stands under the bar and leaves it as it is', () => {
    const bar = drawReel(80, PICTURE);
    const whole = withPips(bar, { kind: 'heart', lit: 1, of: 3 });
    expect(whole.height).toBe(bar.height + PIPS_TALL);
    expect([...whole.cells.slice(0, bar.cells.length)]).toEqual([...bar.cells]);
    const row = [...whole.cells.slice(bar.cells.length)];
    const lit = row.filter((cell) => cell === PINK).length;
    expect(row.filter((cell) => cell === LIFT).length).toBe(lit * 2);
  });
});

describe('the marks of a beat', () => {
  it('come up, close in on the fish and touch it at the moment', () => {
    const { setup, state } = fightWith('cradlerail-rod');
    const { every } = setup.beat ?? { every: 0 };
    const seen: (number | undefined)[] = [];
    let now = 0;
    while (state.step < every) {
      const mark = beatMark(state, setup);
      seen.push(mark?.apart);
      if (mark?.isNow) now++;
      stepReel(state, setup, state.bar, state.step % 4 < 2);
    }
    expect(seen[0]).toBeUndefined();
    const closing = seen.filter((apart) => apart !== undefined);
    expect(closing.length).toBeGreaterThan(30);
    expect(closing).toEqual([...closing].sort((a, b) => b - a));
    expect(now).toBeGreaterThan(4);
    expect(beatMark(state, setup)).toEqual({ apart: 0, isNow: true });
  });

  it('are drawn beside the fish and never over it', () => {
    const plain = drawReel(120, PICTURE);
    const marked = drawReel(120, { ...PICTURE, beat: { apart: 0, isNow: true } });
    const middle = Math.floor(120 / 2);
    const row = (sprite: typeof plain) => {
      const y = Math.floor(sprite.height / 2) + 3;
      return [...sprite.cells.slice(y * sprite.width, (y + 1) * sprite.width)];
    };
    expect(row(marked)).not.toEqual(row(plain));
    expect(row(marked).slice(middle - 4, middle + 4)).toEqual(
      row(plain).slice(middle - 4, middle + 4),
    );
    expect(row(marked)).toContain(DARK);
  });
});

describe('a rod that eats', () => {
  const fish = (id: string, value: number, more: Partial<BagFish> = {}): BagFish =>
    ({ id, fishId: 'dock-sprat', grams: 60, value, coat: 'reefgrown', ...more }) as BagFish;
  const { gives } = rodOf('reefheart-rod');

  it('is offered the cheapest that nobody would miss', () => {
    const bag = [
      fish('dear', 90),
      fish('cheap', 20),
      fish('kept', 5, { favourite: true }),
      fish('shiny', 4, { shiny: true }),
      fish('plain', 1, { coat: 'mossback' }),
    ];
    expect(nextMeal(gives, NOTHING_KEPT, bag)?.id).toBe('cheap');
    expect(nextMeal(gives, { ...NOTHING_KEPT, meals: 25 }, bag)).toBeUndefined();
    expect(nextMeal(rodOf('quayside-rod').gives, NOTHING_KEPT, bag)).toBeUndefined();
    expect(mealWords(bag[1], 'reefgrown')).toMatch(/^Feed it: a Dock Sprat, .*20/);
    expect(mealWords(undefined, 'reefgrown')).toContain('Reefgrown');
  });

  it('says how far it has come', () => {
    const words = keptWords(rodOf('reefheart-rod'), { ...NOTHING_KEPT, meals: 4 });
    expect(words).toEqual(['Eaten: 4 Reefgrown fish. A first bud. 6 more and it grows']);
    expect(keptWords(rodOf('quayside-rod'), NOTHING_KEPT)).toEqual([]);
  });
});
