import { HUNTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { drawHuntStrength } from './HuntHud';
import { type AtHand, hasRuleWork, ruleWords, workedWords } from './huntRules';

const at = (id: string, more: Partial<AtHand>): AtHand => {
  const hunt = HUNTS.hunts.find((one) => one.id === id);
  if (!hunt) throw new Error(`No ${id}`);
  const spot = { x: 0, z: 0 };
  const usual = { away: 5, sinceWork: 999, since: 5, count: 0, taken: [], start: spot, ...spot };
  return { hunt, mood: 'bickers', ...usual, ...more };
};

describe('the Ash Flight', () => {
  const flight = (more: Partial<AtHand>) => at('ash-flight', { mood: 'cools', ...more });

  it('counts down how long yours is warm, and says when it is stone', () => {
    expect(ruleWords(flight({ fought: 4.2 }), false, false)).toBe('Warm for 21 more seconds.');
    expect(ruleWords(flight({ fought: 24.1 }), false, false)).toBe('Warm for 1 more second.');
    expect(ruleWords(flight({ fought: 25.5 }), false, false)).toBe('It is stone.');
  });

  it('says that one is enough', () => {
    expect(ruleWords(flight({ isDone: true }), false, false)).toContain('yours');
    expect(ruleWords(flight({}), false, false)).toContain('Cast');
  });
});

describe('the Quarrel', () => {
  const quarrel = (more: Partial<AtHand>) => at('the-quarrel', more);

  it('says which of them to go to', () => {
    expect(ruleWords(quarrel({ taken: [90, 70] }), false, false)).toContain('brown');
    expect(ruleWords(quarrel({ taken: [60, 90] }), false, false)).toContain('grey');
    expect(ruleWords(quarrel({ taken: [80, 78] }), false, false)).toBe('Tire both alike.');
    expect(ruleWords(quarrel({ count: 1, taken: [0, 5] }), false, false)).toBe(
      'Nothing left in the brown one. Now the grey one!',
    );
    expect(ruleWords(quarrel({ mood: 'feeds', taken: [50, 90] }), false, true)).toBe(
      'A bite for the brown one! Scold them, quick!',
    );
  });

  it('can be scolded from near by, and not again before they listen', () => {
    expect(hasRuleWork(quarrel({}))).toBe(true);
    expect(hasRuleWork(quarrel({ away: 60 }))).toBe(false);
    expect(hasRuleWork(quarrel({ sinceWork: 12 }))).toBe(false);
    // Somebody else has: a word more counts for whoever says it.
    expect(hasRuleWork(quarrel({ count: 1, sinceWork: 12 }))).toBe(true);
    expect(workedWords(quarrel({}).hunt, false, 0)).toContain('not listening');
  });

  it('has a bar for each of them', () => {
    const picture = { kind: 'quarrel', strength: 0.5, tired: 0.5, won: 0, of: 1, open: true };
    const alike = drawHuntStrength(90, { ...picture, both: [50, 50] });
    const apart = drawHuntStrength(90, { ...picture, both: [90, 10] });
    expect(alike.cells).toHaveLength(alike.width * alike.height);
    expect(apart.cells).not.toEqual(alike.cells);
  });
});

describe('Bergback', () => {
  // It goes towards +z, so its left, side 0, is where x is less.
  const way = { x: 0, z: 0, heading: 0 };
  const berg = (more: Partial<AtHand>) => at('bergback', { mood: 'lumbers', at: way, ...more });

  it('takes an anchor over its back while none holds there', () => {
    expect(hasRuleWork(berg({ x: -5, taken: [1, 0, 0, 0] }))).toBe(true);
    expect(hasRuleWork(berg({ x: -5, taken: [1, 0, 0, 1] }))).toBe(false);
    expect(hasRuleWork(berg({ x: 5, taken: [0, 1, 0, 1] }))).toBe(true);
    expect(hasRuleWork(berg({ x: 5, mood: 'rolls' }))).toBe(false);
  });

  it('says what holds it and what is missing', () => {
    expect(ruleWords(berg({ count: 1, taken: [1, 0, 0, 1] }), false, false)).toContain(
      'both sides',
    );
    expect(ruleWords(berg({ count: 2, taken: [7, 0, 0, 0] }), false, false)).toContain('2 more');
    expect(ruleWords(berg({ count: 1, taken: [1, 0, 0, 0] }), false, true)).toContain('anchor');
  });
});

describe('the One Outside', () => {
  const way = { x: 0, z: 0, heading: 0 };
  const led = (more: Partial<AtHand>) =>
    at('one-outside', { mood: 'follows', at: way, count: 1, ...more });

  it('lets the boat be sent while nobody is on the side it is to turn to', () => {
    expect(hasRuleWork(led({ taken: [0, 1, 0, 0] }))).toBe(true);
    expect(hasRuleWork(led({ taken: [0, 1, 1, 0] }))).toBe(false);
    expect(hasRuleWork(led({ taken: [1, 1, 0, 0] }))).toBe(false);
  });

  it('says which side that is, and whether one is there', () => {
    expect(ruleWords(led({ x: -5, taken: [0, 0, 0, 0] }), false, true)).toContain('right side');
    expect(ruleWords(led({ x: 5, taken: [0, 0, 0, 0] }), false, true)).toContain('shore');
    expect(ruleWords(led({ x: -5, isFar: true, taken: [0, 0, 0, 0] }), false, true)).toContain(
      'far',
    );
    expect(ruleWords(led({ taken: [0, 1, 0, 1] }), false, false)).toContain('sea');
    expect(ruleWords(led({ taken: [1, 0, 0, 1] }), false, false)).toContain('follows you');
  });
});
