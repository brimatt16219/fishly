import { BEHAVIOURS, RARITY_IDS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { drawCharge, drawHookNow, drawReel } from '../ui/FishingHud';
import { DARK, GOLD, GREEN, LIFT } from '../ui/palette';
import type { Sprite } from '../ui/pixelArt';
import {
  bitePull,
  biteSplash,
  FIGHT_SWING,
  fightPull,
  NIBBLE_SECONDS,
  nibblePull,
} from './bobberMotion';
import { catchLines, formatWeight, standingLine } from './format';

describe('the bobber', () => {
  it('dips once for a nibble and comes back up', () => {
    expect(nibblePull(-1).sink).toBe(0);
    expect(nibblePull(0).sink).toBeCloseTo(0);
    expect(nibblePull(NIBBLE_SECONDS / 2).sink).toBeGreaterThan(0.04);
    expect(nibblePull(NIBBLE_SECONDS).sink).toBe(0);
    expect(nibblePull(NIBBLE_SECONDS / 2).side).toBe(0);
  });

  it('goes under further at a bite than at a nibble, whatever the fish', () => {
    const nibble = nibblePull(NIBBLE_SECONDS / 2).sink;
    for (const motion of BEHAVIOURS) {
      expect(bitePull(motion, 0.3).sink, motion).toBeGreaterThan(nibble);
    }
  });

  it('moves differently for each way of fighting', () => {
    // A diver keeps going down; a sulker yanks once and sits; a darter jumps sideways.
    expect(bitePull('diver', 0.6).sink).toBeGreaterThan(bitePull('diver', 0.2).sink);
    expect(bitePull('sulker', 0.1).sink).toBeGreaterThan(bitePull('sulker', 0.6).sink);
    expect(bitePull('diver', 0.4).side).toBe(0);
    expect(Math.sign(bitePull('darter', 0.15).side)).not.toBe(
      Math.sign(bitePull('darter', 0.4).side),
    );
    const drift = [0.2, 0.4, 0.6, 0.8].map((t) => bitePull('drifter', t).side);
    expect(Math.max(...drift.map(Math.abs))).toBeLessThan(0.2);
  });

  it('follows the fish marker across the track during the fight', () => {
    expect(fightPull(0.5).side).toBeCloseTo(0);
    expect(fightPull(1).side).toBeCloseTo(FIGHT_SWING);
    expect(fightPull(0).side).toBeCloseTo(-FIGHT_SWING);
    expect(fightPull(0.5).sink).toBeGreaterThan(0);
  });

  it('is pulled clear of the water by a fish that leaps, toward where it will land', () => {
    expect(fightPull(0.8, true).sink).toBeLessThan(0);
    expect(fightPull(0.8, true).side).toBeCloseTo(fightPull(0.8).side);
  });

  it('splashes harder for a heavier fish', () => {
    expect(biteSplash(1).droplets).toBeLessThan(biteSplash(2).droplets);
    expect(biteSplash(2).droplets).toBeLessThan(biteSplash(3).droplets);
    expect(biteSplash(1).power).toBeLessThan(biteSplash(3).power);
    expect(biteSplash(3).rings).toBe(3);
  });
});

describe('the catch card', () => {
  it('writes light fish in grams and heavy ones in kilograms', () => {
    expect(formatWeight(118)).toBe('118 g');
    expect(formatWeight(999)).toBe('999 g');
    expect(formatWeight(1000)).toBe('1.00 kg');
    expect(formatWeight(1240)).toBe('1.24 kg');
    expect(formatWeight(31_500)).toBe('31.5 kg');
  });

  it('lists weight, worth and XP, and says clean, Tiny and Giant only when they are true; new is the stamp on the card', () => {
    const plain = {
      fishId: 'dock-sprat',
      grams: 80,
      size: 'normal',
      value: 1,
      xp: 19,
      clean: false,
      isNew: false,
    } as const;
    expect(catchLines(plain)).toEqual(['80 g', 'Worth 1 coin   +19 XP']);
    expect(catchLines({ ...plain, size: 'giant', grams: 2400, value: 40, clean: true })).toEqual([
      'Giant  2.40 kg',
      'Worth 40 coins   +19 XP',
      'Clean catch',
    ]);
    expect(catchLines({ ...plain, size: 'tiny', isNew: true })).toEqual([
      'Tiny  80 g',
      'Worth 1 coin   +19 XP',
    ]);
  });

  it('says where the player stands in one line', () => {
    expect(standingLine({ level: 3, into: 40, needed: 417, species: 5 }, 12)).toBe(
      'Level 3   XP 40/417   Fish 5 of 12',
    );
    expect(standingLine({ level: 300, into: 0, needed: 0, species: 12 }, 12)).toContain('XP full');
  });
});

describe('the reel bar', () => {
  const count = (sprite: Sprite, colour: number): number =>
    sprite.cells.reduce((sum, cell) => sum + (cell === colour ? 1 : 0), 0);
  const columns = (sprite: Sprite, colour: number): number[] => {
    const found = new Set<number>();
    sprite.cells.forEach((cell, index) => {
      if (cell === colour) found.add(index % sprite.width);
    });
    return [...found].sort((a, b) => a - b);
  };
  const picture = { bar: 0.5, barWidth: 0.3, fish: 0.5, progress: 0.3, inside: true };

  it('is as wide as it is asked to be', () => {
    expect(drawReel(120, picture).width).toBe(120);
    expect(drawReel(60, picture).width).toBe(60);
  });

  it('turns the bar green with the fish inside it, and not otherwise', () => {
    expect(count(drawReel(120, picture), GREEN)).toBeGreaterThan(100);
    const outside = drawReel(120, { ...picture, fish: 0.95, inside: false });
    expect(count(outside, GREEN)).toBe(0);
    expect(count(outside, LIFT)).toBeGreaterThan(100);
  });

  it('draws the fish where it is along the track, and keeps it on the track at the ends', () => {
    const at = (fish: number): number[] =>
      columns(drawReel(120, { ...picture, fish, inside: false }), GOLD).filter((x) => x > 1);
    // Progress is drawn in gold too while the fish is outside; an empty meter leaves only the fish.
    const empty = (fish: number): number[] =>
      columns(drawReel(120, { ...picture, progress: 0, fish, inside: false }), GOLD);
    expect(at(0.5).length).toBeGreaterThan(0);
    const left = empty(0);
    const right = empty(1);
    expect(left[0]).toBe(2);
    expect(right.at(-1)).toBe(117);
    const middle = empty(0.5);
    expect(middle[0]).toBeGreaterThan(50);
    expect(middle.at(-1)).toBeLessThan(70);
  });

  it('shows a mark in place of a fish that is in the air', () => {
    const swimming = drawReel(120, { ...picture, fish: 0.9, inside: false, progress: 0 });
    const leaping = drawReel(120, {
      ...picture,
      fish: 0.9,
      inside: false,
      progress: 0,
      inTheAir: true,
    });
    const middle = (sprite: Sprite): number => {
      const gold = columns(sprite, GOLD);
      return ((gold[0] ?? 0) + (gold.at(-1) ?? 0)) / 2;
    };
    expect(count(leaping, GOLD)).not.toBe(count(swimming, GOLD));
    expect(Math.abs(middle(leaping) - middle(swimming))).toBeLessThanOrEqual(1);
  });

  it('fills the meter with progress', () => {
    const meter = (progress: number): number =>
      count(drawReel(120, { ...picture, progress, bar: 0.5, fish: 0.5 }), GREEN);
    expect(meter(1) - meter(0)).toBe(116);
    expect(meter(0.5) - meter(0)).toBe(58);
  });

  it('keeps the bar on the track at either end', () => {
    for (const bar of [0.15, 0.85]) {
      const sprite = drawReel(120, { ...picture, bar, fish: bar });
      const green = columns(sprite, GREEN).filter((x) => x >= 2 && x <= 117);
      expect(green.length).toBeGreaterThan(20);
    }
  });
});

describe('the cast meter and the bite mark', () => {
  it('fills with the charge and turns gold when full', () => {
    const gold = (sprite: Sprite): number =>
      sprite.cells.reduce((sum, cell) => sum + (cell === GOLD ? 1 : 0), 0);
    expect(gold(drawCharge(0.5))).toBe(0);
    expect(gold(drawCharge(1))).toBeGreaterThan(100);
  });

  it('has a dark edge round the mark so it shows on any water', () => {
    const mark = drawHookNow(true);
    expect(mark.cells.includes(DARK)).toBe(true);
    expect(mark.cells.includes(GOLD)).toBe(true);
    expect(drawHookNow(false).cells.includes(GOLD)).toBe(false);
  });

  it('says from Rare up how rare the fish is, by a sign and a colour of its own', () => {
    const told = RARITY_IDS.slice(RARITY_IDS.indexOf('rare'));
    const marks = told.map((id) => drawHookNow(true, false, id));
    // The shape alone tells each from every other, for whoever sees no colours.
    const shapes = marks.map(({ cells }) =>
      [...cells].map((cell) => (cell === 0 || cell === DARK ? cell : '#')).join(''),
    );
    expect(new Set(shapes).size).toBe(told.length);
    const plain = drawHookNow(true);
    for (const [i, mark] of marks.entries()) {
      expect(mark.height, told[i]).toBeGreaterThan(plain.height);
      expect(mark.cells.includes(GOLD), told[i]).toBe(false);
      // Its sign stays in its colour while the call under it blinks.
      const dim = drawHookNow(false, false, told[i]);
      const top = (cells: Uint8Array) => [...cells.slice(0, mark.width * 9)];
      expect(top(dim.cells)).toEqual(top(mark.cells));
    }
  });
});
