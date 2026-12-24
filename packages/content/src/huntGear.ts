import type { Bobber, Decor, Title } from './types.ts';

/**
 * Keepsakes of the hunts: a bobber for the third great fish of a kind landed,
 * and something of its own for the seventh. All are certain, and all are looks.
 * The seventh of the Long Lantern and of Slowburn is worn on the back (`looks.ts`).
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
  {
    id: 'all-hands',
    name: 'All Hands',
    description: 'A whole crew of one. He has not moved since he was painted.',
    soldIn: null,
    price: 0,
    earn: { by: 'hunt', hunt: 'nobodys-ship', landings: 3 },
    effect: { kind: 'glint', colors: [0xfff8e2, 0xffd27a, 0xb98a4a], rate: 0.7, burst: 7 },
  },
  {
    id: 'paid-in-full',
    name: 'Paid in Full',
    description: 'An empty tin, with a receipt in it. Keep both.',
    soldIn: null,
    price: 0,
    earn: { by: 'hunt', hunt: 'bailiff', landings: 3 },
    effect: { kind: 'glint', colors: [0xfff8e2, 0xc8a040, 0x8a6a30], rate: 0.7, burst: 7 },
  },
  {
    id: 'night-knocker',
    name: 'Night Knocker',
    description: 'Knock, and somebody down there puts their slippers on.',
    soldIn: null,
    price: 0,
    earn: { by: 'hunt', hunt: 'house-that-left', landings: 3 },
    effect: { kind: 'embers', colors: [0xffe9c4, 0xffd27a, 0xb8803a], rate: 0.7, burst: 7 },
  },
  {
    id: 'slow-coal',
    name: 'Slow Coal',
    description: 'Still warm. It has been still warm for a hundred years.',
    soldIn: null,
    price: 0,
    earn: { by: 'hunt', hunt: 'slowburn', landings: 3 },
    effect: { kind: 'embers', colors: [0xffe9c0, 0xffb347, 0xe0603c], rate: 1.1, burst: 9 },
  },
  {
    id: 'one-for-the-road',
    name: 'One for the Road',
    description: 'Corked, and never quite full when you look again.',
    soldIn: null,
    price: 0,
    earn: { by: 'hunt', hunt: 'long-drink', landings: 3 },
    effect: { kind: 'bubbles', colors: [0xf0ffd8, 0x9fd03c, 0x3fa848], rate: 0.9, burst: 9 },
  },
  {
    id: 'still-up',
    name: 'Still Up',
    description: 'It looks in on every fish, and wishes it a good night.',
    soldIn: null,
    price: 0,
    earn: { by: 'hunt', hunt: 'walking-light', landings: 3 },
    effect: { kind: 'embers', colors: [0xffffff, 0xffe9c4, 0x8fc4de], rate: 1, burst: 9 },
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
  {
    id: 'very-large-bottle',
    name: 'A Very Large Bottle',
    kind: 'ornament',
    price: 0,
    earn: { by: 'hunt', hunt: 'nobodys-ship', landings: 7 },
  },
  {
    id: 'second-notice',
    name: 'Second Notice',
    kind: 'ornament',
    price: 0,
    earn: { by: 'hunt', hunt: 'bailiff', landings: 7 },
  },
  {
    id: 'house-with-knees',
    name: 'House With Knees',
    kind: 'ornament',
    price: 0,
    earn: { by: 'hunt', hunt: 'house-that-left', landings: 7 },
  },
  {
    id: 'down-in-one',
    name: 'Down in One',
    kind: 'ornament',
    price: 0,
    earn: { by: 'hunt', hunt: 'long-drink', landings: 7 },
  },
  {
    id: 'candle-in-ice',
    name: "Somebody's Candle",
    kind: 'ornament',
    price: 0,
    earn: { by: 'hunt', hunt: 'walking-light', landings: 7 },
  },
];

export const HUNT_TITLES: readonly Title[] = [
  // For so many different ones, and never for all of them: there will be more.
  { id: 'met-three', name: 'Was There', earn: { by: 'hunts', kinds: 3 } },
  { id: 'met-six', name: 'Always Around', earn: { by: 'hunts', kinds: 6 } },
];
