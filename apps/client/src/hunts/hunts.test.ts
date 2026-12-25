import { HUNTS } from '@fishly/content';
import type { HuntRecord } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { drawHuntStrength } from './HuntHud';
import { hasBeast } from './HuntsShow';
import { type AtHand, hasRuleWork, ruleWords } from './huntRules';
import { huntLines, keepsakes, sightingLines } from './huntWords';

const [first] = HUNTS.hunts;
if (!first) throw new Error('No hunts');

describe('every hunt', () => {
  it.each(HUNTS.hunts.map((hunt) => [hunt.id, hunt] as const))(
    '%s has a picture, keepsakes and a page',
    (id, hunt) => {
      expect(hasBeast(id)).toBe(true);
      const gifts = keepsakes(id);
      expect(gifts.length).toBeGreaterThanOrEqual(2);
      expect(gifts.map(({ landings }) => landings)).toEqual([3, 7]);
      // Before one is landed the page says where it comes to, and neither its name nor its keepsakes'.
      const before = huntLines(hunt, undefined).join(' ');
      expect(before).toContain(hunt.words.where);
      expect(before).not.toContain(hunt.name);
      for (const { name } of gifts) expect(before).not.toContain(name);
    },
  );
});

it('says of a landed one when, with whom and what is still to come of it', () => {
  const record: HuntRecord = {
    hunt: first.id,
    met: 5,
    landings: 4,
    firstLanded: Date.UTC(2026, 11, 23, 15),
    company: 3,
  };
  const lines = huntLines(first, record);
  expect(lines).toContain('Landed 4 times, first on 23/12/2026, with 2 others');
  expect(lines).toContain('Helped with it once more');
  const [third, seventh] = keepsakes(first.id);
  expect(lines).toContain(`${third?.name}: yours`);
  expect(lines).toContain(`Land it 7 times: ${seventh?.name}, 4 so far`);
});

it('tells the notice board where and when, and how near a meter is', () => {
  expect(
    sightingLines([
      { where: 'There', within: -20 },
      { where: 'Here', within: 700 },
      { where: 'The fen', full: 0.4 },
      { where: 'The sea', weather: 'fog' },
    ]),
  ).toEqual([
    'Something great: There, now.',
    'Something great: Here, in 12 minutes.',
    'Something stirs: The fen. 40% of the way.',
    'Something waits for fog: The sea.',
  ]);
});

it('draws what is left of one within the width given, with a bell for each meeting', () => {
  const picture = { strength: 0.5, tired: 0.7, won: 1, open: true };
  const shell = drawHuntStrength(90, { ...picture, kind: 'yawn', of: 1 });
  const whale = drawHuntStrength(90, { ...picture, kind: 'meetings', of: 3 });
  expect(shell.width).toBe(90);
  expect(whale.height).toBeGreaterThan(shell.height);
  expect(whale.cells).toHaveLength(whale.width * whale.height);
});

