import { blank, type Sprite, stamp } from './pixelArt';

/**
 * The game's name as a drawing, for the title screen. The letters are drawn small and
 * plain here, then made twice as fine with their corners eased, and given a light top, a
 * shaded foot, a dark edge and a shadow. The dot of the i is a float, and it bobs.
 */

const LETTERS: Record<string, readonly string[]> = {
  F: [
    '##########.',
    '##########.',
    '##########.',
    '#########..',
    '####.......',
    '####.......',
    '########...',
    '#########..',
    '#########..',
    '########...',
    '####.......',
    '####.......',
    '####.......',
    '####.......',
    '####.......',
    '####.......',
  ],
  i: ['####', '####', '####', '####', '####', '####', '####', '####', '####', '####', '####'],
  s: [
    '.########',
    '#########',
    '#########',
    '####.....',
    '########.',
    '#########',
    '.########',
    '.....####',
    '#########',
    '#########',
    '########.',
  ],
  h: [
    '####......',
    '####......',
    '####......',
    '####......',
    '####......',
    '########..',
    '#########.',
    '##########',
    '####..####',
    '####..####',
    '####..####',
    '####..####',
    '####..####',
    '####..####',
    '####..####',
    '####..####',
  ],
  l: Array.from({ length: 16 }, () => '####'),
  y: [
    '####..####',
    '####..####',
    '####..####',
    '####..####',
    '####..####',
    '####..####',
    '####..####',
    '##########',
    '##########',
    '.#########',
    '......####',
    '......####',
    '#########.',
    '#########.',
    '########..',
  ],
};

/** The float over the i, in the fine pixels. `r` red, `R` its shade, `w` white, `W` its shade, `k` its tip. */
const FLOAT = [
  '....kk....',
  '....kk....',
  '..rrrrrr..',
  '.rwwrrrrR.',
  '.rwrrrrrR.',
  'rrrrrrrrRR',
  'wwwwwwwwWW',
  '.wwwwwwWW.',
  '.wwwwwWWW.',
  '..WWWWWW..',
];

export const LOGO_COLOURS = [
  '',
  '#10202b', // the edge
  '#0b3a45', // the shadow
  '#fff6d0', // light along the top of a stroke
  '#ffe08a',
  '#f2bd4e',
  '#d88f35',
  '#9c5a2a', // the foot of a stroke
  '#e5483f',
  '#a82d35',
  '#fff8e2',
  '#c9c2b0',
] as const;
const [EDGE, SHADOW, LIGHT, FOOT] = [1, 2, 3, 7];
const FLOATS: Record<string, number> = { k: 1, r: 8, R: 9, w: 10, W: 11 };

const BASE = 16;
const GAP = 1;
/** Room round the letters for the edge and the shadow. */
const ROOM = 3;
/** Fine pixels of head room for the float when it is up. */
const HEAD = 4;

/** Each pixel made four, with corners eased (the old Scale2x rule). */
function finer(mask: Sprite): Sprite {
  const out = blank(mask.width * 2, mask.height * 2);
  const at = (x: number, y: number): number =>
    x < 0 || y < 0 || x >= mask.width || y >= mask.height
      ? 0
      : (mask.cells[y * mask.width + x] ?? 0);
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      const own = at(x, y);
      const [up, left, right, down] = [at(x, y - 1), at(x - 1, y), at(x + 1, y), at(x, y + 1)];
      const eased = up !== down && left !== right;
      const to = (dx: number, dy: number, value: number): void => {
        out.cells[(y * 2 + dy) * out.width + x * 2 + dx] = value;
      };
      to(0, 0, eased && left === up ? left : own);
      to(1, 0, eased && up === right ? right : own);
      to(0, 1, eased && left === down ? left : own);
      to(1, 1, eased && down === right ? right : own);
    }
  }
  return out;
}

/** The whole name. `lift` is how many fine pixels the float stands above its lowest. */
export function drawLogo(lift = 0): Sprite {
  const word = [...'Fishly'];
  const widthOf = (letter: string): number => LETTERS[letter]?.[0]?.length ?? 0;
  const width = word.reduce((sum, letter) => sum + widthOf(letter) + GAP, -GAP);
  const small = blank(width, BASE + 4);
  let left = 0;
  let dotAt = 0;
  for (const letter of word) {
    const rows = LETTERS[letter] ?? [];
    const top = letter === 'y' ? BASE - 11 : BASE - rows.length;
    if (letter === 'i') dotAt = left;
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '#') small.cells[(top + y) * width + left + x] = 1;
      }
    });
    left += widthOf(letter) + GAP;
  }
  const mask = finer(small);
  const out = blank(mask.width + ROOM * 2, mask.height + ROOM * 2 + HEAD);
  const put = (x: number, y: number, colour: number, over = true): void => {
    if (x < 0 || y < 0 || x >= out.width || y >= out.height) return;
    const cell = y * out.width + x;
    if (over || out.cells[cell] === 0) out.cells[cell] = colour;
  };
  const filled = (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < mask.width && y < mask.height && mask.cells[y * mask.width + x] === 1;
  const [ox, oy] = [ROOM - 1, ROOM - 1 + HEAD];
  const around = (dx: number, dy: number, colour: number): void => {
    for (let y = 0; y < mask.height; y++) {
      for (let x = 0; x < mask.width; x++) {
        if (filled(x, y)) put(x + ox + dx, y + oy + dy, colour);
      }
    }
  };
  for (const [dx, dy] of [
    [2, 3],
    [1, 3],
    [2, 2],
  ] as const)
    around(dx, dy, SHADOW);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) around(dx, dy, EDGE);
  for (let y = 0; y < mask.height; y++) {
    // Four bands down the letters, each running into the next in a checker of two rows.
    const down = (y / mask.height) * 3.6;
    for (let x = 0; x < mask.width; x++) {
      if (!filled(x, y)) continue;
      const part = down % 1;
      const mixes = part > 0.8 && (x + y) % 2 === 0 ? 1 : 0;
      const band = 4 + Math.min(2, Math.floor(down * 0.8) + mixes);
      const colour = !filled(x, y - 1) ? LIGHT : !filled(x, y + 1) ? FOOT : band;
      put(x + ox, y + oy, colour);
    }
  }
  // The float over the i, with an edge of its own.
  const float = (dx: number, dy: number, only?: number): void => {
    FLOAT.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const colour = FLOATS[row[x] ?? ''];
        if (colour) put(ox + dotAt * 2 - 1 + x + dx, HEAD - lift + y + dy, only ?? colour);
      }
    });
  };
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) float(dx, dy, EDGE);
  float(0, 0);
  return out;
}

/** A leaping fish, for the bar that fills as the game loads. */
export function drawSwimmer(): Sprite {
  return stamp(blank(11, 7), ['#..####..', '##.######', '#######.#', '##.######', '#..####..'], 1);
}
