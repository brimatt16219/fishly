import { LAWN } from './maps/rows.ts';
import { COPPER_POOL_Y, COPPERWOOD_AT, COPPERWOOD_SHAPE } from './places/copperwood.ts';
import type { AreaId, Corner } from './types.ts';

/** One of the six great trees, with the pool before it, in the sea's metres. */
export interface CopperTree {
  x: number;
  y: number;
  z: number;
  pool: { x: number; y: number; z: number; outline: readonly Corner[] };
}

/**
 * The lightning of Copperwood. It strikes each great tree once in every round, in an order
 * that stays the same from midnight to midnight and that only the room knows
 * (`packages/shared/src/copper.ts`). Whoever puts an ear to a tree hears how soon it is due.
 */
export interface CopperRules {
  place: string;
  x: number;
  z: number;
  /** Whoever is within this of its middle is told of it, and may guess. */
  radius: number;
  area: AreaId;
  /** Its pools as they are, the one under the struck tree, and that one for whoever guessed it. */
  quiet: string;
  woken: string;
  called: string;
  /** Hours: from one strike to the next, for which a pool stays awake, and before a strike in which its tree is seen to hum. */
  clock: { every: number; wakes: number; hums: number };
  trees: readonly CopperTree[];
  /** How near a trunk one listens at it, and how near a tree one stands by it as it is struck. */
  reach: number;
  stands: number;
  /** A tree is heard as due soon if it is among the next so many, and as far off if it is not among the next so many. */
  soon: number;
  later: number;
  words: {
    /** What an ear at a tree hears: soon, in a while, not for a long time. */
    heard: readonly [soon: string, later: string, last: string];
    guessed: string;
    hums: string;
    right: string;
    wrong: string;
    woken: string;
    shut: string;
    near: string;
    midnight: string;
  };
}

const at = (x: number, z: number) => ({ x: COPPERWOOD_AT.x + x, z: COPPERWOOD_AT.z + z });

export const COPPERWOOD: CopperRules = {
  place: 'copperwood',
  ...COPPERWOOD_AT,
  radius: 44,
  area: 'far-isles',
  quiet: 'copper-pool',
  woken: 'woken-pool',
  called: 'called-pool',
  // Eighteen strikes a day, 80 seconds apart: three rounds.
  clock: { every: 4 / 3, wakes: 1, hums: 0.16 },
  trees: COPPERWOOD_SHAPE.trees.map(({ x, z, pool }) => {
    const corners = pool as unknown as readonly Corner[];
    return {
      ...at(x, z),
      y: LAWN,
      pool: {
        ...at(x, z + 4.7),
        y: COPPER_POOL_Y,
        outline: corners.map(([px, pz]): Corner => [COPPERWOOD_AT.x + px, COPPERWOOD_AT.z + pz]),
      },
    };
  }),
  reach: 2.6,
  stands: 6,
  soon: 2,
  later: 4,
  words: {
    heard: [
      'High and thin, and three of its fruits light up. It is one of the next two.',
      'An even hum, and two fruits light up. Not the next two, but soon after them.',
      'Low and sleepy, with one fruit lit. At least four others come before it.',
    ],
    guessed: 'You have said this one. Say another if you change your mind.',
    hums: 'The whole tree hums. Here it comes.',
    right:
      'You said so! Its pool is awake for you until the next strike, and deeper than for others.',
    wrong: 'It went to another tree. A wrong guess costs nothing here.',
    woken: 'Struck! The pool under that tree is awake for a minute.',
    shut: 'It is on its way already. Say the next one after this.',
    near: 'Lightning strikes each great tree once a round, in the same order until midnight. Put an ear to one.',
    midnight: 'Midnight. The lightning has thought of another round.',
  },
};
