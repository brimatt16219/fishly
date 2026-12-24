import type { RoomLook } from './insideTypes.ts';
import type { Row } from './maps/rows.ts';
import type { AreaId } from './types.ts';

/** One word that may be whispered to him, and what he makes of it. */
export interface DreamWord {
  /** Saved with whoever has fished in it. Never change one. */
  id: string;
  /** What is whispered: the words of its button. */
  label: string;
  /** What he mumbles as he takes it up. */
  says: string;
  /** The water of the dream. */
  habitat: string;
  /** The quest that teaches it. */
  quest?: string;
  /** How the room behind his eyelid looks and what stands there, in this dream alone. */
  look: Partial<RoomLook>;
  glow: { rim: number; deep: number; light: number };
  things: readonly Row[];
  /** The colour that comes through his lid from outside, and what hangs over the eye for whoever has fished in it. */
  lid: number;
  keepsake: { model: string; variant: number };
}

/**
 * Whispering to the giant of Emberjaw, the second thing to do there again and
 * again (`dreams.ts`). He dreams of what he hears: a word in his ear, and for
 * some minutes the room behind his eyelid is a dream of it, with a water that
 * has fish of its own. A dream is its player's own. Two who whispered other
 * words stand in the same room and each see theirs.
 */
export interface DreamRules {
  /** The place in the sea it is on. */
  place: string;
  /** Where one whispers: in his ear. */
  horn: { x: number; z: number; reach: number };
  /** The room the dream is in. */
  room: string;
  /** Seconds a dream lasts, and how long before its end it is at its deepest, when fish bite sooner. */
  lasts: number;
  deepest: { last: number; wait: number };
  area: AreaId;
  words: readonly DreamWord[];
}
