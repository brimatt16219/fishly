import { at } from './maps/quayPlaces.ts';
import type { Boat, Corner } from './types.ts';

/**
 * The story opening (task 5.132): Old Bascombe rows a new character in at dawn. They
 * catch their first fish from his boat, and he sets them down on the pier, where the
 * steps of `guide.ts` go on. Each has a boat of their own that nobody else sees.
 *
 * The room knows of one spot alone, `rests`, where the boat lies while they fish.
 * The way there and on to the pier is only shown.
 */

/** Old Bascombe's own. Nobody buys it, sails it or calls it. The bow is at +z, and he sits looking aft. */
const BOAT: Boat = {
  id: 'bascombe',
  name: "Old Bascombe's boat",
  description: 'Older than the pier, and in better repair.',
  fleet: 'working',
  soldIn: 'lanternquay',
  price: 0,
  level: 1,
  places: 1,
  speed: 3.4,
  turn: 60,
  gather: 1,
  length: 5,
  beam: 1.72,
  helm: { x: 0, z: -1.5 },
  deck: [[-0.42, -2, 0.42, -0.8, 0.24]],
  posts: [],
};

const corner = ({ x, z }: { x: number; z: number }): Corner => [x, z];

export const OPENING = {
  /** What the player is aboard, in place of a boat's owner. Never the id of a player. */
  id: 'dawn-boat',
  boat: BOAT,
  /** From the open sea, close under the lighthouse on its cliff, to where he stops. */
  comes: [
    corner(at.lighthouse(28, 2)),
    corner(at.lighthouse(13, 14)),
    corner(at.lighthouse(9, 30)),
    corner(at.lighthouse(0, 46)),
    corner(at.pier(27, 24)),
  ],
  /** What the picture leans towards on that way, from the first to the second. */
  sees: [corner(at.lighthouse(0, 4)), corner(at.boatDock(-6, -6))] as const,
  /** Whoever comes back to it is this far along that way already. */
  again: 0.72,
  /** Where it lies while they fish, and the way its bow points, in degrees. */
  rests: { ...at.pier(27, 24), facing: -105 },
  /** The way they look as he stops, in degrees: over the water to the quay. */
  casts: 180,
  /** On to the pier's side. */
  lands: [corner(at.pier(16, 19)), corner(at.pier(7, 12)), corner(at.pier(2.4, 9))],
  /** Where they are set down on the pier, and the way they face, in degrees. */
  ashore: { ...at.pier(0.4, 10.6), facing: 180 },
  /** Where he sits, where the oars turn, and how high over him his head is. */
  rower: { y: 0.66, z: 0.62, neck: 0.6 },
  oars: { x: 0.86, y: 0.52, z: 0.2 },
  /** The hour over the boat, whatever it is ashore: from the first to the second on the way. */
  hours: [6.2, 7.1] as const,
  /** What he says on the way: at this share of it. */
  says: [
    { at: 0.03, line: 'You will be the new one. They always come at dawn. It saves on candles.' },
    { at: 0.24, line: 'That is the lighthouse. It has never once come to meet anybody.' },
    { at: 0.62, line: 'And that is Lanternquay. It smells of fish until you do.' },
  ],
  /** And while they fish, one for each thing there is to learn. */
  teaches: {
    cast: 'I have never rowed past a fish, and I am too old to begin. Your turn.',
    wait: 'Now nothing happens. That is most of it. Wait till it goes right under.',
    fight: 'Hold and let go. Keep the bar over the fish until it tires.',
    lost: 'Gone. There is another just like it, and no wiser.',
    landed: 'That will do. My first was smaller, and I was prouder.',
    lands: 'Mind the gap. Everybody minds it afterwards.',
  },
  /** The goal's line while they fish. With a finger there is a button that says it. */
  goals: {
    comes: 'Old Bascombe is rowing you in',
    cast: { keys: 'Hold the mouse or Space, then let go', touch: 'Hold the button, then let go' },
    wait: 'Wait for the bobber to go right under',
    strike: 'Now! Press!',
    fight: 'Hold and let go: keep the bar over the fish',
    landed: 'Your first fish! Press to put it away',
  },
  /** Asked of somebody whose account has another character that has been through it. */
  knows: {
    lines: [
      'You have the look of somebody who has been here before.',
      'I can put you straight ashore, if you know the way.',
    ],
    skip: 'I know the way',
    stay: 'Row me in',
  },
} as const;
