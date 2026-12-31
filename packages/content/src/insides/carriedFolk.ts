import { LAWN } from '../maps/rows.ts';
import { NINEPENNY_AT } from '../places/ninepennyLine.ts';
import { OVERLOCK_AT } from '../places/overlock.ts';
import { LEVEL, SIMMERDOWN_AT } from '../places/simmerdown/at.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from '../types.ts';
import { inRoom } from './index.ts';
import { OVERLOCK_LEDGE } from './overlockInsides.ts';

/**
 * Who is at the three places that carry one about (task 5.17), and what they ask: two
 * sisters at either end of a lift, a guard whose railway has run out of paint, and a
 * raftkeeper who has never brought a raft back up.
 */
const by = (at: { x: number; z: number }, x: number, z: number) => ({ x: at.x + x, z: at.z + z });
const overlock = (x: number, z: number) => by(OVERLOCK_AT, x, z);
const ninepenny = (x: number, z: number) => by(NINEPENNY_AT, x, z);
const longWay = (x: number, z: number) => by(SIMMERDOWN_AT, x, z);
const ground = { area: 'lanternquay' as const, y: LAWN };

const HALFWAY = 'halfway';
const POTS = 'four-pots';
const RAFTS = 'who-brings-them-up';
const FIRST = 'first-at-the-sea';

export const CARRIED_FOLK: readonly Townsperson[] = [
  {
    id: 'patience-sill',
    name: 'Patience Sill',
    role: 'Lets go of the rope',
    ...ground,
    ...overlock(-1.4, 7.8),
    turn: 320,
    reach: 2.6,
    greeting: 'Up? Mind the drips.',
    lines: [
      'Sail in, bow first, and leave the rest to the rope. Any boat goes in. We measured.',
      'My sister works the top. When I let go she pulls, and when she lets go I pull. It is a family business.',
      'What lies down here for the drips has its mouth open. What lives up there has never heard of the sea.',
      'No boat? There is a stair. We do not mention it to the customers.',
    ],
    after: {
      quest: HALFWAY,
      line: 'She has gone grey! She said the same of me. We had a biscuit. Thursday again, she says.',
    },
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'It drips everywhere today.',
        line: 'On such days I cannot tell what is lift and what is weather.',
      },
      {
        when: { time: ['night'] },
        line: 'She hangs a lamp out at nine, up there. I hang mine out. That is good night.',
      },
    ],
  },
  {
    id: 'constance-sill',
    name: 'Constance Sill',
    role: 'Leans on the wheel',
    area: 'lanternquay',
    y: OVERLOCK_LEDGE,
    ...inRoom('overlock-lake', 22.4, 9),
    turn: 270,
    reach: 2.6,
    greeting: 'Down? Mind your ears.',
    lines: [
      'You cannot get lost on it. It is a lake. If you see the sea, you have gone too far.',
      'Sail in under the posts, bow to the sky, when you want to go down. The tub comes if it is not here.',
      'Everything has two ends, and at this one the air is better. Do not tell her that I said so.',
      'The big one sleeps under the tub. When it goes down, the tub comes up lighter. We put it in the books.',
    ],
    after: {
      quest: HALFWAY,
      line: 'Two chairs and a tin, on the landing. All those years it was only a place to change hands.',
    },
    says: [
      {
        when: { time: ['dawn', 'dusk'] },
        greet: 'Look over the edge.',
        line: 'The sun is up here before it is down there. I keep it a minute, and then I let it go on.',
      },
      {
        when: { friend: true },
        line: 'Two in a boat? Same rope. We have had a brass band.',
      },
    ],
  },
  {
    id: 'bernard-points',
    name: 'Bernard Points',
    role: 'Guard, driver and buffet',
    ...ground,
    ...ninepenny(-4.6, 15.4),
    turn: 20,
    reach: 2.6,
    greeting: 'All aboard. Both of you.',
    lines: [
      'They dug paint here. Blue at the bottom, then yellow, then red. You have seen a red boat? You are welcome.',
      'Cast where there is water. The car holds still when you have one on. It is a very considerate car.',
      'The lever is the brake. A minute, no longer: there may be a car behind, with somebody important in it.',
      'It says ninepence on the sign, and I have painted over it. I had just that much paint.',
    ],
    after: {
      quest: POTS,
      line: 'One wheel of each, and white for the lamp. It goes no faster. But you should hear it think so.',
    },
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'We run in all weathers!',
        line: 'It is a railway round a rock at sea. If we minded water we would have dug somewhere else.',
      },
      {
        when: { time: ['night'] },
        line: 'Last car? There is no last car. They go round. I have had trouble getting home.',
      },
    ],
  },
  {
    id: 'winnow-reed',
    name: 'Winnow Reed',
    role: 'Keeps the rafts',
    area: 'lanternquay',
    y: LEVEL.garden,
    ...longWay(-4.6, -1.2),
    turn: 30,
    reach: 2.8,
    greeting: 'Shoes off, or do not mind.',
    lines: [
      'The river does the steering. Lean, all the same, where it parts. It likes to be asked.',
      'Reeds on the left and chatter on the right. After the mill it is dark on the left and meadow on the right.',
      'Five rafts. In the evening they are all gone, and in the morning they are all here. I never counted wrong.',
      'It is a short hill, and a long river. I have thought about it, and then I had my lunch.',
    ],
    after: {
      quest: RAFTS,
      line: 'So it goes round. I shall still tie them up at night. One wants to have done something.',
    },
    says: [
      {
        when: { weather: ['rain'] },
        greet: 'It is high. Mind yourself.',
        line: 'It is high, so he is up. Lean where the small ones flee. Or ask me for a quiet raft.',
      },
      {
        when: { time: ['night'] },
        line: 'By night the Short Dark is no darker, and the Long Meadow is. So there you have your choice.',
      },
    ],
  },
];

