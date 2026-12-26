import { COUNTER } from './insides/cloakroom.ts';
import { inRoom } from './insides/index.ts';
import type { AreaId } from './types.ts';

/**
 * What the Cloakroom does (task 5.73.8). Every whisper that a rod gave up for another
 * hangs on a peg there. Whoever rings the bell has their own let into the pool for a few
 * minutes, and it is another water for them alone; a fish of that water brings one of the
 * whispers up with it. It is thanked and hangs itself back: none is ever had again. The
 * room keeps count (`apps/server/src/room/Cloakroom.ts`).
 */
export interface CloakroomRules {
  room: string;
  bell: { x: number; z: number; reach: number };
  /** Who stands behind it, by their id. */
  keeper: string;
  /** Seconds for which they swim. */
  swims: number;
  area: AreaId;
  /** The pool as it is, and as it is for whoever's whispers swim in it. */
  habitat: string;
  swimming: string;
  /** What each whisper brings the first time that it is met again. */
  met: { coins: number; xp: number };
  /** An ornament for an aquarium, for whoever has met so many of theirs again. */
  keepsake: { at: number; decor: string };
  words: { none: string; out: string; swim: string; back: string; again: string };
}

export const CLOAKROOM: CloakroomRules = {
  room: 'cloakroom',
  bell: { ...inRoom('cloakroom', COUNTER.x, COUNTER.z), reach: 2 },
  keeper: 'leonie',
  swims: 240,
  area: 'near-isles',
  habitat: 'cloak-pool',
  swimming: 'old-whispers',
  met: { coins: 250, xp: 250 },
  keepsake: { at: 8, decor: 'wardrobe-ajar' },
  words: {
    none: 'Every peg is empty. What a rod gives up at the altar for something else will hang here.',
    out: 'They are in the water already.',
    swim: 'The lights come off their pegs, all together, and go into the pool without a splash.',
    back: 'One by one they climb out, shake themselves, and find their own pegs.',
    again: 'It has gone back to its peg, quite pleased.',
  },
};
