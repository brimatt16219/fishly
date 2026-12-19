import { describe, expect, it } from 'vitest';
import { FONTS } from './fonts';
import { blank } from './pixelArt';
import { CAP_HEIGHT, DESCENT, drawText, makeFont, measureText, wrapText } from './pixelFont';

/** Every character on a keyboard except the space. */
const PRINTABLE = Array.from({ length: 94 }, (_, index) => String.fromCharCode(33 + index));

describe.each(FONTS)('the $name font', (font) => {
  it('has every keyboard character', () => {
    const missing = PRINTABLE.filter((character) => !font.glyphs.has(character));
    expect(missing).toEqual([]);
  });

  it('has rows of one width in every glyph, and a sensible height', () => {
    for (const [character, glyph] of font.glyphs) {
      const widths = new Set(glyph.rows.map((row) => row.length));
      expect([character, [...widths]]).toEqual([character, [glyph.width]]);
      expect(glyph.width, character).toBeGreaterThan(0);
      expect(glyph.width, character).toBeLessThanOrEqual(5);
      expect(glyph.rows.length, character).toBeGreaterThanOrEqual(CAP_HEIGHT);
      expect(glyph.rows.length, character).toBeLessThanOrEqual(CAP_HEIGHT + DESCENT);
    }
  });

  it('uses only filled and empty pixels, and leaves no glyph blank', () => {
    for (const [character, glyph] of font.glyphs) {
      const text = glyph.rows.join('');
      expect(text, character).toMatch(/^[#.]+$/);
      expect(text, character).toContain('#');
    }
  });

  it('draws no two characters the same', () => {
    const seen = new Map<string, string>();
    for (const [character, glyph] of font.glyphs) {
      const key = glyph.rows.join('/');
      expect([character, seen.get(key)]).toEqual([character, undefined]);
      seen.set(key, character);
    }
  });

  it('keeps digits one width, so numbers line up', () => {
    const widths = new Set([...'0123456789'].map((digit) => font.glyphs.get(digit)?.width));
    expect(widths.size).toBe(1);
  });
});

describe('text layout', () => {
  // A tiny font with plain numbers: every glyph two pixels wide.
  const font = makeFont('Test', { a: '##/##', b: '#./.#', c: '.#/#.' }, 3);

  it('measures a line without a gap after the last character', () => {
    expect(measureText(font, '')).toBe(0);
    expect(measureText(font, 'a')).toBe(2);
    expect(measureText(font, 'ab')).toBe(5);
    expect(measureText(font, 'a b')).toBe(2 + 1 + 3 + 1 + 2);
  });

  it('gives an unknown character the width of the stand-in box', () => {
    expect(measureText(font, '?')).toBe(4);
  });

  it('wraps at spaces', () => {
    // 'aa aa' is 5 + 1 + 3 + 1 + 5 = 15 wide.
    expect(wrapText(font, 'aa aa aa', 15)).toEqual(['aa aa', 'aa']);
    expect(wrapText(font, 'aa aa aa', 14)).toEqual(['aa', 'aa', 'aa']);
    expect(wrapText(font, 'aa aa aa', 100)).toEqual(['aa aa aa']);
  });

  it('never makes a line wider than asked, even for one long word', () => {
    const lines = wrapText(font, 'aaaaaaa bb', 8);
    // 'a bb' would be 12 wide, so 'bb' goes to a line of its own.
    expect(lines).toEqual(['aaa', 'aaa', 'a', 'bb']);
    for (const line of lines) expect(measureText(font, line)).toBeLessThanOrEqual(8);
  });

  it('keeps line breaks and drops extra spaces', () => {
    expect(wrapText(font, 'a\n\nb  c', 100)).toEqual(['a', '', 'b c']);
  });

  it('draws glyphs where asked and clips at the edges', () => {
    const sprite = blank(6, 3);
    const end = drawText(sprite, font, 'ab', 1, 1, 7);
    expect(end).toBe(6);
    // 'a' fills columns 1 and 2 of rows 1 and 2; 'b' starts at column 4.
    expect(Array.from(sprite.cells)).toEqual([
      0, 0, 0, 0, 0, 0, 0, 7, 7, 0, 7, 0, 0, 7, 7, 0, 0, 7,
    ]);
    expect(() => drawText(sprite, font, 'abc', -3, -1, 7)).not.toThrow();
  });
});
