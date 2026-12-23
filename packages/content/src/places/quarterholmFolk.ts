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
    says: [
      {
        when: { season: ['winter'] },
        line: 'Winter out there, so the hare has run off to my worst quarter. Look at him. He is delighted.',
      },
      {
        when: { season: ['autumn'] },
        line: 'It is autumn everywhere, and people look at ME, as if I had been careless.',
      },
      {
        when: { been: 'cinderbloom-beds' },
        line: 'I sent Fennimore Tilth a snowdrop for that ash of his. It came up, I hear, said sorry, and caught fire.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'The autumn is blowing into the summer again. By tonight the two will be friends, and I shall be raking.',
      },
    ],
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
    says: [
      {
        when: { season: ['summer'] },
        greet: 'Come in, it is lovely and grim.',
        line: 'They come over from the summer and say how fresh it is. In the second minute they say less.',
      },
      {
        when: { met: 'long' },
        line: 'I kept your place for you. I keep everything. It is no trouble, nothing here goes off.',
      },
      {
        when: { been: 'weighhouse' },
        line: 'Hester Scruple will not weigh my bream. She says that there is ice on it. There is ice IN it, I say.',
      },
      {
        when: { time: ['night'] },
        line: 'I say good night to them through the hole. One of them blows a bubble. I try not to have a favourite.',
      },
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
    says: [
      {
        when: { met: 'first' },
        greet: 'At last. A visitor. Halt.',
        line: 'You will have seen that one can go round. Kindly do not mention it. I have had the paint done.',
      },
      {
        when: { time: ['night'] },
        greet: 'Who goes round there?',
        line: 'At night I could be any gate. I could have a wall on either side of me. Do not hold up that lamp.',
      },
      {
        when: { weather: ['rain'] },
        line: 'It rains on both sides of me at once. I do think that is fair.',
      },
      {
        when: { friend: true },
        line: 'One of you go round to the left, and one to the right. Then you will have been through me, in a sense.',
      },
    ],
  },
];
