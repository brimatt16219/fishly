import { CAP_HEIGHT, DESCENT, type Glyph, type PixelFont } from './pixelFont';

/**
 * Turns one of Fishly's pixel fonts into a TrueType font file, so HTML text,
 * including what the player types into a field, is set in the same pixels as
 * the canvas-drawn screens. Built in the page when it loads: the glyphs in
 * `fonts.ts` stay the only source.
 *
 * Every run of filled pixels in a row becomes one square-cornered outline.
 * One font pixel is 100 font units and the em is 10 pixels, so a CSS
 * font-size of 10 × n pixels draws each font pixel n CSS pixels across.
 */

/** Font units per font pixel. */
export const UNITS_PER_PIXEL = 100;
/** Font pixels per em: font-size divided by this gives CSS pixels per font pixel. */
export const PIXELS_PER_EM = 10;
const UNITS_PER_EM = UNITS_PER_PIXEL * PIXELS_PER_EM;
/** Space above the capitals, so a line is the font's own line height. */
const ABOVE = 2;
const ASCENT = (CAP_HEIGHT + ABOVE) * UNITS_PER_PIXEL;
const DESCENT_UNITS = DESCENT * UNITS_PER_PIXEL;

/** Drawn for a character the font does not have, as on the canvas. */
const NOTDEF: Glyph = {
  width: 4,
  rows: ['####', '#..#', '#..#', '#..#', '#..#', '#..#', '####'],
};

interface Outline {
  /** Each contour is four corners, clockwise. */
  contours: [number, number][][];
  advance: number;
  xMin: number;
  yMin: number;
  xMax: number;
  yMax: number;
}

function outline(glyph: Glyph | undefined, advancePixels: number): Outline {
  const contours: [number, number][][] = [];
  const rows = glyph?.rows ?? [];
  rows.forEach((row, rowIndex) => {
    // Row CAP_HEIGHT - 1 sits on the baseline; y goes up.
    const bottom = (CAP_HEIGHT - 1 - rowIndex) * UNITS_PER_PIXEL;
    const top = bottom + UNITS_PER_PIXEL;
    let start = -1;
    for (let column = 0; column <= row.length; column++) {
      const filled = row[column] === '#';
      if (filled && start < 0) start = column;
      if (!filled && start >= 0) {
        const left = start * UNITS_PER_PIXEL;
        const right = column * UNITS_PER_PIXEL;
        contours.push([
          [left, bottom],
          [left, top],
          [right, top],
          [right, bottom],
        ]);
        start = -1;
      }
    }
  });
  const xs = contours.flat().map(([x]) => x);
  const ys = contours.flat().map(([, y]) => y);
  return {
    contours,
    advance: advancePixels * UNITS_PER_PIXEL,
    xMin: xs.length ? Math.min(...xs) : 0,
    yMin: ys.length ? Math.min(...ys) : 0,
    xMax: xs.length ? Math.max(...xs) : 0,
    yMax: ys.length ? Math.max(...ys) : 0,
  };
}

/** A growing big-endian byte buffer. */
class Bytes {
  private data = new Uint8Array(256);
  length = 0;

  private room(more: number): void {
    if (this.length + more <= this.data.length) return;
    const bigger = new Uint8Array(Math.max(this.data.length * 2, this.length + more));
    bigger.set(this.data);
    this.data = bigger;
  }
  u8(value: number): this {
    this.room(1);
    this.data[this.length++] = value & 0xff;
    return this;
  }
  u16(value: number): this {
    return this.u8(value >> 8).u8(value);
  }
  i16(value: number): this {
    return this.u16(value < 0 ? value + 0x10000 : value);
  }
  u32(value: number): this {
    return this.u16(Math.floor(value / 0x10000) & 0xffff).u16(value & 0xffff);
  }
  tag(text: string): this {
    for (let i = 0; i < 4; i++) this.u8(text.charCodeAt(i) || 32);
    return this;
  }
  bytes(other: Uint8Array): this {
    this.room(other.length);
    this.data.set(other, this.length);
    this.length += other.length;
    return this;
  }
  zeros(count: number): this {
    for (let i = 0; i < count; i++) this.u8(0);
    return this;
  }
  pad4(): this {
    while (this.length % 4) this.u8(0);
    return this;
  }
  view(): Uint8Array {
    return this.data.slice(0, this.length);
  }
}

function checksum(table: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < table.length; i += 4) {
    const word =
      ((table[i] ?? 0) << 24) |
      ((table[i + 1] ?? 0) << 16) |
      ((table[i + 2] ?? 0) << 8) |
      (table[i + 3] ?? 0);
    sum = (sum + (word >>> 0)) % 0x100000000;
  }
  return sum;
}

