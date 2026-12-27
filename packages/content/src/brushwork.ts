import { LAWN } from './maps/rows.ts';
import { BRUSHWORK_AT, BRUSHWORK_SHAPE } from './places/brushworkCove.ts';
import type { AreaId } from './types.ts';

/** One place on the table: which part goes there, and what each animal's is called in a name. */
export interface BrushSlot {
  id: 'head' | 'body' | 'legs' | 'tail';
  x: number;
  z: number;
}

/**
 * The bones of Brushwork Cove. In the string squares anybody brushes the chalk away, stroke by
 * stroke, until a bone is free. On the long table lies one animal of four parts, and whoever
 * stands at a part puts the next bone there that has been found. At night what lies there swims
 * in the cove, right or wrong. Right is only where all four parts are of one animal; the wrong
 * ones bring other fish, and no worse ones (`packages/shared/src/brushwork.ts`).
 */
export interface BrushRules {
  place: string;
  area: AreaId;
  x: number;
  y: number;
  z: number;
  /** Whoever is within this of its middle is told how it lies. */
  radius: number;
  squares: readonly { x: number; z: number }[];
  slots: readonly BrushSlot[];
  /** How near one stands to brush, and to lay. */
  reach: number;
  at: number;
  /** Strokes until a bone is free, seconds between two of a player, and until chalk covers it again. */
  strokes: number;
  pause: number;
  rests: number;
  /** How many animals there were, and the bones of the table as each day begins: one for each slot. */
  kinds: number;
  first: readonly number[];
  /**
   * Hours in which it swims, and the seconds it is under while it is laid anew: so many after
   * the last bone, and never more than `most`. `stays`: for so long after it came up nobody lays
   * it anew while somebody else fishes there.
   */
  swims: { from: number; to: number; dives: number; most: number; stays: number };
  way: { x: number; z: number; wide: number; long: number; seconds: number };
  quiet: string;
  right: string;
  wrong: string;
  /** A name is made of a word for the legs, a beginning for the head and an end for the body. */
  names: { legs: readonly string[]; heads: readonly string[]; bodies: readonly string[] };
  words: {
    near: string;
    bone: string;
    none: string;
    rests: string;
    lone: string;
    fished: string;
    up: string;
    right: string;
    wrong: string;
    down: string;
  };
}

const at = ({ x, z }: { x: number; z: number }) => ({
  x: BRUSHWORK_AT.x + x,
  z: BRUSHWORK_AT.z + z,
});
const { table, slots, squares, swims } = BRUSHWORK_SHAPE;
const PARTS = ['head', 'body', 'legs', 'tail'] as const;

export const BRUSHWORK: BrushRules = {
  place: 'brushwork-cove',
  area: 'far-isles',
  ...BRUSHWORK_AT,
  y: LAWN,
  radius: 32,
  squares: squares.map(at),
  slots: PARTS.map((id, i) => ({ id, ...at({ x: table.x + (slots[i] ?? 0), z: table.z }) })),
  reach: 1.9,
  at: 2.2,
  strokes: 3,
  pause: 0.7,
  rests: 40,
  kinds: 4,
  // As the scholar has it himself, and he is not sure.
  first: [0, 1, 2, 3],
  swims: { from: 19.5, to: 29, dives: 4, most: 20, stays: 60 },
  way: { ...at(swims), wide: swims.wide, long: swims.long, seconds: 26 },
  quiet: 'chalk-cove',
  right: 'right-beast',
  wrong: 'wrong-beast',
  names: {
    legs: ['Rowing', 'Stumping', 'Tiptoe', 'Backward'],
    heads: ['Loft', 'Snap', 'Dome', 'Frill'],
    bodies: ['neck', 'log', 'back', 'wag'],
  },
  words: {
    near: 'Brush bones out of the squares, lay them on the table as you think they went, and wait for night.',
    bone: 'A bone! It is with the others now. Try it on the table.',
    none: 'A bone, but there is one like it already. He puts it with its friends.',
    rests: 'This square has just been emptied. The chalk is still settling.',
    lone: 'There is no other bone for this place yet. Brush for one.',
    fished: 'Somebody is fishing for what swims with it. Give them a moment.',
    up: 'Something swims in the cove that has not swum for a very long time:',
    right: 'And it is right! Every bone of it is its own.',
    wrong: 'It never was, until tonight. It seems very happy about it.',
    down: 'It is getting light. On the table lie bones again, quite still.',
  },
};
