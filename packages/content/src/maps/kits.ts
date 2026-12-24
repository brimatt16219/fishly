import type { Corner } from '../types.ts';
import type { Dye } from './dyes.ts';
import footprintsData from './footprints.json' with { type: 'json' };
import hulls from './hulls.json' with { type: 'json' };
import type { Row } from './rows.ts';

/**
 * Helpers for building with the kits (`tools/models/README.md`, "The kits"):
 * whole ships out of thirds with the walls that go with them, doors of old
 * stone, and which of the kits' models are in a player's way.
 */

/** The names the kits have to themselves, but for two older ones of vents and warm stones. A test holds this against the model files. */
export const KIT =
  /^steam-(?!(vent|stones)$)|^(dawn|glim|shore|ruin|rig|bit|stall)-|^hull-(stern|mid|bow|cutaway|ribs|scrap|upturned)$/;

/**
 * Every model of the kits that stands in anybody's way, for `BLOCKING`. Each
 * says in its own script what a person bumps into, a trunk and not its leaves,
 * so all of its box counts. Of a fern or a teapot that is nothing.
 */
export const KIT_BLOCKING: Readonly<Record<string, number>> = Object.fromEntries(
  Object.entries(footprintsData as unknown as Record<string, number[][]>)
    .filter(([name, boxes]) => KIT.test(name) && boxes.some(([a, , b]) => a !== b))
    .map(([name]) => [name, 1]),
);

/** The height of a ship's deck over the sea, and that of the raised one at her stern. */
export const HULL_DECK = hulls.deck;
export const HULL_AFT = hulls.aft;

/** A third of a ship: its model and its version (0 if left out). */
export type Third =
  | readonly ['hull-stern', version?: 0 | 1]
  | readonly ['hull-mid', version?: 0 | 1 | 2 | 3]
  | readonly ['hull-bow', version?: 0 | 1]
  | readonly ['hull-cutaway', version?: 0 | 1];

export interface Ship {
  /** The pieces themselves, for `walkways`. */
  walkways: Row[];
  /** What stops a player at her rails, but for her gates, and at the side of her stair. */
  walls: Corner[][];
  /** Moves rows written for a ship that lies with her middle at (0, 0) and her bow to +z to where she is. */
  aboard: (rows: readonly Row[]) => Row[];
}

const round = (value: number): number => Math.round(value * 1000) / 1000;

/** Half the width a player can walk on at some spot along a piece, inside the rail. */
function half(rings: readonly (readonly number[])[], z: number): number {
  const next = Math.max(
    1,
    rings.findIndex(([at = 0]) => at >= z),
  );
  const [za = 0, wa = 0] = rings[next - 1] ?? [];
  const [zb = 0, wb = 0] = rings[next] ?? [];
  return wa + ((wb - wa) * (z - za)) / (zb - za) - hulls.board;
}

/** The two rails of a piece from one spot along it to another. */
function rails(rings: readonly (readonly number[])[], from: number, to: number): Corner[][] {
  const along = [from, ...rings.map(([z = 0]) => z).filter((z) => z > from && z < to), to];
  return [-1, 1].map((side) => along.map((z) => [side * half(rings, z), z] as const));
}

/** The walls of one piece, round its own middle. */
function wallsOf([model, version = 0]: Third): Corner[][] {
  const { stern, mid, bow, gate, aftFrom, stair, hole } = hulls;
  if (model === 'hull-stern') {
    const [back, front] = [-3.8, aftFrom];
    const [near, far] = [stair.x - stair.width / 2, stair.x + stair.width / 2];
    return [
      ...rails(stern, back, 4),
      [
        [-half(stern, back), back],
        [half(stern, back), back],
      ],
      // The front of the cabin, with the stair up at one end of it.
      [
        [-half(stern, front), front],
        [near, front],
        [near, front + stair.run],
      ],
      [
        [far, front],
        [half(stern, front), front],
      ],
    ];
  }
  if (model === 'hull-mid') {
    if (version === 1) return [...rails(mid, -4, -gate), ...rails(mid, gate, 4)];
    if (version !== 3) return rails(mid, -4, 4);
    const [near, far] = [hole.x - hole.width / 2, half(mid, 0)];
    const [top, foot] = [hole.z - hole.depth / 2, hole.z + hole.depth / 2];
    return [
      ...rails(mid, -4, 4),
      [
        [far, top],
        [near, top],
        [near, foot],
        [far, foot],
      ],
    ];
  }
  if (model === 'hull-bow') {
    const tip = 3.4;
    return [
      ...rails(bow, -4, tip),
      [
        [-half(bow, tip), tip],
        [half(bow, tip), tip],
      ],
    ];
  }
  // The rooms are nobody's to walk in, so lines go through them.
  const rooms = -1;
  return [
    ...rails(mid, -4, 4),
    ...[rooms, rooms - 0.6, rooms - 1.2, rooms - 1.8, rooms - 2.4].map((z): Corner[] => [
      [-half(mid, z), z],
      [half(mid, z), z],
    ]),
  ];
}

/**
 * A ship out of thirds, written from her stern to her bow, with her middle at
 * (x, z). `turn` 0 has her bow to +z. The pieces go in a place's `walkways` and
 * the walls in its `walls`; `aboard` puts masts, stalls and people on her.
 */
export function kitShip({
  x,
  z,
  turn = 0,
  thirds,
  dye,
}: {
  x: number;
  z: number;
  turn?: number;
  thirds: readonly Third[];
  dye?: Dye;
}): Ship {
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  const at = (u: number, v: number): Corner => [
    round(x + u * cos + v * sin),
    round(z + v * cos - u * sin),
  ];
  const offset = (index: number): number => (index - (thirds.length - 1) / 2) * hulls.third;
  return {
    walkways: thirds.map(([model, version = 0], index): Row => {
      const [px, pz] = at(0, offset(index));
      return [model, px, 0, pz, turn, version, 1, 0, dye];
    }),
    walls: thirds.flatMap((third, index) =>
      wallsOf(third).map((line) => line.map(([u, v]) => at(u, v + offset(index)))),
    ),
    aboard: (rows) =>
      rows.map(([model, u, y, v, own = 0, ...rest]): Row => {
        const [px, pz] = at(u, v);
        return [model, px, y, pz, own + turn, ...rest];
      }),
  };
}

/** A door of old stone: two jambs and what lies on them, 2 m wide and 3.5 m high. `worn` gives it moss. */
export function kitDoor(
  x: number,
  y: number,
  z: number,
  { turn = 0, worn = 0, dye }: { turn?: number; worn?: 0 | 1; dye?: Dye } = {},
): Row[] {
  const angle = (turn * Math.PI) / 180;
  const jamb = (side: -1 | 1): Row => [
    'ruin-jamb',
    round(x + side * 1.5 * Math.cos(angle)),
    y,
    round(z - side * 1.5 * Math.sin(angle)),
    turn,
    worn,
    1,
    0,
    dye,
  ];
  return [jamb(-1), jamb(1), ['ruin-lintel', x, y + 3.5, z, turn, worn, 1, 0, dye]];
}
