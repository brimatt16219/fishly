import { onCrookgable } from './places/crookgable/at.ts';
import { SKYLIGHT } from './places/crookgable/slates.ts';
import { COAT_DOOR, LEVEL as GRACE, onGracefall } from './places/gracefall/at.ts';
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
  /** A rod that opens it by itself, whoever has it in hand. No door asks for one yet: Day Job is to be the first. */
  key?: string;
  words: { near: string; key: string; none: string; laid: string; open: string; shut: string };
}

export const OFFERINGS: readonly Offering[] = [
  // A door with five hooks, each with a number. It lets in whoever has been at the ball.
  {
    id: 'coat-door',
    ...onGracefall(COAT_DOOR.x, COAT_DOOR.z + 1.6),
    y: GRACE.garden,
    reach: 1.9,
    door: { ...onGracefall(COAT_DOOR.x, COAT_DOOR.z), turn: 0 },
    fish: ['curtsey-minnow', 'dance-card', 'chandelier-koi', 'footman-pike', 'the-last-guest'],
    stays: 60,
    words: {
      near: 'The Cloakroom. Five hooks with numbers, and a card: "One of each guest, please."',
      key: 'Hang up a fish',
      none: 'You carry no guest of this palace that is still missing.',
      laid: 'It hangs quite still, as one does at a cloakroom. A number turns over.',
      open: 'All five are here. The bolt goes back, and the coats can be fetched for a minute.',
      shut: 'The door shuts on the coats. They have waited before.',
    },
  },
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
  // The skylight on the roofs of Crookgable, with five keyholes. Only what comes out at night fits one.
  {
    id: 'skylight',
    ...onCrookgable(SKYLIGHT.x, SKYLIGHT.z + 1.7),
    y: SKYLIGHT.y,
    reach: 1.9,
    door: { ...onCrookgable(SKYLIGHT.x, SKYLIGHT.z), turn: 0 },
    fish: ['false-bottom', 'moonscale-gar', 'knockernose', 'undertread', 'nobody-in-particular'],
    stays: 60,
    words: {
      near: 'A window with five keyholes, and a card: "Closed by day." Each wants another fish of the night.',
      key: 'Try a fish in the lock',
      none: 'You carry no fish of the night that is still wanted.',
      laid: 'It turns. A lock like that has never heard a key.',
      open: 'All five have turned. The window stands open for a minute.',
      shut: 'The window falls shut. Nobody was here.',
    },
  },
];
