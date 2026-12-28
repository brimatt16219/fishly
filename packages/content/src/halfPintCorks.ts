import type { PintLayer } from './halfPintTypes.ts';
import type { Corner } from './types.ts';

/**
 * The Corks (task 5.123.4), the layer of the Half-Pint between the Green and the Snow. They
 * are no mines. They are the floats of a giants' net, as big as carts, straining upward on
 * their ropes. Nudge one and it nods and bumps the next, and the bump goes through the whole
 * field and carries along whoever is under way. Where the ring is at a moment follows from
 * where it began (`packages/shared/src/pintCorks.ts`); the room says that it has.
 */

/** Where the field lies in the layer, and how far it goes round there. */
const FIELD = { x: 20, z: 0, radius: 38 } as const;
const APART = 7.2;
/** Clear water: where one comes down, and the hole in the net. */
const CLEAR: readonly (readonly [x: number, z: number, radius: number])[] = [
  [0, 0, 3.6],
  [47, -14, 5.6],
];

/** In rows, as a net has them, and each a little out of its place, as the sea leaves nothing. */
function floats(): Corner[] {
  const out: Corner[] = [];
  const between = APART * 0.866;
  const rows = Math.ceil(FIELD.radius / between);
  const most = Math.ceil(FIELD.radius / APART) + 1;
  for (let row = -rows; row <= rows; row++) {
    for (let i = -most; i <= most; i++) {
      const k = (row + 40) * 31 + (i + 40) * 17;
      const x = FIELD.x + (i + (row % 2 === 0 ? 0 : 0.5)) * APART + (((k * 7) % 11) - 5) * 0.16;
      const z = FIELD.z + row * between + (((k * 5) % 13) - 6) * 0.13;
      if (Math.hypot(x - FIELD.x, z - FIELD.z) > FIELD.radius) continue;
      if (CLEAR.some(([cx, cz, far]) => Math.hypot(x - cx, z - cz) < far)) continue;
      out.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
    }
  }
  return out;
}

export const CORKS: PintLayer = {
  id: 'corks',
  name: 'The Corks',
  says: 'Corks, as big as carts, on a net with no end. Nudge one. Go on.',
  level: 70,
  needs: 'stove',
  without: 'It is too cold down there for a boat without a stove.',
  area: 'half-pint',
  habitat: 'the-corks',
  x: 160,
  z: 1850,
  radius: 66,
  look: {
    rules: 0x1f7a8c,
    breaks: 0xff9a4c,
    dark: 0x08262e,
    bed: 0x1a5a6c,
    patches: 0x237084,
    light: { color: 0xd8f6ff, strength: 1.6 },
    soft: { above: 0x90dce8, below: 0x1c5464, strength: 1.45 },
    flakes: { colors: [0xe0fbff, 0x9ad8e4], rise: 1.1, count: 30 },
  },
  // The head rope of the net, which is as thick as she is.
  link: { model: 'deep-net-rope', every: 2, clear: 2 },
  chain: [
    [-28, -31],
    [-12, -14],
    [0, 0],
    [16, 9],
    [34, 4],
    [47, -14],
  ],
  things: [
    ['deep-net-hole', 47, -14, 0],
    ['deep-net-label', -31, -34, 24],
    ['deep-net-needle', 14, 27, 64],
  ],
  bare: [[47, -14, 5]],
  grows: {
    seed: 74,
    models: [
      ['deep-net-mesh', 2, 620],
      ['deep-net-weed', 2, 300],
    ],
  },
  finds: [
    {
      id: 'carried-along',
      name: 'Carried along',
      says: 'One nods to the next, all the way across, and you went with it, like a word being passed on.',
      xp: 3500,
    },
    {
      id: 'net-label',
      name: 'The label on the net',
      x: -28,
      z: -31,
      says: 'A label, as large as a door: "If found, please put back in the water." So that is what they did.',
      xp: 2800,
    },
    {
      id: 'loose-cork',
      name: 'What the cork says',
      x: -42,
      z: 26,
      model: 'deep-loose-cork',
      says: 'One cork, off on its own. The hand turns it over. Somebody has written under it: "Mine."',
      xp: 3600,
      needs: 'hand',
      without: 'One cork, off on its own. Something is written under it. One would want a hand.',
    },
  ],
  swims: [
    { kind: 'fry', count: 7, x: 6, z: -10, wide: 6, deep: 4, seconds: 26 },
    { kind: 'fish', count: 2, x: 12, z: 8, wide: 5, deep: 4, seconds: 23 },
    { kind: 'round', count: 3, x: 26, z: -6, wide: 6, deep: 5, seconds: 27 },
    { kind: 'fish', count: 3, x: 34, z: 14, wide: 7, deep: 5, seconds: 29 },
    { kind: 'great', count: 1, x: 22, z: 26, wide: 9, deep: 6, seconds: 45 },
    { kind: 'fry', count: 8, x: 44, z: 4, wide: 7, deep: 5, seconds: 28 },
    { kind: 'fish', count: 2, x: 30, z: -26, wide: 7, deep: 5, seconds: 27 },
    { kind: 'great', count: 1, x: 8, z: -30, wide: 9, deep: 7, seconds: 47 },
    { kind: 'round', count: 3, x: -14, z: 12, wide: 7, deep: 5, seconds: 31 },
    { kind: 'fry', count: 7, x: -30, z: -18, wide: 7, deep: 6, seconds: 27 },
    { kind: 'fish', count: 2, x: -40, z: 14, wide: 6, deep: 6, seconds: 29 },
  ],
  ways: [
    {
      id: 'through-the-net',
      x: 47,
      z: -14,
      reach: 4,
      label: 'Down through the hole',
      to: { layer: 'snow' },
    },
  ],
  corks: {
    model: 'deep-cork',
    variants: 3,
    spots: floats(),
    touch: 2.2,
    runs: 9,
    goes: 46,
    wide: 4,
    rests: 2.5,
    stirs: 25,
    wait: 0.6,
    ride: 22,
    find: 'carried-along',
  },
};
