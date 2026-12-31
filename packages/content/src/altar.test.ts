import { describe, expect, it } from 'vitest';
import { CONTENT, type Content, validate } from './secret.ts';

/** What the check says of a copy of the game data with something spoilt in it. */
function spoilt(spoil: (content: Writable) => void): string {
  const copy = structuredClone(CONTENT) as Writable;
  spoil(copy);
  return validate(copy).join('\n');
}
type Writable = { -readonly [K in keyof Content]: Loose<Content[K]> };
type Loose<T> = T extends object ? { -readonly [K in keyof T]: Loose<T[K]> } : T;

describe('the enchants', () => {
  it('are in five pools of the sizes the owner decided on', () => {
    const size = (of: string) => CONTENT.enchants.filter(({ pool }) => pool === of).length;
    expect(['plain', 'strong', 'bargain', 'second', 'unwritten'].map(size)).toEqual([
      29, 8, 7, 8, 8,
    ]);
  });

  // Players own these. An id may never go, and what one gives may be made better but never
  // worse: whoever changes this picture must be able to say which way each number went.
  it('give what they gave', () => {
    const given = CONTENT.enchants.map(
      ({ id, cost, gives }) => `${id}: ${JSON.stringify(gives)}${cost ? ` / ${cost}` : ''}`,
    );
    expect(given).toMatchSnapshot();
  });

  it('are caught when their words and numbers part', () => {
    const problems = spoilt(({ enchants }) => {
      for (const one of enchants) {
        if (one.id === 'quicktide') one.words = 'Lure +15';
        if (one.id === 'well-fed') one.cost = 'Lure -1';
        if (one.id === 'motley') one.gives = { coats: 9 };
        if (one.id === 'nudge') one.pool = 'plain';
      }
    });
    expect(problems).toContain('Enchant "quicktide": its words say 15');
    expect(problems).toContain('Enchant "well-fed": only the ones from the bargain pool');
    expect(problems).toContain('Enchant "motley": gives.coats is 9');
    expect(problems).toContain('the plain pool has 30');
  });
});

describe('the altar', () => {
  it('is caught without a keeper, a gift or a floor under its stone', () => {
    const problems = spoilt(({ altar }) => {
      altar.gift = 'star-relic';
      altar.lantern.id = 'torch';
      altar.grotto.stone.x = 30;
      altar.grotto.keeper.person = 'nobody';
    });
    expect(problems).toContain('gives a relic that cannot be used yet');
    expect(problems).toContain('its lantern is no key thing');
    expect(problems).toContain('its stone is off the floor');
    expect(problems).toContain('its keeper nobody is not one of the townsfolk');
  });
});

describe('the Tide Table', () => {
  it('has three of each group for a player who has nothing, and three to change to', () => {
    for (const group of ['line', 'where', 'else']) {
      const open = CONTENT.week.kinds.filter((kind) => kind.group === group && !kind.needs);
      expect(open.length).toBeGreaterThanOrEqual(4);
    }
    const all = CONTENT.week.kinds.filter((kind) => !kind.needs);
    expect(all.length).toBeGreaterThanOrEqual(CONTENT.week.tasks + CONTENT.week.swaps);
  });

  it('is caught with a goal missing, words that do not fit or prizes out of order', () => {
    const problems = spoilt(({ week }) => {
      for (const kind of week.kinds) {
        if (kind.id === 'rare') kind.goal = [1, 2];
        if (kind.id === 'water') kind.words = 'Land {n} fish';
      }
      week.prizes.reverse();
    });
    expect(problems).toContain('Weekly task "rare": needs a goal for every band');
    expect(problems).toContain('Weekly task "water": its words and what is dealt do not agree');
    expect(problems).toContain('its prizes are not in order');
  });

  it('opens no more than two things with any level', () => {
    const levels = CONTENT.levels.unlocks.map(({ level }) => level);
    for (const level of levels) {
      expect(levels.filter((one) => one === level).length).toBeLessThanOrEqual(2);
    }
  });
});
