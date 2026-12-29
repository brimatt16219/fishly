// Draws the game's icon for the browser's tab and a phone's home screen: the float of the
// title, in the sea. Run it after changing the drawing: node tools/icon.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const INKS = {
  '.': undefined,
  k: '#10202b',
  r: '#e5483f',
  R: '#a82d35',
  w: '#fff8e2',
  W: '#c9c2b0',
  f: '#e8f4f0',
  s: '#3f97a6',
  d: '#1f6a82',
};
const DRAWING = [
  '.......kk.......',
  '.......kk.......',
  '....kkkkkkkk....',
  '...krrrrrrrrk...',
  '..krrwwrrrrRRk..',
  '..krwwrrrrrRRk..',
  '.krrwrrrrrrrRRk.',
  '.krrrrrrrrrrRRk.',
  '.kkkkkkkkkkkkkk.',
  '.kwwwwwwwwwwWWk.',
  '.kwwwwwwwwwwWWk.',
  'ffkwwwwwwwwWWkff',
  'ssffkwwwwWWkffss',
  'sssssffffffsssss',
  'dsssddsssddsssdd',
  '.dddddddddddddd.',
];
/** What lies behind it on a home screen, which shows no clear pixels. */
const SKY = '#0f2f3f';

const TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  let crc = ~0;
  for (const byte of body) crc = TABLE[(crc ^ byte) & 255] ^ (crc >>> 8);
  const head = Buffer.alloc(4);
  const foot = Buffer.alloc(4);
  head.writeUInt32BE(data.length);
  foot.writeUInt32BE(~crc >>> 0);
  return Buffer.concat([head, body, foot]);
}

/** The drawing with `scale` pixels for each of its own and `room` of them clear round it. */
function png(scale, room = 0, behind = undefined) {
  const size = (DRAWING.length + room * 2) * scale;
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cell = DRAWING[Math.floor(y / scale) - room]?.[Math.floor(x / scale) - room] ?? '.';
      const ink = INKS[cell] ?? behind;
      if (!ink) continue;
      const at = y * (size * 4 + 1) + 1 + x * 4;
      rows.writeUIntBE(Number.parseInt(ink.slice(1), 16), at, 3);
      rows[at + 3] = 255;
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 6], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const folder = new URL('../apps/client/public/', import.meta.url);
mkdirSync(folder, { recursive: true });
writeFileSync(new URL('icon-32.png', folder), png(2));
writeFileSync(new URL('icon-192.png', folder), png(12));
writeFileSync(new URL('icon-home.png', folder), png(9, 2, SKY));
