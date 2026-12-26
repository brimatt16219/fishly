import { describe, expect, it } from 'vitest';
import { BODIES, bend, footAt } from './bodies';
import { lumpOf, TarLump } from './TarLump';

describe('the legs of a great beast', () => {
  it('keep a foot where it is put while the body goes on', () => {
    const { longneck } = BODIES;
    const [from, to] = [footAt(longneck, 0.5, 2), footAt(longneck, 1.5, 2)];
    expect(from.down && to.down).toBe(true);
    expect(from.ahead - to.ahead).toBeCloseTo(1);
  });

  it('always have two feet or more on the ground', () => {
    for (const plan of Object.values(BODIES))
      for (let gone = 0; gone < plan.stride; gone += 0.05)
        expect([0, 1, 2, 3].filter((leg) => footAt(plan, gone, leg).down).length).toBeGreaterThan(
          1,
        );
  });

  it('bend so that the foot is where it should be', () => {
    for (const knee of [1, -1] as const) {
      const at = bend(1.75, 1.7, 3.1, 0.8, knee);
      const down = Math.cos(at.thigh) * 1.75 + Math.cos(at.shin) * 1.7;
      const ahead = -(Math.sin(at.thigh) * 1.75 + Math.sin(at.shin) * 1.7);
      expect(down).toBeCloseTo(3.1);
      expect(ahead).toBeCloseTo(0.8);
    }
  });
});

describe('the lump out of the tar', () => {
  it('covers the fish and a little round it, and comes clean where one rubs', () => {
    const [width, height] = [60, 30];
    const inFish = (i: number): boolean => i % width > 20 && i % width < 40 && i > 600 && i < 1200;
    const lump = lumpOf(inFish, width, height);
    expect(lump[10 * width + 18]).toBe(1);
    expect(lump[2 * width + 2]).toBe(0);
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i++) data[i * 4 + 3] = inFish(i) ? 255 : 0;
    const image = { data, width, height, colorSpace: 'srgb' } as ImageData;
    globalThis.ImageData ??= class {
      constructor(
        readonly data: Uint8ClampedArray,
        readonly width: number,
        readonly height: number,
      ) {}
    } as unknown as typeof ImageData;
    const heard: string[] = [];
    let clean = 0;
    const tar = new TarLump(
      (what) => void heard.push(what),
      () => clean++,
    );
    expect(tar.over(image, 0)).not.toBe(image);
    for (let x = 14; x < 48; x += 4) for (const y of [8, 14, 20, 25]) tar.rub(x, y);
    expect(tar.isClean).toBe(true);
    expect(clean).toBe(1);
    expect(heard.at(-1)).toBe('tarClean');
    expect(tar.over(image, 1)).toBe(image);
  });

  it('runs off by itself for whoever does not rub', () => {
    const data = new Uint8ClampedArray(20 * 20 * 4).fill(255);
    const image = { data, width: 20, height: 20, colorSpace: 'srgb' } as ImageData;
    const tar = new TarLump(
      () => {},
      () => {},
    );
    tar.over(image, 0);
    tar.over(image, 8);
    expect(tar.isClean).toBe(false);
    tar.over(image, 12);
    expect(tar.isClean).toBe(true);
  });
});