/** The highest power of two not above n, and its exponent. */
function binarySearchFields(count: number, size: number): [number, number, number] {
  let exponent = 0;
  while (2 ** (exponent + 1) <= count) exponent++;
  const range = 2 ** exponent * size;
  return [range, exponent, count * size - range];
}

/**
 * Builds the font file. Characters come in code order, after the glyph for a
 * missing character and the space.
 */
export function buildFontFile(font: PixelFont, family: string): Uint8Array<ArrayBuffer> {
  const characters = [...font.glyphs.keys()]
    .filter(
      (character) =>
        character.length === 1 &&
        character !== ' ' &&
        character !== '\u00a0' &&
        character.charCodeAt(0) < 0xffff,
    )
    .sort((a, b) => a.charCodeAt(0) - b.charCodeAt(0));
  const outlines: Outline[] = [
    outline(NOTDEF, NOTDEF.width + font.gap),
    outline(undefined, font.spaceWidth + font.gap),
    ...characters.map((character) => {
      const glyph = font.glyphs.get(character) as Glyph;
      return outline(glyph, glyph.width + font.gap);
    }),
  ];
  // The ordinary space, and the one that keeps two words on a line.
  const codes: [number, number][] = [
    [0x20, 1],
    [0xa0, 1],
  ];
  characters.forEach((character, index) => {
    codes.push([character.charCodeAt(0), index + 2]);
  });
  codes.sort((a, b) => a[0] - b[0]);

  // glyf and loca
  const glyf = new Bytes();
  const offsets: number[] = [];
  let maxPoints = 0;
  let maxContours = 0;
  for (const shape of outlines) {
    offsets.push(glyf.length);
    if (shape.contours.length === 0) continue;
    maxContours = Math.max(maxContours, shape.contours.length);
    maxPoints = Math.max(maxPoints, shape.contours.length * 4);
    glyf.i16(shape.contours.length).i16(shape.xMin).i16(shape.yMin).i16(shape.xMax).i16(shape.yMax);
    shape.contours.forEach((_, index) => {
      glyf.u16(index * 4 + 3);
    });
    glyf.u16(0); // no instructions
    const points = shape.contours.flat();
    for (const _ of points) glyf.u8(0x01); // on the curve, coordinates as two bytes each
    let previous = 0;
    for (const [x] of points) {
      glyf.i16(x - previous);
      previous = x;
    }
    previous = 0;
    for (const [, y] of points) {
      glyf.i16(y - previous);
      previous = y;
    }
    glyf.pad4();
  }
  offsets.push(glyf.length);
  const loca = new Bytes();
  for (const offset of offsets) loca.u32(offset);

  const inked = outlines.filter((shape) => shape.contours.length > 0);
  const xMin = Math.min(...inked.map((shape) => shape.xMin));
  const yMin = Math.min(...inked.map((shape) => shape.yMin));
  const xMax = Math.max(...inked.map((shape) => shape.xMax));
  const yMax = Math.max(...inked.map((shape) => shape.yMax));
  const advanceMax = Math.max(...outlines.map((shape) => shape.advance));

  const head = new Bytes()
    .u32(0x00010000)
    .u32(0x00010000)
    .u32(0) // checksum adjustment, filled in at the end
    .u32(0x5f0f3cf5)
    .u16(0b1011) // baseline at 0, left side bearing at 0, whole-number sizes
    .u16(UNITS_PER_EM)
    .zeros(16) // created and modified
    .i16(xMin)
    .i16(yMin)
    .i16(xMax)
    .i16(yMax)
    .u16(0)
    .u16(6)
    .i16(2)
    .i16(1) // long offsets in loca
    .i16(0);

  const hhea = new Bytes()
    .u32(0x00010000)
    .i16(ASCENT)
    .i16(-DESCENT_UNITS)
    .i16(0)
    .u16(advanceMax)
    .i16(Math.min(...inked.map((shape) => shape.xMin)))
    .i16(Math.min(...inked.map((shape) => shape.advance - shape.xMax)))
    .i16(xMax)
    .i16(1)
    .i16(0)
    .i16(0)
    .zeros(8)
    .i16(0)
    .u16(outlines.length);

  const maxp = new Bytes()
    .u32(0x00010000)
    .u16(outlines.length)
    .u16(maxPoints)
    .u16(maxContours)
    .u16(0)
    .u16(0)
    .u16(2)
    .zeros(16);

  const hmtx = new Bytes();
  for (const shape of outlines) hmtx.u16(shape.advance).i16(shape.xMin);

  const os2 = new Bytes()
    .u16(4)
    .i16(Math.round(outlines.reduce((sum, shape) => sum + shape.advance, 0) / outlines.length))
    .u16(400)
    .u16(5)
    .u16(0) // may be embedded anywhere
    .i16(650)
    .i16(600)
    .i16(0)
    .i16(75)
    .i16(650)
    .i16(600)
    .i16(0)
    .i16(350)
    .i16(UNITS_PER_PIXEL)
    .i16(300)
    .i16(0)
    .zeros(10) // panose
    .u32(1) // basic Latin
    .u32(0)
    .u32(0)
    .u32(0)
    .tag('FSHL')
    .u16(0x40 | 0x80) // regular, use these line metrics
    .u16(codes[0]?.[0] ?? 32)
    .u16(codes[codes.length - 1]?.[0] ?? 32)
    .i16(ASCENT)
    .i16(-DESCENT_UNITS)
    .i16(0)
    .u16(ASCENT)
    .u16(DESCENT_UNITS)
    .u32(1)
    .u32(0)
    .i16(5 * UNITS_PER_PIXEL)
    .i16(CAP_HEIGHT * UNITS_PER_PIXEL)
    .u16(0)
    .u16(32)
    .u16(1);

  // cmap: one Windows Unicode subtable, format 4, a segment per character.
  const segments = [...codes, [0xffff, 0] as [number, number]];
  const [searchRange, entrySelector, rangeShift] = binarySearchFields(segments.length, 2);
  const subtable = new Bytes()
    .u16(4)
    .u16(16 + segments.length * 8)
    .u16(0)
    .u16(segments.length * 2)
    .u16(searchRange)
    .u16(entrySelector)
    .u16(rangeShift);
  for (const [code] of segments) subtable.u16(code);
  subtable.u16(0);
  for (const [code] of segments) subtable.u16(code);
  for (const [code, glyph] of segments)
    subtable.u16(code === 0xffff ? 1 : (glyph - code + 0x10000) % 0x10000);
  for (const _ of segments) subtable.u16(0);
  const cmap = new Bytes().u16(0).u16(1).u16(3).u16(1).u32(12).bytes(subtable.view());

  const names: [number, string][] = [
    [1, family],
    [2, 'Regular'],
    [3, `${family} Regular`],
    [4, family],
    [6, family.replace(/[^A-Za-z0-9-]/g, '')],
  ];
  const strings = new Bytes();
  const name = new Bytes()
    .u16(0)
    .u16(names.length)
    .u16(6 + names.length * 12);
  for (const [id, text] of names) {
    name
      .u16(3)
      .u16(1)
      .u16(0x409)
      .u16(id)
      .u16(text.length * 2)
      .u16(strings.length);
    for (const character of text) strings.u16(character.charCodeAt(0));
  }
  name.bytes(strings.view());

  const post = new Bytes()
    .u32(0x00030000)
    .u32(0)
    .i16(-UNITS_PER_PIXEL)
    .i16(UNITS_PER_PIXEL)
    .u32(0)
    .zeros(16);

  const tables: [string, Uint8Array][] = (
    [
      ['OS/2', os2.view()],
      ['cmap', cmap.view()],
      ['glyf', glyf.view()],
      ['head', head.view()],
      ['hhea', hhea.view()],
      ['hmtx', hmtx.view()],
      ['loca', loca.view()],
      ['maxp', maxp.view()],
      ['name', name.view()],
      ['post', post.view()],
    ] as [string, Uint8Array][]
  ).sort(([a], [b]) => (a < b ? -1 : 1));

  const [tableRange, tableSelector, tableShift] = binarySearchFields(tables.length, 16);
  const file = new Bytes()
    .u32(0x00010000)
    .u16(tables.length)
    .u16(tableRange)
    .u16(tableSelector)
    .u16(tableShift);
  let offset = 12 + tables.length * 16;
  let headOffset = 0;
  for (const [tag, data] of tables) {
    if (tag === 'head') headOffset = offset;
    file.tag(tag).u32(checksum(data)).u32(offset).u32(data.length);
    offset += Math.ceil(data.length / 4) * 4;
  }
  for (const [, data] of tables) file.bytes(data).pad4();
  const bytes = file.view();
  const adjustment = (0xb1b0afba - checksum(bytes) + 0x100000000) % 0x100000000;
  new DataView(bytes.buffer).setUint32(headOffset + 8, adjustment);
  return bytes as Uint8Array<ArrayBuffer>;
}
