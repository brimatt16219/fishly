import { HALF_PINT_FLIGHTS } from './halfPintFolk.ts';
import { HALF_PINT_LOWER_FLIGHTS } from './halfPintLowerFolk.ts';
import { HALF_PINT_UPPER_FLIGHTS } from './halfPintUpperFolk.ts';
import { LATE_FLIGHTS } from './lateFolk.ts';
import { turned } from './maps/emberjawCaldera.ts';
import { ROOM_BELOW } from './sea.ts';
import type { Flight, FlightStop } from './types.ts';

/** A spot of Emberjaw as his map is written, his chin towards +z. */
const onFace = (x: number, y: number, z: number): FlightStop => {
  const [atX, atZ] = turned(x, z);
  return [Math.round(atX * 10) / 10, y, Math.round(atZ * 10) / 10];
};

/**
 * What the camera shows a player who sets foot on a place for the first time:
 * it leaves them, glides through the stops, rests at the last, which is what
 * the place is remembered by, and comes back. Stops are round the place's own
 * middle: x, height, z. A place that moves carries them along with it.
 *
 * `seconds` is the whole of it, there and back: five to six for a big island,
 * three to four and a half for a small one.
 */
export const FLIGHTS: readonly Flight[] = [
  // Home is on every chart from the start. A new player is shown it as they come in.
  {
    place: 'lanternquay',
    line: 'The harbour town',
    seconds: 6,
    stops: [
      [10.5, 1, -11],
      [24, 2, -6],
      [37, 6, -1],
    ],
  },
  {
    place: 'coral-steps',
    line: 'A stair for a giant, and a village in it',
    seconds: 6,
    stops: [
      [-11, 2.5, 11],
      [6, 5, 0],
      [2, 10, -22],
    ],
  },
  {
    place: 'mistmere-fen',
    line: 'The village that says good night',
    seconds: 5.5,
    sound: 'spiritToll',
    stops: [
      [27, 1, 26],
      [14.1, 3, 14.1],
    ],
  },
  {
    place: 'emberjaw-caldera',
    line: 'A forge town in a sleeping mouth',
    seconds: 6,
    stops: [onFace(0, 2, 20), onFace(0, 2, 4), onFace(0, 6, -20)],
  },
  // From the toe of his boot up the whole of him, to rest on the lantern in his hand.
  {
    place: 'frostspire-reach',
    line: 'He was only going to hang a lamp',
    seconds: 6,
    sound: 'iceSings',
    stops: [
      [112, 4, 50],
      [31, 7, 25],
      [-64, 7, 30],
      [-124, 19, -64],
    ],
  },
  // Up from the leaf, over the shelves, to rest on the bowl that caught too much.
  {
    place: 'swelter',
    line: 'They asked too well',
    seconds: 6,
    sound: 'leavesRoll',
    stops: [
      [-8, 7, 82],
      [-4, 5, 22],
      [4, 9, -32],
      [2, 19, -96],
    ],
  },
  // Up through the grey, over the line where it turns green, and down the lake into the light.
  {
    place: 'old-daylight',
    line: 'It is still that afternoon',
    seconds: 6,
    sound: 'lightHums',
    stops: [
      [2, 8, 62],
      [-24, 7, 24],
      [-6, 10, -6],
      [0, 3, -4],
    ],
  },
  // Over the Terraces, by the high isle under its points, along the Market, and into the Eye.
  {
    place: 'stormcrown-isles',
    line: 'It has not stopped spinning',
    seconds: 6,
    sound: 'crownRings',
    stops: [
      [-100, 6, 96],
      [-150, 10, 2],
      [-112, 12, -100],
      [0, 4, -24],
    ],
  },
  // Past the ring of bells, low over the water that goes round, and up the one spire to its bell.
  {
    place: 'sunken-choir',
    line: 'It has not stopped singing',
    seconds: 6,
    sound: 'choirSings',
    stops: [
      [60, 6, 120],
      [104, 3, 0],
      [30, 6, -40],
      [0, 14, -6],
    ],
  },
  // Along the flagged lines, over the decks, and down to the hole that they all look into.
  {
    place: 'godsdeep',
    line: 'They have not found the bottom',
    seconds: 6,
    sound: 'ropesHum',
    stops: [
      [96, 4, -8],
      [40, 7, 4],
      [8, 10, -8],
      [0, 3, 2],
    ],
  },
  // In over the quay, up to her keel, and past her windows to what holds her.
  {
    place: 'lashings',
    line: 'None of them floats, so they hold on',
    seconds: 6,
    stops: [
      [24, 2, 24],
      [8, 5, 8],
      [-6, 9, -2],
    ],
  },
  { place: 'pedlars-stack', line: 'A shop on a rock', seconds: 3.4, stops: [[-2, 3.5, -4.5]] },
  {
    place: 'brokenback-reef',
    line: 'It came to stay',
    seconds: 4.2,
    stops: [
      [14, 1.5, -8.5],
      [0, 2.5, -4],
    ],
  },
  {
    place: 'tidelight-knoll',
    line: 'The lamp that never goes out',
    seconds: 3.4,
    stops: [[0, 3, -3.2]],
  },
  {
    place: 'gullwing-bar',
    line: 'The last place to stand before the Deep',
    seconds: 4,
    stops: [
      [14, 0.5, 1],
      [-12, 0.5, 2],
    ],
  },
  {
    place: 'drizzle-end',
    line: 'One cloud, and it lives here',
    seconds: 3.4,
    stops: [[-1, 3, -1]],
  },
  { place: 'kettle-rock', line: 'Mind the spout', seconds: 3.4, stops: [[0, 3, -2.5]] },
  {
    place: 'snuffed-light',
    line: 'Somebody very tall blew it out',
    seconds: 3.6,
    stops: [[0, 7, 0]],
  },
  { place: 'open-palm', line: 'Whose hand, nobody says', seconds: 3.6, stops: [[0, 2, -4.5]] },
  {
    place: 'skyglass-flats',
    line: 'The sky, twice',
    seconds: 4.5,
    stops: [
      [-6, 0, 14],
      [0, 0, -4],
    ],
  },
  {
    place: 'whistling-arches',
    line: 'Three arches, and one wind',
    seconds: 4.2,
    stops: [
      [-16, 6, -8],
      [6, 5, -8],
    ],
  },
  {
    place: 'windfall-orchard',
    line: 'Everything here falls in the end',
    seconds: 4.5,
    stops: [
      [8, 1, 9],
      [-6, 1.5, -9],
    ],
  },
  {
    place: 'long-legs',
    line: 'A village that would rather stay dry',
    seconds: 4.5,
    stops: [
      [-10, 4, 7],
      [2, 6.5, -8],
    ],
  },
  {
    place: 'mothwick-wood',
    line: 'Left lit for whoever comes late',
    seconds: 4.5,
    stops: [
      [2, 1.5, 4],
      [-8, 2, -9],
    ],
  },
  {
    place: 'quarterholm',
    line: 'A year, and a day left over',
    seconds: 4.5,
    stops: [
      [12, 1.5, 5],
      [-8, 1.5, -8],
      [0, 1.5, 0],
    ],
  },
  // Round from Wilfred's rock to the captain's, over the water that nobody mentions.
  {
    place: 'seven-alone',
    line: 'Quite alone, every one of them',
    seconds: 4.6,
    stops: [
      [16, 1.5, 6],
      [4, 1.5, -13],
      [-3, 1, 1],
    ],
  },
  // Over the first caps to the light in the middle, and the one who has sat by it for eleven years.
  {
    place: 'toadstools',
    line: 'Keep still, and it comes to you',
    seconds: 4.6,
    stops: [
      [-8, 3, 6],
      [-4, 3.5, -9],
      [1, 1, -2],
    ],
  },
  // Over the wood to the spring, and across to where the same river is already the sea.
  {
    place: 'long-way-down',
    line: 'Longer than the isle it is on',
    seconds: 4.8,
    stops: [
      [-4, 5, 6],
      [-6, 2, -8],
      [16, 2, -8],
    ],
  },
  // Round the rock with the rails, and down to the platform.
  {
    place: 'ninepenny-line',
    line: 'Ninepence, painted over',
    seconds: 4.8,
    stops: [
      [13, 5, -2],
      [-10, 5, 4],
      [0, 2, 14],
    ],
  },
  // Up the ropes, and over the edge of the shelf.
  {
    place: 'overlock',
    line: 'Up and down',
    seconds: 4.8,
    stops: [
      [-10, 2, 16],
      [-10, 11, 2],
      [2, 13, -8],
    ],
  },
  // From the pencil, over whatever stands on the slip, to the paint.
  {
    place: 'half-made-island',
    line: 'Nearly there',
    seconds: 4.8,
    stops: [
      [-16, 4, 8],
      [-1, 5, 5],
      [13, 3.5, 6],
    ],
  },
  // Over the brink, and round after the water.
  {
    place: 'plughole',
    line: 'And down it goes',
    seconds: 4.8,
    stops: [
      [18, 4, 14],
      [4, 9, 8],
      [-8, 7, 4],
    ],
  },
  // Along the dripping cliff, down to the slit, and in as far as one can see.
  {
    place: 'candlemouth',
    line: 'Just wide enough',
    seconds: 4.8,
    stops: [
      [14, 8, 10],
      [0, 6, 6],
      [-12, 2, 5],
    ],
  },
  // Once round the rock, which is the same on every side, and in at the crack.
  // Over the blue in the neck, and along the half that shows best that it is sand.
  {
    place: 'upturned-glass',
    line: 'Mind the time',
    seconds: 4.6,
    stops: [
      [16, 7, 11],
      [2, 3, 2],
      [-13, 4.5, 6],
    ],
  },
  {
    place: 'dullstone',
    line: 'A grey rock',
    seconds: 4.4,
    stops: [
      [7, 6, 9],
      [1, 3.4, 4],
      [-0.6, 2, 1.4],
    ],
  },
  // Down over the ramp and the water, however low it stands, to where the hut's chimney comes up.
  {
    place: 'the-lowering',
    line: 'Every fish takes a finger of it along',
    seconds: 4.6,
    stops: [
      [8, 7, 9],
      [2, 3, -2],
      [-6, 2, -6],
    ],
  },
  // Along the five lamps, wet or dry, to the one with a door behind it.
  {
    place: 'ebb-street',
    line: 'Mind the hours',
    seconds: 4.6,
    stops: [
      [10, 7, 10],
      [-6, 4, 0],
      [2.1, 3, -7],
    ],
  },
  // In over the copper crowns, past two of the great trees, and down to the bench.
  {
    place: 'copperwood',
    line: 'Guess which',
    seconds: 4.8,
    stops: [
      [15, 8, -4],
      [-12, 6, -10],
      [2, 2, 2],
    ],
  },
  // Along one arm of the chalk, over the squares, and in to the long table.
  {
    place: 'brushwork-cove',
    line: 'Three strokes, and no more',
    seconds: 4.8,
    stops: [
      [-16, 5, -10],
      [-12, 4, 2],
      [0, 3, 6],
    ],
  },
  // Low over the water where they listen, once round, and in to the stage.
  {
    place: 'the-upbeat',
    line: 'Any moment now',
    seconds: 5,
    stops: [
      [-22, 7, -14],
      [14, 5, -9],
      [0, 3, 4],
    ],
  },
  {
    place: 'everybodys-evening',
    line: 'Take a stone, any stone',
    seconds: 4.8,
    stops: [
      [14, 4, 8],
      [-12, 6, 4],
      [0, 2.4, -3],
    ],
  },
  // Over one fort and the strait, and in from the other to the kettle.
  {
    place: 'fort-pretend',
    line: 'Mind the balls',
    seconds: 4.8,
    stops: [
      [15, 7, -6],
      [-14, 5, -8],
      [0, 2, 1],
    ],
  },
  // Round the ring once, and in to the stone.
  {
    place: 'lodestone-rock',
    line: 'Hold on to your buttons',
    seconds: 4.8,
    stops: [
      [12, 6, -6],
      [-11, 5, -7],
      [0, 2, 2],
    ],
  },
  // Over the long water, and past the twelve to the one with the lantern.
  {
    place: 'the-unmoved',
    line: 'Kindly look away',
    seconds: 4.6,
    stops: [
      [9, 7, -12],
      [-6, 3.4, 0],
      [0, 2, 7.6],
    ],
  },
  { place: 'stopclock', line: 'It lay down for a minute', seconds: 3.4, stops: [[-1, 0.8, -1]] },
  { place: 'weighhouse', line: 'It wants no more and no less', seconds: 3.6, stops: [[0, 4, -3]] },

  // Round the Caldera.
  {
    place: 'glasswrack',
    line: 'Lightning took root here',
    seconds: 3.8,
    stops: [
      [3.4, 1.5, -3.6],
      [-5.4, 4, -6.2],
    ],
  },
  { place: 'cinderbloom-beds', line: 'Mind the ash', seconds: 3.4, stops: [[0, 1.5, 0]] },
  {
    place: 'kitehook-bluff',
    line: 'As far up as the land goes',
    seconds: 4.4,
    stops: [
      [-4, 5, -2.4],
      [12, 3, -0.6],
    ],
  },
  {
    place: 'slagwater-cut',
    line: 'Fire on the one side, sea on the other',
    seconds: 4.4,
    stops: [
      [2.5, 1, 6],
      [0, 1, -7.6],
    ],
  },

  // Between two of the lines, low over the shadows, and up along the bobber.
  {
    place: 'the-dangles',
    line: 'Something up there is fishing',
    seconds: 5,
    stops: [
      [26, 2, 44],
      [-10, 2, 26],
      [0, 4, 0],
    ],
  },

  // Along her whole length, from the root over her bow to the letters on their heads.
  {
    place: 'turnturtle',
    line: 'Softly. It is asleep',
    seconds: 4.6,
    stops: [
      [-20, 3, 6],
      [-4, 5, 0],
      [18, 3, -2],
    ],
  },

  // Those that move. Once round the shell; along the stalls to the cat.
  { place: 'dawdler', line: 'It did not notice you', seconds: 3.4, stops: [[0, 3, 5.5]] },
  { place: 'raftmarket', line: 'Here today', seconds: 3.4, stops: [[0, 1, -1.5]] },
  { place: 'lantern-drift', line: 'Mind the step. It is a door', seconds: 3.4, stops: [[0, 1, 2]] },

  ...LATE_FLIGHTS,
  ...HALF_PINT_FLIGHTS,
  ...HALF_PINT_UPPER_FLIGHTS,
  ...HALF_PINT_LOWER_FLIGHTS,
  // Rooms: short, as one sees most of them at once.
  { place: 'room-below', line: 'It was here all along', seconds: 3.4, stops: [[0, 0, -1.5]] },
  {
    place: 'overnight-wood',
    line: 'Taller than it was yesterday',
    seconds: 3.8,
    stops: [
      [2, 1, 2],
      [-6.8, 1, -4.2],
    ],
  },
  { place: 'low-hold', line: 'Still afloat, in its way', seconds: 3.4, stops: [[-5.4, 1, -1.5]] },
  { place: 'bellows', line: 'In, and out', seconds: 3.8, stops: [[10.8, 1, -7.1]] },
  { place: 'ice-larder', line: 'Something was left over', seconds: 3.4, stops: [[-4.4, 1, -0.6]] },
  { place: 'swallow-porch', line: 'She has shut her mouth', seconds: 3.4, stops: [[0, 1, 2]] },
  { place: 'undersold-upper', line: 'It was never here', seconds: 3.4, stops: [[2.4, 1, -2]] },
  { place: 'unlanded-gate', line: 'How big?', seconds: 3.4, stops: [[0, 1, -2]] },
  {
    place: 'lending-rocks',
    line: 'Back by Thursday',
    seconds: 3.8,
    stops: [
      [0, 6, -1.8],
      [0, 1, 4],
    ],
  },
  { place: 'enough', line: 'And then some', seconds: 3.8, stops: [[-1.4, 1, -2]] },
];

/** Rooms on no chart, which the page itself remembers having shown. */
export const FLIGHT_ROOMS = [
  ROOM_BELOW.id,
  'low-hold',
  'bellows',
  'ice-larder',
  'undersold-upper',
  'unlanded-gate',
  'swallow-porch',
  'small-change-hall',
  'green-lake',
  'last-stop',
  'enough',
  'shut-beach',
] as const;

/** The flight over a place, by its id. */
export const flightOver = (place: string): Flight | undefined =>
  FLIGHTS.find((flight) => flight.place === place);
