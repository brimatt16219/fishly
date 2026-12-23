import type { Bobber, Decor, Title } from './types.ts';

/**
 * Keepsakes of the hunts: a bobber for the third great fish of a kind landed,
 * and something of its own for the seventh. All are certain, and all are looks.
 * The seventh of the Long Lantern is worn on the back (`looks.ts`).
 */
export const HUNT_BOBBERS: readonly Bobber[] = [
  {
    id: 'straggler',
    name: 'Straggler',
    description: 'It let go to look at the quay. The others have not noticed yet.',
    soldIn: null,
    price: 0,
    earn: { by: 'hunt', hunt: 'long-lantern', landings: 3 },
    effect: { kind: 'embers', colors: [0xfff0b0, 0xffb84a, 0xe0662c], rate: 0.9, burst: 7 },
  },
  {
    id: 'borrowed-pearl',
    name: 'Borrowed Pearl',
    description: 'A night light. Somebody will want it back, once they have finished yawning.',
    soldIn: null,
    price: 0,
    earn: { by: 'hunt', hunt: 'yawnshell', landings: 3 },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe4f4, 0xc8b8f0], rate: 0.8, burst: 8 },
  },
  {
    id: 'weed-bell',
    name: 'Weed Bell',
    description: 'Too deep to hear. Your feet will tell you when it rings.',
    soldIn: null,
    price: 0,
    earn: { by: 'hunt', hunt: 'hum-below', landings: 3 },
    effect: { kind: 'bubbles', colors: [0xe8fbff, 0x8fe0e8, 0x4a9ab8], rate: 0.8, burst: 8 },
  },
];

export const HUNT_DECOR: readonly Decor[] = [
  {
    id: 'open-yawn',
    name: 'Open Yawn',
    kind: 'ornament',
    price: 0,
    earn: { by: 'hunt', hunt: 'yawnshell', landings: 7 },
  },
  {
    id: 'tail-going-down',
    name: 'Tail Going Down',
    kind: 'ornament',
    price: 0,
    earn: { by: 'hunt', hunt: 'hum-below', landings: 7 },
  },
];

export const HUNT_TITLES: readonly Title[] = [
  // For so many different ones, and never for all of them: there will be more.
  { id: 'met-three', name: 'Was There', earn: { by: 'hunts', kinds: 3 } },
];
