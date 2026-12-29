import { onHollowkeel } from './places/hollowkeel/at.ts';
import { HOLD_LOCKER } from './places/hollowkeel/ship.ts';

/**
 * Doors that ask for something and then stand open for a while, for everybody near (task
 * 5.136). Who has what it asks for lays it in, one thing at a time, and strangers may do it
 * together. The room keeps them (`apps/server/src/room/Offerings.ts`).
 */
export interface Offering {
  id: string;
  /** Where one stands to lay something in, and how near. */
  x: number;
  y: number;
  z: number;
  reach: number;
  /** Where the door itself is, and how it is turned, in degrees. */
  door: { x: number; z: number; turn: number };
  /** It takes a plain fish of each of these kinds, and each of them once. */
  fish: readonly string[];
  /** Seconds that it stands open. */
  stays: number;
  words: { near: string; key: string; none: string; laid: string; open: string; shut: string };
}

export const OFFERINGS: readonly Offering[] = [
  // The locker of the hold. A hand of old wood lies on its door, palm up, and shuts finger by finger.
  {
    id: 'hold-locker',
    ...onHollowkeel(HOLD_LOCKER.x, HOLD_LOCKER.z + 1.5),
    y: HOLD_LOCKER.y,
    reach: 1.9,
    door: { ...onHollowkeel(HOLD_LOCKER.x, HOLD_LOCKER.z), turn: 0 },
    fish: ['bilgewink', 'dead-reckoner', 'boarding-pike', 'grogbelly', 'skelecanth'],
    stays: 60,
    words: {
      near: 'A wooden hand lies open on the locker. Each finger wants another fish of the wreck.',
      key: 'Lay a fish in the hand',
      none: 'You carry no fish that an open finger wants.',
      laid: 'A finger closes over it.',
      open: 'The hand is full. It turns, and the locker stands open for a minute.',
      shut: 'The locker shuts. The hand is empty again, and hungry.',
    },
  },
];