export const CARRIED_QUESTS: readonly Quest[] = [
  {
    id: RAFTS,
    name: 'Who Brings Them Up',
    kind: 'errand',
    giver: 'winnow-reed',
    needs: { level: 15 },
    ask: [
      'Rafts go down. That is what the river is for. And in the morning they are back, all five, dripping.',
      'I have never carried one. I live alone. Would you go down with one, and see who does it?',
    ],
    replies: [
      {
        say: 'Have you tried staying up?',
        answer: 'Once. I looked at the spring all night. Towards morning I blinked.',
      },
      {
        say: 'Is it such a trouble to you?',
        answer: 'It is no trouble at all. That is what troubles me.',
      },
    ],
    no: 'Then I shall go on saying thank you to nobody. It is polite, at least.',
    steps: [
      {
        goal: 'Go down past the mill',
        waiting: 'Step onto the raft at the spring. It leaves by itself.',
        task: {
          by: 'visit',
          ...inRoom('river-broad', -8, 4),
          reach: 16,
          afloat: true,
          reads: [
            'A mill, with nobody in it. On the door somebody chalks a line for each raft that goes by.',
            'There are a great many lines. There are none for rafts that come back.',
          ],
        },
      },
      {
        goal: 'Catch 2 Idle Roach on the river',
        waiting: 'They go down with the rafts. Lean left at the first fork, to the reeds.',
        task: { by: 'catch', count: 2, fish: 'idle-roach' },
      },
      {
        goal: 'Look for tracks, below and at the spring',
        waiting:
          'One spot where the rafts land, one on the way over the hill, and one at the spring.',
        task: {
          by: 'find',
          label: 'Look closer',
          reach: 2.2,
          spots: [
            { id: 'landing', y: LEVEL.sand, ...longWay(77.4, 16.8) },
            { id: 'path', y: LAWN, ...longWay(62.4, 15.4) },
            { id: 'spring', y: LEVEL.garden, ...longWay(-1.4, -7.4) },
          ],
          reads: [
            'Footprints, going up. One pair, and they are yours, or will be.',
            'Nobody has dragged a raft along here. The grass would have said so.',
            'You put a finger into the spring. It is warm, and clear, and it tastes a little of salt.',
          ],
        },
      },
      {
        goal: 'Go through the Short Dark',
        waiting: 'After the mill, lean left. Something in there asks who goes. It ought to know.',
        task: {
          by: 'visit',
          ...inRoom('river-dark', 0, 0),
          reach: 14,
          afloat: true,
          reads: ['"Who goes?" says something in the dark. And then, a little lower: "Again?"'],
        },
      },
      {
        goal: 'Tell Winnow who brings them up',
        task: {
          by: 'talk',
          person: 'winnow-reed',
          lines: [
            'Salt? In my spring? Then where it ends is where it... And they only ever go DOWN.',
            'All the way down, and there they are at the top. Oh, that is clever. I would never have dared.',
            'Take this. I had put it by for whoever carried them.',
          ],
        },
      },
    ],
    prize: { coins: 700, xp: 900, bait: { id: 'lugworm', count: 20 } },
  },
  {
    id: FIRST,
    name: 'First at the Sea',
    kind: 'errand',
    giver: 'winnow-reed',
    needs: { level: 15 },
    ask: [
      'An old pike lives in my river. When it is high, after rain, he races us all. He has never once been first.',
      'It is not for want of trying. Would you go down when it is high, and see how he takes it?',
    ],
    replies: [
      {
        say: 'Does he bite?',
        answer: 'He used to. Then he found out that it slowed him down.',
      },
      {
        say: 'Why does he never win?',
        answer: 'The river likes a raft. And I think that he looks round, just before the end.',
      },
    ],
    no: 'He will be there. He has been there since before the mill.',
    steps: [
      {
        goal: 'Be first at the sea, when the river is high',
        waiting:
          'It is high while it rains, and some hours after. Lean where the small fish go, and he stays behind.',
        task: { by: 'act', act: 'first-at-sea', count: 1 },
      },
      {
        goal: 'Tell Winnow how he took it',
        task: {
          by: 'talk',
          person: 'winnow-reed',
          lines: [
            'He looked the other way? As if he had only been out for a swim? Yes. That is how he takes it.',
            'So many years. Everything gets out of his way, and still nobody lets him by. It is not the same thing.',
            'You could, you know. Once. You need only lean the wrong way, and not say so.',
          ],
        },
      },
      {
        goal: 'Let the old pike be first, once',
        waiting: 'When the river is high: lean against the stream, and let him pass.',
        task: { by: 'act', act: 'let-by', count: 1 },
      },
      {
        goal: 'Tell Winnow who was first',
        task: {
          by: 'talk',
          person: 'winnow-reed',
          lines: [
            'He came back up in the night. I heard him. Round and round in the spring, like a small one.',
            'He will want to do it again now, of course. That is what comes of it.',
            'This was in the reeds this morning. It has teeth marks. I think it is meant kindly.',
          ],
        },
      },
    ],
    prize: { coins: 900, xp: 1200, bait: { id: 'lugworm', count: 20 } },
  },
  {
    id: POTS,
    name: 'Four Pots',
    kind: 'errand',
    giver: 'bernard-points',
    needs: { level: 40 },
    ask: [
      'They dug every colour there is in here, and look at my cars. Grey. They sent it all away.',
      'But the last shift hung their pots up by the line, as one does, and never came back for them. Four!',
    ],
    replies: [
      {
        say: 'Why not stop and take them?',
        answer: 'There is a timetable. And I tried. The brake stops one just past it, every time.',
      },
      {
        say: 'What colour will it be?',
        answer: 'I thought: one wheel of each. A car should be able to dream.',
      },
    ],
    no: 'Grey does not show the dust, says my aunt. She has never seen it dusty.',
    steps: [
      {
        goal: 'Read what the last shift left',
        waiting: 'It is chalked on the crates at the end of the platform. I dust round it.',
        task: {
          by: 'find',
          label: 'Read the chalk',
          reach: 2.2,
          spots: [{ id: 'crates', y: LAWN, ...ninepenny(8.4, 18.9) }],
          reads: [
            '"Blue on the right, yellow on the left, red on the right, white by the sea. Back on Monday."',
            'It does not say which Monday.',
          ],
        },
      },
      {
        goal: 'Snatch 4 paint pots from the moving car',
        waiting:
          'One in every level, and one outside on the way home. Reach out as it comes level with you.',
        hints: [
          'Reach too soon, or too late, and it is behind you. It will hang there on the next round.',
          'The brake helps, if you pull it a little before. Then let go, and reach.',
          'Blue and red hang on your right as you go, yellow on your left, and white over the sea.',
        ],
        task: { by: 'snatch', count: 4 },
      },
      {
        goal: 'Catch 2 fish in the Red Level',
        waiting:
          'The red has dried up in the pot. What lives in the red pool will know how to thin it.',
        task: { by: 'catch', count: 2, area: 'midway-isles', habitat: 'red-sump' },
      },
      {
        goal: 'Bring Bernard 2 Inkwell Gobies',
        waiting: 'For the lettering. They leave a full stop wherever they sit. I am short of them.',
        task: {
          by: 'bring',
          person: 'bernard-points',
          fish: 'inkwell-goby',
          count: 2,
          lines: [
            'There. "THE NINEPENNY LINE." And a full stop. Two! In case I ever write another.',
          ],
        },
      },
      {
        goal: 'Hear what Bernard has painted',
        task: {
          by: 'talk',
          person: 'bernard-points',
          lines: [
            'One blue wheel, one yellow, one red, and the lamp is white, so that they can see the rest.',
            'I had some over. I did the sign. It says FREE now. That took all of it, so it had better be true.',
          ],
        },
      },
    ],
    prize: { coins: 1600, xp: 2100, bait: { id: 'glow-grub', count: 15 } },
  },
  {
    id: HALFWAY,
    name: 'Halfway',
    kind: 'errand',
    giver: 'patience-sill',
    needs: { level: 75 },
    ask: [
      'When I am down here, Constance is up there. When she comes down, I am the one who goes up.',
      'It has to be so, or the rope runs off. We last sat at one table when I was nineteen. Would you say hello?',
    ],
    replies: [
      {
        say: 'Could you not take the stair?',
        answer: 'And who holds the rope? No. One of us is always holding the rope.',
      },
      {
        say: 'What shall I tell her?',
        answer: 'Hello. I have had some years to think about it, and it is still the best I have.',
      },
    ],
    no: 'I shall wave, then. From here she looks like a chimney.',
    steps: [
      {
        goal: 'Go up to the lake in your own boat',
        waiting: 'Call your boat at the dock, and sail in between the posts. Bow first.',
        task: {
          by: 'visit',
          ...inRoom('overlock-lake', -6, 4),
          reach: 20,
          afloat: true,
          reads: ['A whole lake, with nothing under it that shows. It is very quiet about it.'],
        },
      },
      {
        goal: 'Say hello to Constance',
        waiting: 'She will be by the wheel. She has been by the wheel since I was nineteen.',
        task: {
          by: 'talk',
          person: 'constance-sill',
          lines: [
            'Hello? She said that? Just like that? ... Say it back. No, wait. Say it back, but say it slowly.',
            'I should send her something from up here. And I have not seen a thing from down there in years.',
          ],
        },
      },
      {
        goal: 'Catch 2 fish in the Upper Lake',
        waiting: 'For her supper. Anything that has never been to sea.',
        task: { by: 'catch', count: 2, area: 'far-isles', habitat: 'upper-lake' },
      },
      {
        goal: 'Bring Constance a Drip-Catcher',
        waiting:
          'It stands under the lift, down there, with its mouth open. She used to draw them.',
        task: {
          by: 'bring',
          person: 'constance-sill',
          fish: 'drip-catcher',
          count: 1,
          lines: [
            'That is the face! That is just the face. She did it at table, and I had to leave the room.',
            'Look at the post by her wheel, would you? We made marks on it, before there was a rope.',
          ],
        },
      },
      {
        goal: 'Read the marks on the post, down below',
        waiting:
          'By the wheel at the foot. Or do you want me to tell you? I never look. I am holding the rope.',
        task: {
          by: 'find',
          label: 'Read the marks',
          reach: 2.4,
          spots: [{ id: 'marks', y: LAWN, ...overlock(-3.4, 6.2) }],
          reads: [
            'P and C, a finger apart, one line above the other, as they grew. Then the lines stop.',
            'Over them, in a grown-up hand: "Halfway up there is a landing. If we BOTH let go, the tub stops there."',
          ],
        },
      },
      {
        goal: 'Tell Patience about halfway',
        task: {
          by: 'talk',
          person: 'patience-sill',
          lines: [
            'Both let go. At the same time. We never tried, because... one would have to ask the other.',
            'She rang the bell just now. Twice! That is not up, and it is not down.',
            'Hold this a moment, will you? Yes, the rope. No, let go of it. That is just the point.',
          ],
        },
      },
    ],
    prize: { coins: 2600, xp: 3400, bait: { id: 'glow-grub', count: 25 } },
  },
];

