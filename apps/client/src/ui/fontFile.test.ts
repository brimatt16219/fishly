import { describe, expect, it } from 'vitest';
import { buildFontFile, UNITS_PER_PIXEL } from './fontFile';
import { FONTS } from './fonts';

const regular = FONTS.find((font) => font.name === 'Regular');
if (!regular) throw new Error('No Regular font');
const file = buildFontFile(regular, 'Fishly');
const view = new DataView(file.buffer);

/** Where each table starts and how long it is. */
function tables(): Map<string, { offset: number; length: number; checksum: number }> {
  const found = new Map<string, { offset: number; length: number; checksum: number }>();
  const count = view.getUint16(4);
  for (let i = 0; i < count; i++) {
    const at = 12 + i * 16;
    const tag = String.fromCharCode(...file.slice(at, at + 4));
    found.set(tag, {
      checksum: view.getUint32(at + 4),
      offset: view.getUint32(at + 8),
      length: view.getUint32(at + 12),
    });
  }
  return found;
}

function sum(from: number, length: number): number {
  let total = 0;
  for (let i = from; i < from + length; i += 4) {
    let word = 0;
    for (let j = 0; j < 4; j++)
      word = word * 256 + (i + j < from + length ? (file[i + j] ?? 0) : 0);
    total = (total + word) % 0x100000000;
  }
  return total;
}

/** The glyph a character maps to, read from the cmap's format 4 subtable. */
function glyphOf(character: string): number {
  const cmap = tables().get('cmap');
  if (!cmap) throw new Error('No cmap');
  const sub = cmap.offset + view.getUint32(cmap.offset + 8);
  const segments = view.getUint16(sub + 6) / 2;
  const code = character.charCodeAt(0);
  for (let i = 0; i < segments; i++) {
    const end = view.getUint16(sub + 14 + i * 2);
    const start = view.getUint16(sub + 16 + segments * 2 + i * 2);
    if (code >= start && code <= end) {
      const delta = view.getUint16(sub + 16 + segments * 4 + i * 2);
      return (code + delta) % 0x10000;
    }
  }
  return 0;
}

describe('the font file', () => {
  it('has the tables a TrueType font needs, each with a correct checksum', () => {
    const found = tables();
    expect([...found.keys()].sort()).toEqual(
      ['OS/2', 'cmap', 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp', 'name', 'post'].sort(),
    );
    for (const [tag, table] of found) {
      if (tag === 'head') continue; // holds the adjustment, so its sum is taken with it zeroed
      expect(sum(table.offset, table.length), tag).toBe(table.checksum);
      expect(table.offset % 4, tag).toBe(0);
    }
    // The whole file sums to the magic number.
    expect(sum(0, file.length)).toBe(0xb1b0afba);
  });

  it('maps every character of the font to its own glyph, and space to an empty one', () => {
    const characters = [...regular.glyphs.keys()].filter((c) => c !== ' ');
    const glyphs = characters.map(glyphOf);
    expect(glyphs.every((glyph) => glyph > 1)).toBe(true);
    expect(new Set(glyphs).size).toBe(characters.length);
    expect(glyphOf(' ')).toBe(1);
    expect(glyphOf('\u00e9')).toBe(0);
  });

  it('gives each glyph the width the canvas text uses', () => {
    const hmtx = tables().get('hmtx');
    if (!hmtx) throw new Error('No hmtx');
    for (const character of ['A', 'i', 'm', '_', '.']) {
      const glyph = regular.glyphs.get(character);
      if (!glyph) throw new Error(character);
      const advance = view.getUint16(hmtx.offset + glyphOf(character) * 4);
      expect(advance, character).toBe((glyph.width + regular.gap) * UNITS_PER_PIXEL);
    }
  });

  it('draws each run of pixels in a row as one outline', () => {
    const glyf = tables().get('glyf');
    const loca = tables().get('loca');
    if (!glyf || !loca) throw new Error('No glyf');
    const glyph = glyphOf('I');
    const start = view.getUint32(loca.offset + glyph * 4);
    const contours = view.getInt16(glyf.offset + start);
    const rows = regular.glyphs.get('I')?.rows ?? [];
    const runs = rows.reduce((total, row) => total + (row.match(/#+/g)?.length ?? 0), 0);
    expect(contours).toBe(runs);
  });
});
