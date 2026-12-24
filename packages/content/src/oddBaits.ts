import type { Bait } from './types.ts';

/**
 * Baits that do one thing no other does: one for what is learned, one for weight and one
 * for plain fish, and three that are daft. A daft bait does nothing to a catch; it only
 * makes a scene of it, for the catcher and for whoever is near (`apps/client/src/calls`).
 */
export const ODD_BAITS: readonly Bait[] = [
  {
    id: 'cold-porridge',
    name: 'Cold Porridge',
    description: 'Nobody fine has ever come for it. Everybody else has seconds.',
    soldIn: 'lanternquay',
    price: 2,
    level: 2,
    plain: 100,
  },
  {
    id: 'bookworm',
    name: 'Bookworm',
    description: 'It has read a great deal, slowly, and some of it comes off on you.',
    soldIn: 'lanternquay',
    price: 12,
    level: 9,
    stats: { lure: -12 },
    gives: { xp: 1.25 },
  },
  {
    id: 'suet-pudding',
    name: 'Suet Pudding',
    description: 'Small fish look at it and go home. Large ones were small once, and had two.',
    soldIn: 'lanternquay',
    price: 15,
    level: 13,
    stats: { lure: -10 },
    gives: { heavier: 1.5, giants: 1.5 },
  },
  // ---- Daft ones
  {
    id: 'raw-onion',
    name: 'Raw Onion',
    description: 'Whatever eats it comes up in tears. So does everybody near.',
    soldIn: 'lanternquay',
    price: 3,
    level: 5,
    daft: 'tears',
  },
  {
    id: 'fizzing-lozenge',
    name: 'Fizzing Lozenge',
    description: 'For a cough, on dry land. A fish that has had one cannot keep it to itself.',
    soldIn: 'lanternquay',
    price: 4,
    level: 7,
    daft: 'hiccups',
  },
  {
    id: 'squeaky-duck',
    name: 'Squeaky Duck',
    description: 'It squeaks when it lands and when it is bitten. It is not sorry.',
    soldIn: 'lanternquay',
    price: 5,
    level: 10,
    daft: 'squeaks',
  },
];
