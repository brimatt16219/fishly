import { LAWN } from './maps/rows.ts';
import { ORCHARD_AT, ORCHARD_TREES } from './places/windfallOrchard.ts';

/** What falls in Windfall Orchard, in the order of the versions of the `windfall-fruit` model. */
export const FRUIT_IDS = ['apple', 'pear', 'plum', 'golden'] as const;
export type FruitId = (typeof FRUIT_IDS)[number];

/** A tree that anybody can shake, in the sea. */
export interface OrchardTree {
  id: string;
  /** What it bears. A grafted one bears something of everything, and what falls is a surprise. */
  bears: FruitId | 'grafted';
  x: number;
  y: number;
  z: number;
  /** The middle of where its fruit comes down in the stream. */
  drop: { x: number; z: number };
}

/**
 * Windfall Orchard's one rule: shake a tree and its fruit falls in the stream,
 * and for a minute the fish that come up for that fruit bite there, for
 * anybody. The room keeps the trees, the same for everyone.
 */
export interface OrchardRules {
  place: string;
  fruits: readonly { id: FruitId; name: string /** Said as it falls. */; words: string }[];
  trees: readonly OrchardTree[];
  /** How near a tree's trunk a player shakes it from, in metres. */
  reach: number;
  /** Seconds its fruit lies in the water, and seconds from the shake until it bears again. */
  lasts: number;
  bears: number;
  /** How far from the middle of its fruit a bobber still lies among it. */
  radius: number;
  /** Among golden fruit rare fish are this many times likelier, inside the limit on such luck. */
  goldenLuck: number;
  /** What the wait is multiplied by among fallen fruit of any kind. */
  wait: number;
}

export const ORCHARD: OrchardRules = {
  place: 'windfall-orchard',
  fruits: [
    {
      id: 'apple',
      name: 'Red apples',
      words: 'Red apples. Something round is coming up for them.',
    },
    { id: 'pear', name: 'Yellow pears', words: 'Yellow pears. The stream begins to hum.' },
    {
      id: 'plum',
      name: 'Plums',
      words: 'Plums, straight to the bottom. That is where they are wanted.',
    },
    {
      id: 'golden',
      name: 'Golden fruit',
      words: 'The golden ones! Everything in the stream comes up to look.',
    },
  ],
  trees: ORCHARD_TREES.map(({ id, bears, x, z, drop: [dx, dz] }) => ({
    id,
    bears,
    x: ORCHARD_AT.x + x,
    y: LAWN,
    z: ORCHARD_AT.z + z,
    drop: { x: ORCHARD_AT.x + dx, z: ORCHARD_AT.z + dz },
  })),
  reach: 2.3,
  lasts: 60,
  bears: 150,
  radius: 2.4,
  goldenLuck: 2,
  wait: 0.75,
};
