import { describe, expect, it } from 'vitest';
import { REEL_ART, REEL_BARS, REEL_PAINTS, type ReelPaint } from './reelBars.ts';
import { ROD_PAINTS } from './rodPaints.ts';
import { RODS } from './rods.ts';

/** How light a colour is, as WCAG has it, from 0 to 1. */
function lightness(paint: ReelPaint): number {
  const value = Number.parseInt(REEL_PAINTS[paint].slice(1), 16);
  const [r = 0, g = 0, b = 0] = [16, 8, 0].map((shift) => {
    const c = ((value >> shift) & 255) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** How far apart two colours are in lightness alone: 1 is not at all, 21 is black and white. */
function apart(one: ReelPaint, two: ReelPaint): number {
  const [a, b] = [lightness(one), lightness(two)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const bars = Object.entries(REEL_BARS);

describe('the reel bars of the rods', () => {
  it('are one for every rod, and none for anything else', () => {
    expect(Object.keys(REEL_BARS).sort()).toEqual(RODS.map(({ id }) => id).sort());
  });

  it('are never two the same', () => {
    expect(new Set(bars.map(([, { cap }]) => cap.join('/'))).size).toBe(bars.length);
    expect(new Set(bars.map(([, { crest }]) => crest[0]?.join('/'))).size).toBe(bars.length);
  });

  describe.each(bars)('of %s', (_, bar) => {
    const { rim, track, rest, fill, grain, mark, weave, fish, cap, crest } = bar;

    it('tells the bar and the fish apart by lightness alone', () => {
      // The bar lights up as the fish is in it.
      expect(apart(fill, track)).toBeGreaterThanOrEqual(5);
      expect(apart(fill, rest)).toBeGreaterThanOrEqual(3);
      expect(apart(grain, rest)).toBeGreaterThanOrEqual(3);
      expect(lightness(fill)).toBeGreaterThan(lightness(rest));
      // Without it, it is still to be seen, and its pale ends show where it reaches.
      expect(apart(rest, track)).toBeGreaterThanOrEqual(1.25);
      expect(apart('w', rest)).toBeGreaterThanOrEqual(3);
      // The fish: dark on the light bar, light on everything dark.
      expect(apart('k', fill)).toBeGreaterThanOrEqual(4.5);
      expect(apart('k', grain)).toBeGreaterThanOrEqual(4.5);
      expect(apart(mark, track)).toBeGreaterThanOrEqual(6);
      expect(apart(mark, rest)).toBeGreaterThanOrEqual(4);
      expect(apart(rim, track)).toBeGreaterThanOrEqual(2);
      // The meter is one row between two of its frame.
      expect(apart(rim, fill)).toBeGreaterThanOrEqual(1.2);
      expect(apart(rim, mark)).toBeGreaterThanOrEqual(1.1);
      // The meter says by its colour which way it goes.
      expect([fill, grain]).not.toContain(mark);
    });

    it('is made of something that does not hide the fish', () => {
      expect(apart(grain, fill)).toBeLessThanOrEqual(1.5);
      expect(weave.length).toBeGreaterThan(0);
    });

    it('marks the fish in the one width there is', () => {
      const { wide, tall } = REEL_ART.fish;
      expect(fish.length).toBeLessThanOrEqual(tall);
      // An odd number of rows, so that it lies in the middle of the bar.
      expect(fish.length % 2).toBe(1);
      for (const row of fish) expect(row).toMatch(new RegExp(`^[.#]{${wide}}$`));
      expect(fish.some((row) => row.startsWith('#'))).toBe(true);
      expect(fish.some((row) => row.endsWith('#'))).toBe(true);
      expect(fish.join('').replaceAll('.', '').length).toBeGreaterThanOrEqual(20);
    });

    it('has ends and an ornament that fit, in colours that there are', () => {
      expect(cap.length).toBeLessThanOrEqual(REEL_ART.cap.tall);
      for (const row of cap) expect(row).toHaveLength(REEL_ART.cap.wide);
      const wide = crest[0]?.[0]?.length ?? 0;
      expect(wide).toBeLessThanOrEqual(REEL_ART.crest.wide);
      for (const picture of crest) {
        expect(picture).toHaveLength(crest[0]?.length ?? 0);
        expect(picture.length).toBeLessThanOrEqual(REEL_ART.crest.tall);
        for (const row of picture) expect(row).toHaveLength(wide);
      }
      for (const letter of [...cap, ...crest.flat()].join('')) {
        if (letter !== '.') expect(Object.keys(REEL_PAINTS)).toContain(letter);
      }
    });
  });
});

describe('other colourings of the rods', () => {
  it('are for rods that there are, each with an id of its own', () => {
    for (const { rod } of ROD_PAINTS) expect(RODS.map(({ id }) => id)).toContain(rod);
    expect(new Set(ROD_PAINTS.map(({ id }) => id)).size).toBe(ROD_PAINTS.length);
  });
});
