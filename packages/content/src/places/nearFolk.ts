import { LAWN, ROCK } from '../maps/rows.ts';
import type { Townsperson } from '../types.ts';
import { DRIZZLE_END } from './drizzleEnd.ts';
import { KETTLE_ROCK } from './kettleRock.ts';

/** Somebody at a spot round a place's own middle. */
const at = (
  { sea }: { sea: { x: number; z: number } },
  x: number,
  z: number,
  person: Omit<Townsperson, 'area' | 'x' | 'z'>,
): Townsperson => ({
  ...person,
  area: 'lanternquay',
  x: Math.round((sea.x + x) * 100) / 100,
  z: Math.round((sea.z + z) * 100) / 100,
});

/** The people of the Near Isles. Every line must be true of the game, as in `townsfolk.ts`. */
export const NEAR_FOLK: readonly Townsperson[] = [
  at(DRIZZLE_END, 2.7, -4.5, {
    id: 'win',
    name: 'Win Puddock',
    role: 'Optimist',
    y: LAWN,
    turn: 70,
    reach: 2,
    greeting: 'It is brightening up!',
    lines: [
      'Two minutes and it will stop. I would not even open that if I were you.',
      'I hung my washing out the day I came. No sense in bringing it in now.',
      'The fish here think it is raining. I have not the heart to tell them.',
    ],
  }),
  at(DRIZZLE_END, 7.5, -3.1, {
    id: 'alder',
    name: 'Alder Gamp',
    role: 'Realist',
    y: LAWN,
    turn: 5,
    reach: 2,
    greeting: 'Wet enough?',
    lines: [
      'It rains here every day, whatever it does at your end. I chalk them up. I am on my ninth slate.',
      'Fish that wait for rain need not wait here. Some of ours are seen nowhere else.',
      'She says it will stop. She said so the day we met. I bought a bigger umbrella.',
    ],
  }),
  at(KETTLE_ROCK, -6, 3.4, {
    id: 'berrin',
    name: 'Berrin Hobday',
    role: 'Retired smith',
    y: ROCK,
    turn: 45,
    reach: 2.2,
    greeting: 'Mind the steam.',
    lines: [
      'At three, six, nine and twelve she whistles, and then she boils. I have not owned a clock since.',
      'What swims in her when she is quiet stays down when she boils. Something else comes up.',
      'Forty years I hit hot iron. Now there are geraniums in the forge, and I water them.',
      'Ysolt has my old trade now, at Emberjaw, far out to the north-east. Her lava is the real thing.',
    ],
    after: {
      quest: 'out-of-the-boil',
      line: 'How is the Pothook? It pulls a little to the left. So did the kettle.',
    },
  }),
];
