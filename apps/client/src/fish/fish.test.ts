import { VARIANTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { DEMO_FISH } from './demoFish';
import { bodySection, finHeight } from './shape';
import { finishSprite } from './sprite';
import { auraOf, dress, mixColor, shinyColor, shinyColors, sparkColors } from './variant';

describe('bodySection', () => {
  it.each(DEMO_FISH)('$name is tallest at its peak and smaller at both ends', (design) => {
    const height = (t: number): number => {
      const { top, bottom } = bodySection(design, t);
      return top + bottom;
    };
    expect(height(design.peak)).toBeCloseTo(design.length * design.depth, 6);
    expect(height(0)).toBeLessThan(height(design.peak) * 0.2);
    expect(height(1)).toBeCloseTo(height(design.peak) * design.stalk, 6);
  });

  it.each(DEMO_FISH)('$name never has a negative or missing size', (design) => {
    for (let i = 0; i <= 40; i++) {
      const { top, bottom, halfWidth } = bodySection(design, i / 40);
      expect(top).toBeGreaterThan(0);
      expect(bottom).toBeGreaterThan(0);
      expect(halfWidth).toBeGreaterThan(0);
    }
  });

  it('splits the height above and below the centre line by the belly share', () => {
    const design = { ...DEMO_FISH[0], belly: 0.7 } as (typeof DEMO_FISH)[number];
    const { top, bottom } = bodySection(design, design.peak);
    expect(bottom / (top + bottom)).toBeCloseTo(0.7, 6);
  });
});

describe('finHeight', () => {
  it('stays between nothing and full height for every shape', () => {
    for (const shape of ['sail', 'spikes', 'low'] as const) {
      for (let k = 0; k <= 6; k++) {
        const height = finHeight(shape, k / 6, k);
        expect(height).toBeGreaterThanOrEqual(0);
        expect(height).toBeLessThanOrEqual(1);
      }
    }
  });

  it('starts a sail and a low fin at the body', () => {
    expect(finHeight('sail', 0, 0)).toBe(0);
    expect(finHeight('low', 0, 0)).toBe(0);
    expect(finHeight('low', 1, 6)).toBe(0);
  });
});

describe('variants', () => {
  const wrasse = DEMO_FISH.find((fish) => fish.id === 'kelp-wrasse');
  if (!wrasse) throw new Error('No kelp wrasse');

  it('leaves a plain fish as it is', () => {
    expect(dress(wrasse, {})).toEqual({
      colors: wrasse.colors,
      mark: wrasse.pattern.color,
      patches: [],
      seeThrough: 0,
    });
    expect(sparkColors(wrasse.id, {})).toBeUndefined();
  });

  it('gives every variant colours of its own on every fish', () => {
    for (const design of DEMO_FISH) {
      const looks = [
        {},
        { shiny: true as const },
        { blessed: true as const },
        ...VARIANTS.coats.map(({ id }) => ({ coat: id })),
      ].map((variant) => dress(design, variant).colors.side);
      expect(new Set(looks).size, design.name).toBe(looks.length);
    }
  });

  it('lays a blessing over a coat, and keeps what each brings', () => {
    const both = dress(wrasse, { blessed: true, coat: 'mossback' });
    expect(both.patches).toHaveLength(2);
    expect(both.patches[0]?.glows).toBe(true);
    expect(both.colors.eye).toBe(wrasse.colors.eye);
  });

  it('gives every special fish an aura that reaches further the more it sells for', () => {
    expect(auraOf(wrasse.id, {})).toBeUndefined();
    expect(auraOf(wrasse.id, { coat: 'mossback' })?.power).toBe(1);
    expect(auraOf(wrasse.id, { shiny: true })?.power).toBe(2);
    expect(auraOf(wrasse.id, { blessed: true })?.power).toBe(3);
    for (const { id } of VARIANTS.coats) expect(auraOf(wrasse.id, { coat: id })).toBeDefined();
  });

  it('gives a fish that is several things at once all they bring, but one halo, from the best', () => {
    const aura = auraOf(wrasse.id, { shiny: true, blessed: true, coat: 'electric' });
    const hazes = aura?.layers.filter((layer) => layer.kind === 'haze');
    expect(hazes).toEqual(
      VARIANTS.blessed.looks.lanternquay?.aura.filter((layer) => layer.kind === 'haze'),
    );
    const kinds = aura?.layers.map((layer) => layer.kind);
    expect(kinds).toEqual(expect.arrayContaining(['bolts', 'glints', 'orbit', 'rays']));
    expect(kinds?.[0]).toBe('rays');
    expect(aura?.power).toBe(3);
  });

  it('mixes two colours by a share', () => {
    expect(mixColor(0x000000, 0xffffff, 0)).toBe(0x000000);
    expect(mixColor(0x000000, 0xffffff, 1)).toBe(0xffffff);
    expect(mixColor(0x204060, 0x406080, 0.5)).toBe(0x305070);
  });
});

describe('shiny colours', () => {
  it('changes every body colour and keeps the eye', () => {
    for (const { colors } of DEMO_FISH) {
      const shiny = shinyColors(colors);
      expect(shiny.back).not.toBe(colors.back);
      expect(shiny.side).not.toBe(colors.side);
      expect(shiny.fin).not.toBe(colors.fin);
      expect(shiny.eye).toBe(colors.eye);
    }
  });

  it('turns a colour to its opposite hue', () => {
    // Pure red becomes a light cyan: more green and blue than red.
    const shiny = shinyColor(0xff0000);
    const red = (shiny >> 16) & 255;
    const green = (shiny >> 8) & 255;
    const blue = shiny & 255;
    expect(green).toBeGreaterThan(red);
    expect(blue).toBeGreaterThan(red);
  });

  it('gives a valid colour for black, white and grey', () => {
    for (const hex of [0x000000, 0xffffff, 0x808080]) {
      const shiny = shinyColor(hex);
      expect(shiny).toBeGreaterThanOrEqual(0);
      expect(shiny).toBeLessThanOrEqual(0xffffff);
    }
  });
});

describe('finishSprite', () => {
  // A 3 by 3 picture with one solid pixel in the middle.
  const single = new Uint8Array(3 * 3 * 4);
  single.set([255, 0, 0, 255], 4 * 4);
  const outline = [10, 20, 30] as const;
  const pixel = (data: Uint8ClampedArray, x: number, y: number): number[] =>
    Array.from(data.slice((y * 3 + x) * 4, (y * 3 + x) * 4 + 4));

  it('keeps solid pixels and outlines the four pixels that touch them', () => {
    const out = finishSprite(single, 3, 3, false, outline);
    expect(pixel(out, 1, 1)).toEqual([255, 0, 0, 255]);
    for (const [x, y] of [
      [1, 0],
      [0, 1],
      [2, 1],
      [1, 2],
    ] as const) {
      expect(pixel(out, x, y)).toEqual([10, 20, 30, 255]);
    }
    // Corners touch only diagonally and stay empty.
    expect(pixel(out, 0, 0)).toEqual([0, 0, 0, 0]);
    expect(pixel(out, 2, 2)).toEqual([0, 0, 0, 0]);
  });

  it('drops pixels that are less than half there', () => {
    const faint = new Uint8Array(4);
    faint.set([255, 255, 255, 100]);
    expect(Array.from(finishSprite(faint, 1, 1, false, outline))).toEqual([0, 0, 0, 0]);
  });

  it('brightens mid tones from linear light to the screen curve', () => {
    const grey = new Uint8Array([128, 128, 128, 255]);
    expect(finishSprite(grey, 1, 1, false, outline)[0]).toBe(188);
  });

  it('turns the picture the right way up when rows arrive bottom first', () => {
    const rows = new Uint8Array(1 * 2 * 4);
    rows.set([255, 255, 255, 255], 0);
    const out = finishSprite(rows, 1, 2, true, outline);
    // The solid pixel was the first row given, so it ends up at the bottom.
    expect(out[4 + 3]).toBe(255);
    expect(Array.from(out.slice(4, 7))).toEqual([255, 255, 255]);
    expect(Array.from(out.slice(0, 3))).toEqual([10, 20, 30]);
  });
});
