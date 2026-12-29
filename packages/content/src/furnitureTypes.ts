import type { Earn } from './types.ts';

/** Furniture that players own and stand where they like in their aquarium halls. */

/** What somebody sits on: where the hips go from the middle of the piece. They face the way it does. */
export interface PieceSeat {
  x: number;
  y: number;
  z: number;
}

/** A kind of furniture. Its Blender model is named `piece-<id>`, and what is painted `tint` there takes the paint. */
export interface FurnitureKind {
  /** Saved with players' pieces. Never change or remove one. */
  id: string;
  name: string;
  description: string;
  /** In coins. */
  price: number;
  /** Its size on the floor across and from front to back, in metres, with the middle at its origin. */
  size: readonly [across: number, deep: number];
  /** It lies on the floor and is walked over, so that other pieces may stand on it. */
  flat?: true;
  /**
   * It hangs on a wall: it stands on the net with its back to one, half its depth from it, and
   * takes no floor. The board's face is at `WALL_FACE` in front of the middle.
   */
  wall?: true;
  /** Whoever's hall it stands in may change at it into what is theirs. It sells nothing. */
  dresses?: true;
  /** A fish out of its owner's book may be mounted on it, as long and as high as this, with its middle so high up. */
  mounts?: { long: number; high: number; y: number };
  /** It is not sold: whoever has done this may take one, for nothing. */
  earn?: Earn;
  seats?: readonly PieceSeat[];
  /** The paint it comes in: its place in the list of paints. */
  paint: number;
  /** It shows the hour of the game: where the middle of its face is, and how long the longer hand. */
  clock?: { y: number; z: number; long: number };
}

export interface FurnitureRules {
  kinds: readonly FurnitureKind[];
  /** Painting is free. Saved by its place in the list: only ever add to the end. */
  paints: readonly { name: string; color: number }[];
  /** Pieces stand on a net of spots this far apart, in metres, and turn by eighths. */
  step: number;
  /** The most pieces a player owns, and the most that stand in one room. */
  most: number;
  perRoom: number;
  /** How far round a doorway, the mat and the keeper the floor stays clear, in metres. */
  clear: { door: number; mat: number; keeper: number };
}
