import type { Sprite } from './pixelArt';

/**
 * Fishly's own pixel fonts and the code that sets text with them.
 *
 * A glyph is written as rows of text separated by `/`, where `#` is a filled
 * pixel. Row 0 is the top of a capital letter and row 6 sits on the baseline;
 * rows 7 and 8 are for tails that hang below it. Letters differ in width.
 */

/** Rows from the top of a capital letter down to the baseline. */
export const CAP_HEIGHT = 7;
/** Rows a tail may hang below the baseline. */
export const DESCENT = 2;

export interface Glyph {
  width: number;
  rows: readonly string[];
}

export interface PixelFont {
  name: string;
  glyphs: ReadonlyMap<string, Glyph>;
  /** Width of a space, before the gap that follows every character. */
  spaceWidth: number;
  /** Empty pixels between one character and the next. */
  gap: number;
  /** Distance from one line's top to the next line's top. */
  lineHeight: number;
}

/** Drawn for a character the font does not have. */
const MISSING: Glyph = {
  width: 4,
  rows: ['####', '#..#', '#..#', '#..#', '#..#', '#..#', '####'],
};

export function makeFont(
  name: string,
  source: Readonly<Record<string, string>>,
  spaceWidth: number,
): PixelFont {
  const glyphs = new Map<string, Glyph>();
  for (const [character, text] of Object.entries(source)) {
    const rows = text.split('/');
    glyphs.set(character, { width: rows[0]?.length ?? 0, rows });
  }
  return { name, glyphs, spaceWidth, gap: 1, lineHeight: CAP_HEIGHT + DESCENT + 2 };
}

function glyphFor(font: PixelFont, character: string): Glyph | undefined {
  if (character === ' ') return undefined;
  return font.glyphs.get(character) ?? MISSING;
}

/** Width of one line of text in pixels, without a gap after the last character. */
export function measureText(font: PixelFont, text: string): number {
  let width = 0;
  for (const character of text) {
    width += (glyphFor(font, character)?.width ?? font.spaceWidth) + font.gap;
  }
  return Math.max(0, width - font.gap);
}

/**
 * Breaks text into lines no wider than `maxWidth` pixels, at spaces. A word
 * too long for a line by itself is split where it runs out of room. A line
 * break in the text is kept.
 */
export function wrapText(font: PixelFont, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ').filter((part) => part.length > 0)) {
      const joined = line ? `${line} ${word}` : word;
      if (measureText(font, joined) <= maxWidth) {
        line = joined;
        continue;
      }
      if (line) lines.push(line);
      // The word starts a new line; split it if even that is too narrow.
      line = '';
      for (const character of word) {
        if (line && measureText(font, line + character) > maxWidth) {
          lines.push(line);
          line = '';
        }
        line += character;
      }
    }
    lines.push(line);
  }
  return lines;
}

/**
 * Draws one line of text into a sprite, with the top of its capitals at `y`.
 * Returns the x just past the last character.
 */
export function drawText(
  target: Sprite,
  font: PixelFont,
  text: string,
  x: number,
  y: number,
  colour: number,
): number {
  let left = x;
  for (const character of text) {
    const glyph = glyphFor(font, character);
    if (!glyph) {
      left += font.spaceWidth + font.gap;
      continue;
    }
    glyph.rows.forEach((row, rowIndex) => {
      const ty = y + rowIndex;
      if (ty < 0 || ty >= target.height) return;
      for (let column = 0; column < row.length; column++) {
        const tx = left + column;
        if (row[column] === '#' && tx >= 0 && tx < target.width) {
          target.cells[ty * target.width + tx] = colour;
        }
      }
    });
    left += glyph.width + font.gap;
  }
  return left - font.gap;
}
