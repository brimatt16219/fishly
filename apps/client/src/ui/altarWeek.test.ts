import { ALTAR, ENCHANTS, KEY_THINGS, RELICS, WEEK } from '@fishly/content';
import type { WeekTask } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { rodEffectOf } from '../effects/GearEffects';
import { enchantLines, stillToCome, wakesInMinutes, warningLines, wornLines } from './altarWords';
import { gearIcon } from './gearIcons';
import {
  cardPrizes,
  cardWords,
  countWords,
  doneWords,
  newInWords,
  prizeRule,
  taskWords,
} from './weekWords';

describe('what is said at the altar', () => {
  it('has a picture for every relic and the lantern', () => {
    for (const { id } of [
      ...RELICS,
      ...KEY_THINGS.filter(({ id: key }) => key === ALTAR.lantern.id),
    ]) {
      expect(gearIcon(id), id).toBeDefined();
    }
  });

  it('always shows a price beside what is won by it', () => {
    const bargains = ENCHANTS.filter(({ pool }) => pool === 'bargain');
    for (const one of bargains) {
      expect(enchantLines(one)).toEqual([one.words, `Its price: ${one.cost}`]);
      expect(wornLines({ first: one.id })[0]).toContain(one.cost);
    }
    expect(wornLines({})).toEqual([]);
    expect(wornLines({ first: 'quicktide', second: 'nudge' })).toEqual([
      'Quicktide: Lure +13',
      'Nudge: Lure +9',
    ]);
    // One that has left the game is not spoken of.
    expect(wornLines({ first: 'no-more' })).toEqual([]);
  });

  it('says before a relic goes what may come and what is lost for good', () => {
    const left = stillToCome('clay-relic', new Set(), { first: 'quicktide' });
    expect(left).toHaveLength(28);
    const quicktide = ENCHANTS.find(({ id }) => id === 'quicktide');
    const lines = warningLines('clay-relic', 'Reefheart Rod', left, quicktide ? [quicktide] : []);
    expect(lines[0]).toContain('one of 28 plain enchants on your Reefheart Rod');
    expect(lines[1]).toBe('It takes the place of Quicktide, which is gone for good.');
    expect(warningLines('clay-relic', 'Reefheart Rod', left, [])).toHaveLength(1);
  });

  it('counts the minutes until dusk by the clock of the game', () => {
    expect(wakesInMinutes(20, 24)).toBe(0);
    expect(wakesInMinutes(5, 24)).toBe(13);
    expect(wakesInMinutes(17.99, 24)).toBe(1);
  });

  it('lets a strong enchant shine over the light of the rod itself', () => {
    const sail = ENCHANTS.find(({ id }) => id === 'full-sail')?.effect;
    const own = rodEffectOf('reefheart-rod', []);
    expect(own).toBeDefined();
    expect(rodEffectOf('reefheart-rod', ['full-sail'])).toBe(sail);
    expect(rodEffectOf('reefheart-rod', ['quicktide', undefined, ''])).toBe(own);
  });
});

describe('what is said of the Tide Table', () => {
  const task = (kindId: string, more: Partial<WeekTask> = {}): WeekTask => ({
    kindId,
    about: null,
    goal: 3,
    coins: 180,
    xp: 210,
    ...more,
  });

  it('has words for every kind of job, with nothing left unsaid', () => {
    for (const { id } of WEEK.kinds) {
      const about = id === 'water' ? 'coral-steps/lagoon' : id === 'fish' ? 'kelp-wrasse' : null;
      expect(taskWords(task(id, { about }))).not.toMatch(/[{}]|undefined/);
    }
    expect(taskWords(task('water', { about: 'coral-steps/lagoon', goal: 35 }))).toBe(
      'Land 35 fish from Lagoon, Coral Steps',
    );
    expect(taskWords(task('fish', { about: 'kelp-wrasse' }))).toBe('Land 3 Kelp Wrasse');
    expect(countWords({ count: 1200, goal: 2500 })).toBe('1,200 of 2,500');
  });

  it('counts in days and never in seconds', () => {
    expect(newInWords(6.5 * 86_400)).toBe('New in 7\u00a0days');
    expect(newInWords(3 * 3600)).toBe('New in 3\u00a0hours');
    expect(newInWords(50)).toBe('New within the hour');
  });

  it('says what so many jobs bring, and what cards do', () => {
    expect(prizeRule(6, 20)).toBe('5 parts');
    expect(prizeRule(6, 30)).toBe('a Clay Relic, 5 parts');
    expect(cardPrizes.map(({ cards }) => cards)).toEqual([1, 3, 6, 10, 15]);
    expect(cardWords(2)).toBe('2 cards. At 3: Tide Dial');
    expect(cardWords(15)).toBe('15 cards');
    const prize = { stock: { 'clay-relic': 1, 'sea-oak': 5 } };
    expect(doneWords(task('land', { goal: 80 }), 6, prize)).toBe(
      'Tide Table: Land 80 fish. 180 coins, 210 XP. 6 done: 1 Clay Relic, 5 Sea Oak.',
    );
  });
});
