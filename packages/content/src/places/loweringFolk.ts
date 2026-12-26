import { inRoom } from '../insides/index.ts';
import { SNAP_FLOOR, SNAP_FOUND } from '../insides/snapHouse.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { KEEPSTONE, LOWERING_AT, QUARRY_HEIGHTS } from './theLowering.ts';

/**
 * Who is left at the Lowering: the forewoman, who has a job to finish as soon as it is
 * dry, and the man at the pump, who is certain that it is his doing whenever it is.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((LOWERING_AT.x + x) * 100) / 100,
  z: Math.round((LOWERING_AT.z + z) * 100) / 100,
});
const RIM = QUARRY_HEIGHTS.rim;
const TALE = 'a-finger-at-a-time';

export const LOWERING_FOLK: readonly Townsperson[] = [
  {
    id: 'bettany',
    name: 'Bettany Grist',
    role: 'Forewoman',
    ...at(1.9, 14.4),
    y: RIM,
    turn: 30,
    reach: 2.3,
    greeting: 'Mind the edge. It moves.',
    lines: [
      'Full at dawn, every dawn. We tried buckets. Then somebody caught a fish, and it went down by a finger.',
      'I have stopped asking why. One fish, one finger. I put it on the board, and the board has never argued.',
      'Three ledges and a floor. If you are alone, come early and bring your lunch. If there are four of you, bring theirs.',
      'It takes its time coming back, and it sets you down like an egg. Nobody has ever been more than embarrassed.',
    ],
    after: {
      quest: TALE,
      line: 'I have had the men write it up as finished. We cut everything that was stone.',
    },
    says: [
      {
        when: { time: ['dawn'] },
        greet: 'Full again. Good morning.',
      },
      {
        when: { friend: true },
        line: 'Two of you! That is the floor by tea time. I shall find my other boots.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain makes no difference to it. I did ask. It is only fish that it minds.',
      },
      {
        when: { been: SNAP_FOUND },
        line: 'You have been in the Snap House? Is the lamp still lit? It was my turn to put it out.',
      },
    ],
  },
  {
    id: 'pell',
    name: 'Old Pell',
    role: 'At the pump',
    ...at(-3.2, 14.6),
    y: RIM,
    turn: 20,
    reach: 2.2,
    greeting: 'Down another finger!',
    lines: [
      'Thirty years at this handle, and look at it go. They said that it was not even connected.',
      'Whenever somebody over there pulls out a fish I feel it in the pump. It must be the fright.',
      'Nights I let it fill. A pump has to have something to look forward to.',
    ],
    after: {
      quest: TALE,
      line: 'Dry to the floor, she says, and thanks to a fishing rod. Well. Somebody has to hold the rod, I suppose.',
    },
    says: [
      {
        when: { time: ['night'] },
        line: 'You hear that? Nothing. That is me, not pumping. It takes years to do it as quietly.',
      },
      {
        when: { been: 'the-keepstone' },
        line: 'It breathes? Then that is what has been drawing against me. I knew that it was not the valve.',
      },
      {
        when: { weather: ['wind'] },
        line: 'With the wind behind me I once did two fingers in a morning. There was also somebody fishing.',
      },
    ],
  },
];

export const LOWERING_QUESTS: readonly Quest[] = [
  {
    id: TALE,
    name: 'A Finger at a Time',
    kind: 'errand',
    giver: 'bettany',
    ask: [
      'I have a day book to close, and three things of it are down there. My tin is on the first ledge.',
      'The time cards are on the second. And on the floor is whatever made them all put down their tools.',
      'It need not be today. It comes back every morning, and so do I.',
    ],
    no: 'Quite right. It will be wet again tomorrow as well.',
    steps: [
      {
        goal: 'Fetch the tin from the first ledge',
        waiting: 'Eight fish, about, and the first ledge is dry. The tin is by the bucket.',
        task: {
          by: 'find',
          label: 'Pick up the tin',
          model: 'quarry-tin',
          reach: 1.7,
          spots: [{ id: 'first-ledge', ...at(-13.6, -5.2), y: 2.45, turn: 30 }],
          reads: ['The sandwich in it is thirty years old, and dry. Nothing else down here is.'],
        },
      },
      {
        goal: 'Fetch the time cards from the second ledge',
        waiting: 'Fifteen fish, for the second. They are at the end, past the coil of rope.',
        task: {
          by: 'find',
          label: 'Take the time cards',
          model: 'quarry-cards',
          reach: 1.7,
          spots: [{ id: 'second-ledge', ...at(10.4, -9.4), y: 1.8, turn: -20 }],
          reads: [
            'Eleven cards. Every one is stamped IN on the same morning, and on none of them is an OUT.',
            'On the last somebody has written: Gone home. It was looking at us.',
          ],
        },
      },
      {
        goal: 'See what stands on the floor',
        waiting:
          'All the way down. Thirty-one fish, if you do it alone. It has waited a good deal longer.',
        task: {
          by: 'visit',
          ...at(KEEPSTONE.x + 1.6, KEEPSTONE.z - 3.4),
          reach: 2.6,
          reads: [
            'They were cutting good square stone, and at the bottom the stone began to have scales.',
            'It is a fish, curled up, as large as a barn, and nobody made it. All round it they put down their chisels.',
            'Its side goes in, very slowly, by about a finger. You wait for it to go out again. That will be at dawn.',
          ],
        },
      },
      {
        goal: 'Tell Bettany what they were cutting round',
        task: {
          by: 'talk',
          person: 'bettany',
          lines: [
            'A fish. Then every one that is landed up here... it breathes in. I see. It misses them.',
            'And at dawn it lets go. Well, that is no fault in the stone. I can close the book on that.',
            'Have this. It goes on the end of a line. It has been right for longer than I have.',
          ],
        },
      },
    ],
    prize: { coins: 1400, xp: 1500, bait: { id: 'silver-minnow', count: 12 } },
  },
];

export const LOWERING_HIDDEN: readonly HiddenPlace[] = [
  {
    id: SNAP_FOUND,
    island: 'the-lowering',
    name: 'The Snap House',
    hint: 'At dawn there is a chimney in the water, and no house.',
    ...inRoom('snap-house', -2.8, 2),
    y: SNAP_FLOOR,
    reach: 2.2,
    lines: [
      'Eleven pegs, eleven mugs, and one lamp that nobody has put out. It is perfectly dry but for the hole in the floor.',
      'You draw the bolt of the hatch over the ladder. From now on there is a way in from the top.',
    ],
    prize: { coins: 700, xp: 700, bait: { id: 'glow-grub', count: 10 } },
  },
  {
    id: 'the-keepstone',
    island: 'the-lowering',
    name: 'Under its chin',
    hint: 'What is under a chin is warm, even if the chin is stone.',
    label: 'Put a hand under its chin',
    ...at(KEEPSTONE.x + 2.9, KEEPSTONE.z - 1.2),
    y: KEEPSTONE.y,
    reach: 1.5,
    lines: [
      'It is warm. Down here, under all that water, it has been warm the whole time.',
      'Somebody else has had a hand there: there is a wedge, set very carefully, so that it need not hold up its head.',
      'On the wedge is a name. Pell. He has never said a word about it.',
    ],
    prize: { coins: 800, xp: 800, bait: { id: 'silver-minnow', count: 10 } },
  },
];
