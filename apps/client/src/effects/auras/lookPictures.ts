import { LOOK_EFFECT_PARTS, type LookStylePart, ROD_GLOWS, TRAILS, WAKES } from '@fishly/content';
import { type PictureLine, withAura } from './picture';
import { AURA_PICTURE, AURA_PIXELS } from './shapes';

/**
 * Small pictures of the looks that are no clothes, for the wardrobe: a trail as it lies
 * behind somebody, a rod in a glow, which moves, and a boat from above in its wake.
 */

type EffectPart = (typeof LOOK_EFFECT_PARTS)[number];
export const isEffect = (part: LookStylePart): part is EffectPart =>
  (LOOK_EFFECT_PARTS as readonly LookStylePart[]).includes(part);

const SIZE = 32;
const ROD: PictureLine = { from: [5, 27], to: [27, 5], reach: 0.75 };
const WOOD = 0x8a5a34;
const WOOD_LIT = 0xc08a50;
const GRIP = 0x3c2c28;
const CORK = 0xe0c090;
const FOOT = 0x5c6478;

type Put = (x: number, y: number, color: number) => void;

function trail(put: Put, id: string): void {
  // A path from the lower left to the upper right, the oldest of it lowest.
  const spots = [
    [5, 26],
    [11, 23],
    [13, 16],
    [20, 14],
    [22, 7],
  ] as const;
  const one = TRAILS[id];
  if (!one) {
    for (const [x, y] of spots) for (const dy of [0, 1, 2]) put(x, y - dy, FOOT);
    return;
  }
  const { shapes, inks, rise } = one;
  spots.forEach(([x, y], i) => {
    const age = 1 - (i + 1) / spots.length;
    const shape = shapes[Math.min(shapes.length - 1, Math.floor(age * shapes.length))] ?? 'dot';
    const ink = inks[i % inks.length] ?? [0xffffff, 0xffffff];
    const half = (AURA_PICTURE - 1) / 2;
    AURA_PIXELS[shape].forEach((which, at) => {
      if (which === 0) return;
      const up = Math.round((rise * age) / 3);
      const px = x + 1 - half + (at % AURA_PICTURE);
      put(px, y - up - half + Math.floor(at / AURA_PICTURE), ink[which - 1] ?? 0xffffff);
    });
  });
}

function rod(put: Put): void {
  for (let i = 0; i <= 22; i++) {
    const [x, y] = [5 + i, 27 - i];
    if (i < 6) {
      const color = i < 1 || i === 5 ? GRIP : CORK;
      put(x, y, color);
      put(x + 1, y, color);
    } else {
      put(x, y, WOOD);
      if (i < 15) put(x, y - 1, WOOD_LIT);
    }
  }
}

/** Seen from above, sailing up and to the right of its foam. */
function boat(put: Put, id: string): void {
  const [bright = 0xffffff, middle = 0xd8f0f8, last = 0x9cc8dc] = WAKES[id] ?? [];
  for (let i = 0; i < 9; i++) {
    const y = 15 + i * 2;
    const wide = 5 + i;
    const color = i < 3 ? bright : i < 6 ? middle : last;
    for (const side of [-1, 1]) {
      const x = side < 0 ? 16 - wide : 15 + wide;
      put(x, y, color);
      put(x - side, y, color);
      if (i < 7) put(x, y + 1, color);
    }
    if (i > 1 && i % 2 === 0) {
      put(15 - (i % 4), y + 2, color);
      put(16 + (i % 4), y + 1, color);
      put(15, y, color);
    }
  }
  const hull = [1, 2, 3, 3, 4, 4, 4, 4, 4, 4, 4, 3];
  hull.forEach((half, row) => {
    for (let x = 16 - half; x < 16 + half; x++) {
      const isEdge = x === 16 - half || x === 15 + half || row === 0 || row === hull.length - 1;
      put(x, 4 + row, isEdge ? WOOD : row === 5 || row === 8 ? GRIP : WOOD_LIT);
    }
  });
}

export function effectPicture(part: EffectPart, id: string): ImageData {
  const data = new Uint8ClampedArray(SIZE * SIZE * 4);
  const put: Put = (x, y, color) => {
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
    data.set([color >> 16, (color >> 8) & 255, color & 255, 255], (y * SIZE + x) * 4);
  };
  if (part === 'trail') trail(put, id);
  else if (part === 'wake') boat(put, id);
  else rod(put);
  const plain = new ImageData(data, SIZE, SIZE);
  return part === 'rodGlow' ? withAura(plain, ROD_GLOWS[id], ROD) : plain;
}
