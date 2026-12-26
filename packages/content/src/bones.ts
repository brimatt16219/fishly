import { onDaylight } from './places/oldDaylight/at.ts';
import { PIT_SPOTS, SLAB } from './places/oldDaylight/digs.ts';
import { LEVEL } from './places/oldDaylight/shape.ts';

/**
 * Bones (the rest of task 5.80), dug up on Old Daylight. In each of three pits lies one a
 * day for each player, somewhere under the dust: a hole says how near it is, and whoever
 * needs few holes finds a second beneath it. They are parts for ornaments and the
 * workbench (`boneGear.ts`), and on the slab by the camp one old beast is laid out again,
 * piece by piece. The room decides (`apps/server/src/room/Digs.ts`), and only it knows
 * where a bone lies.
 */
export interface BonePit {
  /** Saved with the player. Never change one. */
  id: string;
  /** The part that lies in it, by id. */
  bone: string;
  x: number;
  z: number;
}

export interface BeastPiece {
  id: string;
  /** What it is called in what players read. */
  name: string;
  bone: string;
  count: number;
}

export interface BoneRules {
  y: number;
  pits: readonly BonePit[];
  /** How far out from its middle a pit is dug, in metres. */
  wide: number;
  /** The bone is found by a hole this near to it; nearer than `hot` and `warm` the hole says so. */
  finds: number;
  hot: number;
  warm: number;
  /** No hole goes down this near to another. */
  apart: number;
  /** So many holes a day in one pit: the last of them always finds it. */
  holes: number;
  /** Found in so many holes or fewer, a second one lies beneath it. */
  clean: number;
  slab: { x: number; z: number; reach: number; turn: number };
  /** The beast on the slab, in the order in which it is laid. */
  beast: readonly BeastPiece[];
  /** Once, for the whole of it, with the ornament that is earned by it. */
  prize: { coins: number; xp: number; decor: string };
  words: {
    cold: string;
    warm: string;
    hot: string;
    second: string;
    first: string;
    empty: string;
    hole: string;
    few: string;
    whole: string;
    again: string;
  };
}

export const BONES: BoneRules = {
  y: LEVEL.ground,
  pits: [
    { id: 'camp-pit', bone: 'old-knuckle', ...onDaylight(...PIT_SPOTS.camp) },
    { id: 'wood-pit', bone: 'old-rib', ...onDaylight(...PIT_SPOTS.wood) },
    { id: 'spit-pit', bone: 'old-tooth', ...onDaylight(...PIT_SPOTS.spit) },
  ],
  wide: 3,
  finds: 0.8,
  hot: 1.6,
  warm: 2.8,
  apart: 0.5,
  holes: 7,
  clean: 3,
  slab: { ...onDaylight(SLAB.x, SLAB.z), reach: 2.8, turn: SLAB.turn },
  beast: [
    { id: 'ribs', name: 'the ribs', bone: 'old-rib', count: 3 },
    { id: 'hind', name: 'the hind legs', bone: 'old-knuckle', count: 2 },
    { id: 'fore', name: 'the front legs', bone: 'old-knuckle', count: 2 },
    { id: 'tail', name: 'the tail', bone: 'old-rib', count: 1 },
    { id: 'neck', name: 'the neck', bone: 'old-knuckle', count: 1 },
    { id: 'head', name: 'the head', bone: 'old-tooth', count: 3 },
  ],
  prize: { coins: 6_000, xp: 5_000, decor: 'doorstep' },
  words: {
    cold: 'Dust, all the way down.',
    warm: 'A stone or two. Something is not far from here.',
    hot: 'The spade rings. It is a step away at most.',
    second: 'There was another one under it.',
    first: 'The workbench has a use for it, and so has the stone slab by the tents.',
    empty: 'This pit has given its bone for today.',
    hole: 'There is a hole here already. Try a step to one side.',
    few: 'You have not the bones for the next piece yet.',
    whole:
      'All of it lies as it should. It gets up, stretches, wags what it has, and lies down again. It was the size of a doorstep. The survey has written it down as Doorstep.',
    again: 'Doorstep is asleep. It has waited a long time to be.',
  },
};
