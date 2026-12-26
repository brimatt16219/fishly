import type { AreaId, RarityId } from './types.ts';

/** One thing that may be said of a lost fish in the chair. Each that is said makes it a tenth larger. */
export interface Phrase {
  /** Saved with the tale. Never change one. */
  id: string;
  words: string;
}

/**
 * The Unlanded (`unlanded.ts`): an order of all who ever lost a great fish, and the pool
 * in which such a fish waits for whoever lost it.
 */
export interface UnlandedRules {
  /** The page of its own six fish, the water they are in, and the quest that the card begins. */
  area: AreaId;
  pool: string;
  quest: string;
  /** A fish of this rarity or a rarer one counts as lost. */
  least: RarityId;
  /** How many are kept for a player that have not been landed yet, and how many that have. */
  keeps: number;
  landed: number;
  /** What each phrase makes the outline larger by, and the most of them. */
  grows: number;
  most: number;
  phrases: readonly Phrase[];
  /** The chair, and the frames on the long wall for a player's own outlines. */
  chair: { x: number; z: number; reach: number };
  frames: readonly { x: number; y: number; z: number }[];
  /** Those who sit round the chair, and hold up their hands at a tale. */
  listeners: readonly { x: number; y: number; z: number; turn: number }[];
}