export const CARRIED_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-pot-plant',
    island: 'simmerdown',
    name: 'Where the pots come from',
    hint: 'Every raft has a pot plant. Somebody grows them.',
    label: 'Look behind the hut',
    ...longWay(-10.2, 2),
    y: LEVEL.garden,
    reach: 1.8,
    lines: [
      'Five empty pots in a row, and five labels. "First raft." "Second raft." They are for company.',
      'On the fifth: "This one likes to be talked to. Do not tell the others."',
    ],
    prize: { coins: 300, xp: 400 },
  },
  {
    id: 'aunts-ticket',
    island: 'ninepenny-line',
    name: 'A ticket for an aunt',
    hint: 'It has waited at the booth longer than anyone has.',
    label: 'Look under the ledge',
    ...ninepenny(-8.8, 16.2),
    y: LAWN,
    reach: 1.8,
    lines: [
      'One ticket, ninepence, never punched. "Hold for my aunt. She is making up her mind."',
      'It has been held. There is a new pin in it for every year.',
    ],
    prize: { coins: 500, xp: 700 },
  },
  {
    id: 'the-other-chair',
    island: 'overlock',
    name: 'A lamp hung out at nine',
    hint: 'On the Upper Lake, by the hut, is a hook with a good view.',
    label: 'Look down from the hook',
    ...inRoom('overlock-lake', 20, 16.4),
    y: OVERLOCK_LEDGE,
    reach: 1.8,
    lines: [
      'From just here, and nowhere else, one sees a second lamp, twelve metres down, hung out just so.',
      'The wall is worn smooth where an elbow goes.',
    ],
    prize: { coins: 800, xp: 1100 },
  },
];

export const CARRIED_TITLES: readonly Title[] = [
  { id: 'first-at-the-sea', name: 'First at the Sea', earn: { by: 'chase', wins: 1 } },
  { id: 'ahead-of-the-pike', name: 'Ahead of the Pike', earn: { by: 'chase', wins: 10 } },
  { id: 'gracious-second', name: 'Gracious Second', earn: { by: 'quest', quest: FIRST } },
];
