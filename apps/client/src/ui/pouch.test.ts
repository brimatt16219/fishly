import { FISH, type GearGives, PARTS, RELICS, RODS } from '@fishly/content';
import type { CaughtFish } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { cameWithWords } from './cameWith';
import { darkIcon, GEAR_COLORS, gearIcon } from './gearIcons';
import { givesWords } from './givesWords';
import { carriedWords, comesFrom, stockList } from './pouchWords';

const part = (id: string) => PARTS.find((one) => one.id === id) ?? never(id);
const relic = (id: string) => RELICS.find((one) => one.id === id) ?? never(id);
const never = (id: string): never => {
  throw new Error(`No ${id}`);
};

describe('the pouch on the page', () => {
  it('has a picture for every part and relic, each a shape of its own', () => {
    const shapes = new Map<string, string>();
    for (const { id } of [...PARTS, ...RELICS]) {
      const icon = gearIcon(id) ?? never(id);
      expect(icon.width, id).toBeLessThanOrEqual(12);
      expect(icon.height, id).toBeLessThanOrEqual(12);
      for (const cell of icon.cells) expect(cell).toBeLessThan(GEAR_COLORS.length);
      const dark = darkIcon(id) ?? never(id);
      const shape = [dark.width, ...dark.cells].join(' ');
      // The four relics are one kind of thing, and share a shape.
      if (!RELICS.some((one) => one.id === id)) expect(shapes.get(shape), id).toBeUndefined();
      shapes.set(shape, id);
    }
  });

  it('says where each comes from, and how many more fish until it is certain', () => {
    const nobody = () => false;
    const at = { since: { 'tarred-twine': 13, 'lamp-glass': 4 } };
    expect(comesFrom(part('tarred-twine'), at, 10, nobody)).toEqual([
      'About 1 in 18 fish of Lanternquay',
      'Sure within 41 more',
    ]);
    expect(comesFrom(part('lamp-glass'), at, 10, (id) => id === 'wickfish')).toEqual([
      'About 1 in 3 beside Wickfish and 3 fish you have not met',
      'Sure within 5 more of them',
    ]);
    expect(comesFrom(part('sea-oak'), at, 3, nobody)).toEqual([
      'Comes up beside fish from level 7',
    ]);
    expect(comesFrom(relic('silver-relic'), at, 44, nobody)[0]).toContain('level 45');
    expect(comesFrom(relic('clay-relic'), at, 20, nobody)[1]).toBe('Sure within 1,050 more');
  });

  it('says on a fish’s page what it carries', () => {
    expect(carriedWords('brass-gurnard')).toEqual(['Carries Brass Scale, 1 in 3']);
    expect(carriedWords('dock-sprat')).toEqual([]);
  });

  it('puts at most three small lines on the card, a relic before a part', () => {
    const [species] = FISH;
    if (!species) throw new Error('No fish');
    const fish: CaughtFish = {
      fishId: species.id,
      grams: 800,
      size: 'normal',
      value: 17,
      xp: 5,
      clean: true,
      isNew: false,
    };
    expect(cameWithWords(fish)).toEqual([]);
    const lots = { ...fish, found: ['sea-oak', 'clay-relic', 'tarred-twine'], second: fish };
    const words = cameWithWords(lots).map((line) => line.words);
    expect(words).toHaveLength(3);
    expect(words[0]).toMatch(/^And a .*800 g/);
    expect(words[1]).toBe('Also: Clay Relic');
    expect(cameWithWords({ ...lots, helper: 'a gull' })[0]?.words).toMatch(/^A gull brought a /);
    expect(stockList({ 'sea-oak': 2, 'tarred-twine': 0 })).toEqual(['2 Sea Oak']);
  });
});

