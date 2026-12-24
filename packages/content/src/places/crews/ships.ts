import type { Boat, Bobber } from '../../types.ts';

/**
 * A ship from each crew of Lashings, for their last rank and for nothing. None is the
 * fastest of her size: they are for being seen in. Their models are in
 * `tools/models/place_lashings_crews.py`.
 */
export const CREW_BOATS: readonly Boat[] = [
  {
    id: 'bailers-tub',
    name: 'The Patch',
    description: 'What she takes in at the front she pumps out behind. That is what drives her.',
    fleet: 'odd',
    soldIn: null,
    price: 0,
    level: 1,
    earn: { by: 'crew', crew: 'bailers', rank: 5 },
    places: 4,
    speed: 5.6,
    turn: 72,
    gather: 2,
    length: 5.9,
    beam: 2.3,
    helm: { x: 0, z: -1.7 },
    deck: [[-0.82, -2.3, 0.82, 1.7, 0.5]],
    posts: [[0, 0.2, 0.42]],
  },
  {
    // The crane at her bow is for hauling (task 5.67.2): any boat may haul in the Dregs, and she anywhere.
    id: 'searchers-cutter',
    name: 'Eleven Paces',
    description:
      'She was never lost. Somebody was only standing on her. There is a crane in the bow.',
    fleet: 'odd',
    soldIn: null,
    price: 0,
    level: 1,
    earn: { by: 'crew', crew: 'searchers', rank: 5 },
    places: 5,
    speed: 7.6,
    turn: 62,
    gather: 2.6,
    length: 8.9,
    beam: 2.9,
    helm: { x: 0, z: -2.9 },
    deck: [
      [-0.8, -3.4, 0.8, -2.4, 0.66],
      [-1.02, -2.4, 1.02, 1.3, 0.66],
      [-0.7, 1.3, 0.7, 2.1, 0.66],
    ],
    posts: [
      [0, -2.3, 0.32],
      [0, 0.5, 0.36],
      [0, 2.4, 0.5],
    ],
    sails: true,
  },
  {
    id: 'overdue-ship',
    name: 'Late Arrival',
    description:
      'She shines by herself, touches the water only out of habit, and has never once been early.',
    fleet: 'odd',
    soldIn: null,
    price: 0,
    level: 1,
    earn: { by: 'crew', crew: 'overdue', rank: 5 },
    places: 6,
    speed: 9,
    turn: 50,
    gather: 3.4,
    length: 12.4,
    beam: 3.4,
    helm: { x: 0, z: -4.1 },
    deck: [
      [-0.95, -5.3, 0.95, -4.4, 1],
      [-1.2, -4.4, 1.2, 2.4, 1],
      [-0.9, 2.4, 0.9, 3.4, 1],
      [-0.55, 3.4, 0.55, 4.2, 1],
    ],
    posts: [
      [0, -3.5, 0.34],
      [0, -1.6, 0.38],
      [0, 2.1, 0.38],
    ],
    sails: true,
    ghost: true,
  },
];

/** For whoever has had ten things of Jethro Knockdown at a price that ruined him. */
export const CREW_BOBBERS: readonly Bobber[] = [
  {
    id: 'gold-tooth',
    name: 'Gold Tooth',
    description: "Jethro's own. You had the shirt already.",
    soldIn: null,
    price: 0,
    earn: { by: 'bargains', count: 10 },
    effect: { kind: 'glint', colors: [0xfff2b0, 0xf0c850, 0xb98a2e], rate: 0.4, burst: 4 },
  },
];