describe('the work of the hunts of the large places', () => {
  const at = (id: string, more: Partial<AtHand>): AtHand => {
    const hunt = HUNTS.hunts.find((one) => one.id === id) ?? first;
    const spot = { x: 0, z: 0 };
    const usual = { mood: 'walks', away: 5, sinceWork: 99, since: 5, count: 0, taken: [] } as const;
    return { hunt, ...usual, ...spot, start: spot, ...more };
  };
  const { thing: fire } = at('slowburn', {}).hunt;
  const { thing: town } = at('bailiff', {}).hunt;
  if (fire.kind !== 'crust' || town.kind !== 'ropes') throw new Error('Other rules');

  it('is at the anvil whose turn it is, and only while it is hard', () => {
    const [[x, z]] = fire.anvils;
    expect(hasRuleWork(at('slowburn', { x, z, mood: 'cools', taken: [1] }))).toBe(true);
    expect(hasRuleWork(at('slowburn', { x, z, mood: 'cools', taken: [0] }))).toBe(false);
    expect(hasRuleWork(at('slowburn', { x, z, mood: 'glows' }))).toBe(false);
    expect(hasRuleWork(at('slowburn', { mood: 'cools' }))).toBe(false);
  });

  it('is at a loose rope, and says how many are wanted', () => {
    const [x, z] = town.ropes[0] ?? [0, 0];
    const loose = at('bailiff', { x, z, mood: 'leans', count: 2, taken: [3] });
    expect(hasRuleWork(loose)).toBe(true);
    expect(ruleWords(loose, false, true)).toBe('It leans! Haul a rope!');
    const held = { ...loose, taken: [0, 3], sinceWork: 1 };
    expect(hasRuleWork(held)).toBe(false);
    expect(ruleWords(held, false, false)).toBe('It leans. The ropes hold.');
  });

  it('lets anybody listen once at each mark, and names the only one left', () => {
    const lies = { mood: 'lies', away: 2 } as const;
    expect(hasRuleWork(at('sinker-taker', lies))).toBe(true);
    expect(hasRuleWork(at('sinker-taker', { ...lies, sinceWork: 2 }))).toBe(false);
    expect(hasRuleWork(at('sinker-taker', { ...lies, mood: 'sinks' }))).toBe(false);
    const one = at('sinker-taker', { ...lies, taken: [0, 1, 3, 4] });
    expect(ruleWords(one, false, false)).toContain('Table');
    expect(ruleWords(one, true, true)).toContain('Listen');
  });

  it('is beside the robes until eight steps have gone well, and tells how many have', () => {
    const beside = at('empty-robes', { mood: 'marches', away: 3 });
    expect(hasRuleWork(beside)).toBe(true);
    expect(hasRuleWork({ ...beside, away: 9 })).toBe(false);
    expect(hasRuleWork({ ...beside, worked: 8 })).toBe(false);
    expect(ruleWords({ ...beside, worked: 3 }, true, false)).toContain('3 of 8');
    expect(ruleWords({ ...beside, worked: 8 }, false, false)).toContain('A hood turns to you');
  });

  it('is once a mouthful by the mouth, and at the house once in a while', () => {
    expect(hasRuleWork(at('long-drink', { mood: 'drinks' }))).toBe(true);
    expect(hasRuleWork(at('long-drink', { mood: 'drinks', sinceWork: 2 }))).toBe(false);
    expect(hasRuleWork(at('long-drink', { mood: 'drinks', x: 40 }))).toBe(false);
    expect(hasRuleWork(at('house-that-left', {}))).toBe(true);
    expect(hasRuleWork(at('house-that-left', { sinceWork: 3 }))).toBe(false);
  });

  it('is at a lamp that is dark, once a while at a pool, and by a ship that poses', () => {
    const { thing: quay } = at('old-douse', {}).hunt;
    if (quay.kind !== 'lamps') throw new Error('Another rule');
    const [[x, z] = [0, 0]] = quay.lamps;
    expect(hasRuleWork(at('old-douse', { x, z, mood: 'dark' }))).toBe(true);
    expect(hasRuleWork(at('old-douse', { x, z, mood: 'dark', taken: [0] }))).toBe(false);
    expect(hasRuleWork(at('old-douse', { mood: 'dark', x: 40 }))).toBe(false);
    expect(ruleWords(at('old-douse', { mood: 'basks', taken: [0] }), false, false)).toContain(
      'Throw',
    );

    expect(hasRuleWork(at('stairgoer', { mood: 'sits' }))).toBe(true);
    expect(hasRuleWork(at('stairgoer', { mood: 'sits', sinceWork: 2 }))).toBe(false);
    expect(hasRuleWork(at('stairgoer', { mood: 'climbs' }))).toBe(false);
    expect(ruleWords(at('stairgoer', { mood: 'sits', away: 20 }), false, false)).toContain('pool');

    expect(hasRuleWork(at('nobodys-ship', { mood: 'poses' }))).toBe(true);
    expect(hasRuleWork(at('nobodys-ship', { mood: 'gapes', sinceWork: 4 }))).toBe(false);
    expect(hasRuleWork(at('nobodys-ship', { mood: 'under' }))).toBe(false);
    expect(ruleWords(at('nobodys-ship', { mood: 'poses', count: 1 }), false, true)).toContain(
      '1 of 3',
    );
  });

  it('is to greet the guest only where it naps, and each stop has its own words', () => {
    expect(hasRuleWork(at('odd-guest', { mood: 'sleeps', stop: 'dozes' }))).toBe(true);
    expect(hasRuleWork(at('odd-guest', { mood: 'up', stop: 'hops' }))).toBe(false);
    const stops = ['lid', 'dozes', 'mirror', 'hops'] as const;
    const words = stops.map((stop) =>
      ruleWords(at('odd-guest', { mood: 'up', stop }), false, false),
    );
    expect(new Set(words).size).toBe(4);
  });
});
