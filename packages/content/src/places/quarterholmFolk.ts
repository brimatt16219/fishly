import { LAWN } from '../maps/rows.ts';
import type { Townsperson } from '../types.ts';
import { QUARTERHOLM_AT } from './quarterholm.ts';

const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((QUARTERHOLM_AT.x + x) * 100) / 100,
  y: LAWN,
  z: Math.round((QUARTERHOLM_AT.z + z) * 100) / 100,
});

/** Who lives on Quarterholm, by the rules of `townsfolk.ts`. One of the three is a gate. */
export const QUARTERHOLM_FOLK: readonly Townsperson[] = [
  {
    id: 'hesper',
    name: 'Hesper Lammas',
    role: 'Gardener of all four',
    // By her heap, on the autumn side of the line, where the leaves come over it.
    ...at(-1.7, 14.4),
    turn: 40,
    reach: 2.3,
    greeting: 'Wipe your feet between seasons.',
    lines: [
      'Four gardens, and never a day off, for there is never a winter in three of them.',
      'The leaves blow over into the summer. I rake them back. That is the job, that is all of it.',
      'The hare on the post runs to whichever season it is out there. They bite best in that one.',
      'Land one in each, the way the year goes, and mind you stand in it. Then look at the lid.',
    ],
    after: {
      quest: 'once-round',
      line: 'Been round again? The odd day does not mind who has seen it before. It has nobody else.',
    },
  },
  {
    id: 'tobit',
    name: 'Tobit Candlemas',
    role: 'Fish buyer, on the ice',
    ...at(-13.2, -7.6),
    turn: 48,
    reach: 2.3,
    greeting: 'Shut the season behind you!',
    lines: [
      'I buy what you catch, at what they pay on Lanternquay. Nothing goes off here. I once kept a bream for a year.',
      'You can take a coat off by walking twenty steps that way. I have never needed to.',
      'It is all one water down there, whatever they say up top. Ask the roach. It never even noticed.',
    ],
  },
  {
    id: 'odd-gate',
    name: 'The Odd Gate',
    role: 'A gate, and no wall',
    // Square on the line between winter and spring, looking down on the basin.
    ...at(0, -7.4),
    turn: 10,
    reach: 2.6,
    greeting: 'Halt. Or go round. Most do.',
    lines: [
      'There was going to be a wall. I was finished first. One does not like to ask.',
      'Four quarters of ninety-one days. Do the sum. There is one left over, and they keep it in that basin.',
      'I am shut. I have always been shut. It has never once made any difference.',
    ],
    after: {
      quest: 'five-good-questions',
      line: 'You again. I have thought of no more questions. I have thought of several answers.',
    },
  },
];