describe('what gear gives, in words', () => {
  const everything: Required<GearGives> = {
    stats: { lure: 6, control: -14 },
    ends: { within: 0.25, drain: 0.4 },
    breathes: { wide: 1.3, narrows: 4, swells: 0.8 },
    glints: { every: 3, stays: 2.2, seconds: 0.6 },
    peg: { at: 0.5, dart: 0.45, stops: 1.2, times: 3 },
    follows: 0.2,
    moments: RODS.flatMap(({ gives }) => gives?.moments ?? []),
    recalls: { chance: 0.12, of: ['rare', 'epic'] },
    relics: 1.5,
    brick: { wide: 1.45, slow: 0.62 },
    asks: 5,
    luckier: 1.4,
    forms: RODS.flatMap(({ gives }) => gives?.forms ?? []),
    risk: { times: ['night'], most: 5, each: { control: -5, luck: 12 }, heavier: 1.08 },
    dreams: RODS.flatMap(({ gives }) => gives?.dreams ?? []),
    drinks: { chance: 0.14, of: ['foghorn-float'] },
    copies: { every: 5, radius: 25, rarest: 'epic' },
    gifts: { every: 6, radius: 25, rarest: 'rare', most: 4 },
    finds: {
      every: 8,
      bottle: 0.2,
      chest: 0.1,
      coins: { crate: { least: 90, most: 240 }, chest: { least: 1_100, most: 2_600 } },
    },
    parcels: { every: 9, stays: 240, coins: { least: 260, most: 700 } },
    seasons: {
      spring: { name: 'In blossom', gives: { stats: { lure: 30 } } },
      summer: { name: 'In full leaf', gives: { heavier: 1.2 } },
      autumn: { name: 'In all colours', gives: { stats: { luck: 40 } } },
      winter: { name: 'In the snow', gives: { stats: { calm: 8 } } },
    },
    wakes: { weather: 'eclipse', gives: { stats: { lure: 60 }, heavier: 1.3 } },
    tank: { every: 10, wait: 0.55, heavier: 1.2 },
    perfect: { stats: { lure: 26, luck: 74 }, heavier: 1.15 },
    half: {
      pair: 'curtains',
      of: 'night',
      radius: 15,
      near: { stats: { lure: 4 } },
      whole: { stats: { luck: 36 } },
    },
    hand: { chance: 0.25, most: 3, who: 'The Old Hand', ship: { clean: 3, looks: 2 } },
    when: { time: ['dusk', 'night'], stats: { lure: 12 } },
    streak: { lure: 1.5, most: 10, back: 2 },
    strength: 4,
    plumb: 0.5,
    cup: { fish: 8, heavier: 2.4 },
    reel: { fill: 1.25, start: 0.15, drain: 0.7, slack: 2 },
    strike: { chance: 0.4, seconds: 0.8 },
    hold: { chance: 0.4, seconds: 1.5 },
    nap: 2,
    tow: { weather: ['wind', 'storm'], seconds: 2, start: 0.1 },
    stands: 0.5,
    swaps: 3,
    spares: 2,
    frost: { area: 'coral-steps', coat: 'reefgrown', seconds: 6, melts: 1.5, quick: 0.25 },
    keepsHole: true,
    chill: { seconds: 60, most: 5, each: { lure: 8, luck: 16 } },
    heavier: 1.5,
    giants: 3,
    coats: 2,
    coat: { id: 'reefgrown', chance: 0.1 },
    shiny: 1.5,
    blessed: 3,
    xp: 0.8,
    second: 0.1,
    again: 0.2,
    knock: 3,
    bait: { kept: 0.5, stronger: 1.25 },
    parts: 2,
    outOfHours: 1.6,
    tinies: 8,
    asked: 2,
    company: { each: 0.04, most: 4, radius: 8 },
    waters: { chance: 0.5, metres: 48 },
    chord: { every: 8, coat: 'bellcast' },
    pieces: [{ name: 'The oar', gives: { stats: { lure: 24 } } }],
    hauls: 2,
    splice: { seconds: 8, start: 0.15 },
    rings: { areas: ['coral-steps'], share: 0.5, each: { lure: 7 }, strength: 1.9 },
    borrows: true,
    heads: [{ flower: 'wickbell', name: 'Wickbell', fish: 'pip', gives: { nap: 2 } }],
    mastery: 2,
    plays: 'strings',
    refrain: 3,
    encore: { every: 4, wait: 0.2 },
    returns: 0.5,
    inCold: { bait: { kept: 0.35, stronger: 1.3 } },
    hearth: { wait: 0.92, radius: 7 },
    shoal: 0.4,
    stir: 2,
    byWeather: { storm: { luck: 24 } },
    seventh: { every: 7 },
    home: { area: 'stormcrown-isles', coat: 'thundermarked', chance: 0.36 },
    cast: 1.5,
    hook: 1.5,
    lends: { time: 'night', weather: 'rain' },
    sprouts: { lure: 5, most: 6 },
    beat: { every: 2.4, window: 0.12, seconds: 0.6 },
    heat: { seconds: 2, most: 4, fill: 0.05 },
    hearts: { most: 3, back: 0.3 },
    falls: { start: 0.1, most: 3 },
    helper: { every: 8, who: 'a gull' },
    byBait: {
      coat: { coats: 1.15 },
      luck: { heavier: 1.2 },
      lure: { xp: 1.1 },
      steady: { reel: { start: 0.1 } },
      plain: { bait: { kept: 0.3, stronger: 1 } },
    },
    grows: { coat: 'reefgrown', steps: [] },
    leaves: {
      every: 3,
      seconds: 90,
      radius: 3.5,
      wait: 0.9,
      coat: { id: 'bogwrapped', chance: 0.04 },
    },
  };

  it('has some for everything it can hold', () => {
    for (const [key, value] of Object.entries(everything)) {
      const words = givesWords({ [key]: value });
      expect(words.length, key).toBeGreaterThan(0);
      for (const line of words) expect(line, key).toMatch(/^[ -~]{6,70}$/);
    }
    expect(givesWords(undefined)).toEqual([]);
  });

  it('says it as a player would', () => {
    expect(givesWords({ stats: { lure: 6, control: -14 } })).toEqual(['Lure +6, Control -14']);
    expect(givesWords({ when: everything.when })).toEqual(['Lure +12 at dusk and night']);
    expect(givesWords({ reel: { start: 0.1 } })).toEqual([
      'Every fight starts with the reel 10% fuller',
    ]);
    expect(givesWords({ coats: 1.5 })).toEqual(['Coats 50% more often']);
    expect(givesWords({ strike: { chance: 0.25, seconds: 0.8 } })).toEqual([
      '25% of its moves pull a fish in, if you are on it',
    ]);
    expect(givesWords({ xp: 0.8 })).toEqual(['XP -20%']);
    expect(givesWords({ shoal: 0.4 })).toEqual(['In a shoal, fish bite in 40% of the time']);
  });
});
