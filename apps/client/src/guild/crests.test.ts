import { GUILDS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { CREST_MARKS, CREST_SHAPES, CREST_SYMBOLS } from './crestPictures';
import { crestColors, crestSprite, markSprite, NO_GUILD } from './crests';
import { CrestFlag, markShape } from './crestThings';

describe('the pictures of crests', () => {
  it('are there for every shape and symbol of the game data, in their size', () => {
    for (const { id } of GUILDS.crest.shapes) expect(CREST_SHAPES[id], id).toHaveLength(16);
    for (const [pictures, size] of [
      [CREST_SYMBOLS, 11],
      [CREST_MARKS, 7],
    ] as const) {
      expect(Object.keys(pictures).sort()).toEqual(GUILDS.crest.symbols.map(({ id }) => id).sort());
      for (const [id, rows] of Object.entries(pictures)) {
        expect(rows, id).toHaveLength(size);
        for (const row of rows) expect(row, id).toMatch(new RegExp(`^[.#]{${size}}$`));
      }
    }
  });

  it('are all different, and hold a symbol that is seen', () => {
    for (const pictures of [CREST_SYMBOLS, CREST_MARKS]) {
      const drawn = Object.values(pictures).map((rows) => rows.join());
      expect(new Set(drawn).size).toBe(drawn.length);
    }
    for (const { id: shape } of GUILDS.crest.shapes) {
      for (const { id: symbol } of GUILDS.crest.symbols) {
        const { cells } = crestSprite({ shape, symbol });
        const sizes = [CREST_SYMBOLS, CREST_MARKS].map(
          (pictures) => pictures[symbol]?.join('').match(/#/g)?.length,
        );
        expect(sizes).toContain(cells.filter((cell) => cell === 3).length);
        // The symbol lies on the shape: beside every pixel of it is more of the crest.
        cells.forEach((cell, at) => {
          if (cell !== 3) return;
          for (const beside of [at - 1, at + 1, at - 18, at + 18]) {
            expect(cells[beside], `${symbol} on ${shape}`).toBeGreaterThan(0);
          }
        });
      }
    }
    expect(
      markSprite({ symbol: 'crab' }).cells.filter((cell) => cell === 3).length,
    ).toBeGreaterThan(9);
  });

  it('are cream and navy for nobody, and for what cannot be read', () => {
    expect(crestColors('')).toEqual(NO_GUILD);
    expect(crestColors('round/fish/3/3')).toEqual(NO_GUILD);
    expect(crestColors('round/fish/2/8')).toEqual({
      field: GUILDS.crest.colors[2],
      mark: GUILDS.crest.colors[8],
    });
  });

  it('make a shape for the world as wide as asked', () => {
    const shape = markShape('wheel', 0.7, 0xffffff);
    shape.computeBoundingBox();
    expect(shape.boundingBox?.max.x).toBeCloseTo(0.35);
    expect(shape.boundingBox?.min.y).toBeCloseTo(-0.35);
    expect(CrestFlag).toBeDefined();
  });
});
