import { FROM_THE_STRAW } from '../drinks.ts';
import { onHollowkeel } from '../places/hollowkeel/at.ts';
import { CHAPEL } from '../places/hollowkeel/graves.ts';
import { SHOP_AT } from '../places/hollowkeel/row.ts';
import { DIGGER_CAMP } from '../places/hollowkeel/sands.ts';
import { SHIPS_BELL } from '../places/hollowkeel/ship.ts';
import shape from '../places/hollowkeel.json' with { type: 'json' };
import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { KEEL_FLOOR, NEST_GLASS, SLATE } from './hollowkeelInsides.ts';
import { inRoom } from './index.ts';

/**
 * The people of Hollowkeel and what they want (task 5.133). Four went down with the
 * Compromise ninety years ago and have not let it spoil their day; three are alive and
 * live off the first four. Lashings has old pirates who will not pay. Here are drowned
 * ones who will not say sorry.
 */
const { sand: SAND, lawn: LAWN, hill: HILL, hold: HOLD } = shape.levels;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const ashore = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...onHollowkeel(x, z),
});
const within = (room: string, x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...inRoom(room, x, z),
});

const TALE = 'port-or-starboard';

export const KEEL_FOLK: readonly Townsperson[] = [
  ashore(-18, -10.4, {
    id: 'stroud',
    name: 'Marguerite Stroud',
    role: 'Captain, of half a ship',
    y: HOLD,
    turn: 20,
    reach: 2.4,
    greeting: 'I said port.',
    lines: [
      'Welcome aboard the Compromise. This half is mine. It is the better half, and it is tidier.',
      'Ninety years ago I said port. My mate said starboard. The helmsman was a peaceable man.',
      'We drowned, yes. One gets over it. What one does not get over is Mister Crake.',
    ],
    says: [
      {
        when: { weather: ['fog'] },
        greet: 'Just such a night.',
        line: 'It was as thick as this. I could not see my own hand. I had one then, with skin on.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        line: 'This is nothing. She has been through worse, and in one piece, for some of it.',
      },
      {
        when: { doing: TALE },
        line: 'You have been to the other half. You smell of pipe. No, I am only interested in the draught.',
      },
      {
        when: { done: TALE },
        greet: 'Good evening. Come aboard.',
        line: 'We dine on Thursdays now. He has the red chair. He says that I have the red chair. We are talking it over.',
      },
    ],
  }),
  ashore(17.2, -9.6, {
    id: 'crake',
    name: 'Ignatius Crake',
    role: 'Mate, of the other half',
    y: HOLD,
    turn: 60,
    reach: 2.4,
    pose: 'leans',
    greeting: 'I said starboard.',
    lines: [
      'This end is the front of the ship. I mention it because somebody back there thinks that hers is.',
      'There is rock to port and rock to starboard, and I grant you, there is less of it to starboard now.',
      'I have not said a word to her in ninety years. She has noticed. I can tell by how she does not mention it.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'My watch. It is always my watch. She took the morning ones, and the sun has been up to her ever since.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Comes in at the ribs. Mine do not mind.',
      },
      {
        when: { done: TALE },
        greet: 'Mind the bell, it is polished.',
        line: 'She rings, I answer. I ring, she answers. It is not much, but it is every evening.',
      },
    ],
  }),
  within('last-orders', 4.3, -1.6, {
    id: 'nessa',
    name: 'Nessa Grout',
    role: 'Landlady, after hours',
    y: KEEL_FLOOR,
    turn: 45,
    reach: 2.6,
    greeting: 'Wipe your feet, if any.',
    lines: [
      'The Last Orders. It was only the galley, until everybody had the time.',
      'Port side of the rope for the captain’s people, starboard for the mate’s. You may sit on the rope.',
      'You cannot pay, I have no till. It went out through the hole with the other half.',
    ],
    says: [
      {
        when: { met: 'first' },
        line: 'A warm one! Do not mind them staring. They are only wondering where you keep it all.',
      },
      {
        when: { time: ['dawn'] },
        line: 'We do not shut. I call last orders at dawn, for the sound of it, and then I call first ones.',
      },
      {
        when: { done: TALE },
        greet: 'Mind the rope. Oh! Gone.',
        line: 'I had to cut it in the end. Neither of them would undo the knot, and both of them wanted to.',
      },
    ],
  }),
  within('crows-nest', 1.7, -1.1, {
    id: 'wilmot',
    name: 'Wilmot Peek',
    role: 'Lookout, fifteen',
    y: KEEL_FLOOR,
    turn: 20,
    reach: 2.2,
    greeting: 'Sail! No. Gull.',
    lines: [
      'You can see everything from here. Hill, light, sandbar. That puddle over there has its own cloud.',
      'I have been fifteen for ninety years. My voice is about to break. I can feel it.',
      'Nobody ever says that I may come down. So I am on watch, I suppose.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'All her lanterns are lit, look. We never found out who does it. We stopped asking in the first year.',
      },
      {
        when: { weather: ['fog'] },
        greet: 'I cannot see my feet.',
        line: 'In this I just call out things that would be nice. Land! A cake! Nobody has ever checked.',
      },
      {
        when: { weather: ['storm'] },
        greet: 'I am NOT coming down!',
        line: 'It sways a bit. It is all right. The worst that could happen has been, and I was not even up here long.',
      },
      {
        when: { done: TALE },
        line: 'They said I could come down! Both of them, at once. I went down. It is dull down there. I came back.',
      },
    ],
  }),
  ashore(-42.4, -50.6, {
    id: 'harrow',
    name: 'Moll Harrow',
    role: 'Sexton, and still warm',
    y: HILL,
    turn: 45,
    reach: 2.2,
    greeting: 'Mind the edge.',
    lines: [
      'Thirteen hands went down with that ship. I have dug every one of them a grave, and a good one.',
      'Not one has so much as lain down in it to try. They wave, though. They are nice about it.',
      'I do not take it to heart. The digging is sound work, and the view from up here is lovely.',
      'The old rows, by the church that fell down, were here before me. Those do lie in theirs. We nod.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'Evening. Watch your step.',
        line: 'If you see lights on the hill at this hour, that is not me. I have a lamp, and I do not hum.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain is good for the edges. Dry ones crumble, and then somebody falls in who was not invited.',
      },
      {
        when: { done: 'nobodys-in' },
        line: 'Two for storage, one for a duck. It is a start. A grave likes to be used.',
      },
    ],
  }),
  ashore(-70.7, 40.2, {
    id: 'dabney',
    name: 'Dabney Wrackley',
    role: 'Outfitter, off the tide',
    y: LAWN,
    turn: 55,
    reach: 2,
    greeting: 'It is drier than it looks!',
    lines: [
      'Everything here came in on the tide. I ask twice whether anybody wants it back. Then I iron it.',
      'I buy fish too. All of it. I hang it next to the hats, and that way the hats smell of something.',
      'The skull is paper and glue. Most of it. Try it on!',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'The captain looks in at night. She only wants to see what we are wearing. Then she tuts.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'New stock tonight!',
        line: 'Hear that? That is deliveries.',
      },
      {
        when: { done: 'navigation-by-fish' },
        line: 'It has pointed at my own shop for three days. I have marked the spot with a cross, and I am very moved.',
      },
    ],
  }),
  ashore(DIGGER_CAMP.x - 3, DIGGER_CAMP.z + 3.4, {
    id: 'jonty',
    name: 'Jonty Spile',
    role: 'Has a map',
    y: SAND,
    turn: 30,
    reach: 2.2,
    greeting: 'Nobody else knows about this!',
    lines: [
      'I have a map. One of a kind, the man said. He had a good many of them, but he said it about each.',
      'The cross is right here. Or there. It depends how one holds it, and there is a stain.',
      'Do not tell the others. What others? The ones who dug all of those holes.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'I dig by night so that nobody sees. I have to have the lamp on, though, or I fall in.',
      },
      {
        when: { weather: ['rain'] },
        line: 'When it rains they fill up. I found a fish in the third one yesterday. That is not treasure. Is it?',
      },
      {
        when: { done: 'eleven-maps' },
        greet: 'Morning, partner!',
        line: 'All eleven of us have breakfast now. We take turns at the hole. It is much deeper with friends.',
      },
    ],
  }),
];

/**
 * How everything on the island hangs together: a page that blew to the bar, a boy whom
 * nobody asked, a table for two, a fish out of the rain and a bell. It ends with the
 * mate, who gives the half of a rod that he has kept, and the half that she sent.
 */
const PORT_OR_STARBOARD: Quest = {
  id: TALE,
  name: 'Port or Starboard',
  kind: 'chain',
  giver: 'stroud',
  needs: { level: 14 },
  soon: 'Come back when you have more sea behind you. I may want something carried, to the front.',
  ask: [
    'You have legs. I mean, that others can see. Would you go to the far half, and ask Mister Crake a thing?',
    'Ask him whether he is sorry yet. Do not say that I asked. Say that you wondered.',
  ],
  replies: [
    { say: 'Are you sorry?', answer: 'I am the captain. I have it done for me.' },
    {
      say: 'It is sixty steps away.',
      answer: 'It is ninety years away. The steps are not what tires one.',
    },
  ],
  no: 'As you like. It has kept this long.',
  off: 'In the FRONT, he will tell you!',
  steps: [
    {
      goal: 'Ask the mate whether he is sorry yet',
      waiting:
        'Out between the ribs, over the fallen mast, and in at the other half. Follow the pipe smoke.',
      task: {
        by: 'talk',
        person: 'crake',
        lines: [
          'Sorry? I have it in writing that I was right! In my log. That is, the page of it blew away.',
          'It went off over the cove, towards the long sandbar. Bring me that, and then we shall see who is sorry.',
        ],
      },
    },
    {
      goal: 'Find the page of the log on Gullwing Bar',
      waiting:
        'What does he want? A page? That man never kept a page in his life. Look on the bar.',
      hints: [
        'The wind carries from here over the cove. What it drops lies on the far side.',
        'The long sandbar in the south. Papers catch on what sticks out of the sand.',
        'By the great ribs of the old wreck, near the east end of Gullwing Bar. Look for a stone.',
      ],
      task: {
        by: 'find',
        label: 'Read the page',
        model: 'keel-log-page',
        reach: 1.8,
        spots: [{ id: 'log-page', ...onHollowkeel(76.6, 47.4), y: SAND, turn: 30 }],
        reads: [
          '"Wind fair. Fog. Said starboard. Captain said port. No light on the rock. Peek is shouting something."',
          'No light on the rock? It has a lighthouse on it. And nobody seems to have asked Peek.',
        ],
      },
    },
    {
      goal: 'Climb the foremast and ask Wilmot Peek',
      waiting: 'Peek? The boy? He is up the mast. He is always up the mast. Did nobody tell him?',
      task: {
        by: 'talk',
        person: 'wilmot',
        lines: [
          'You came UP! Nobody comes up. I saw it, that night! The candle went out, just like that. Pff.',
          'I shouted: the light is out, stop, STOP! But those two were shouting already, and they were louder.',
          'Neither way was right, you see. One had to stop. I have been meaning to mention it.',
        ],
        replies: [
          {
            say: 'Why did you never say?',
            answer: 'They never looked up. And it seemed rude, after.',
          },
          {
            say: 'It was not your fault.',
            answer: 'No. I know. But it is nice when somebody climbs up to say so.',
          },
        ],
      },
    },
    {
      goal: 'Ask Nessa Grout how one gets them to one table',
      waiting:
        'Nessa? In the tavern, behind me. I do not go in. He might be there. He does not go in either.',
      task: {
        by: 'talk',
        person: 'nessa',
        lines: [
          'Both wrong! Oh, that is lovely. That is the first thing they have ever had in common.',
          'That table has been laid for two since the first night. I wipe round the plates. They need a supper on them.',
          'It was his turn to cook, and he was doing rain fish. From the puddle under the cloud. Three would do it.',
        ],
      },
    },
    {
      goal: 'Catch fish at Drizzle End',
      waiting:
        'You are wet. Have you been to that puddle? I used to like what came out of that puddle.',
      task: { by: 'catch', count: 3, area: 'near-isles', habitat: 'drizzle-water' },
    },
    {
      goal: 'Tell Captain Stroud what the boy saw',
      waiting: 'Well?',
      task: {
        by: 'talk',
        person: 'stroud',
        lines: [
          'The light was out. And he called, and I did not hear him, because I was busy being right.',
          'Hm. I cannot go over there. A captain does not simply go over there. But there is the bell.',
          'Ring it, once it is getting dark. Two and two. It means "after you". He will know. He taught it me.',
        ],
        replies: [
          {
            say: 'Will you ring it yourself?',
            answer: 'My arm is not what it was. It is over there, by the barrel.',
          },
          { say: 'Two and two.', answer: 'Yes. Not three. Three is "fire".' },
        ],
      },
    },
    {
      goal: "Ring the ship's bell after dusk, from 18:00",
      waiting: 'Once it is getting dark. One does not say such things in broad daylight.',
      task: {
        by: 'find',
        label: 'Ring two and two',
        reach: 2.2,
        time: ['dusk', 'night'],
        spots: [{ id: 'ships-bell', ...onHollowkeel(SHIPS_BELL.x, SHIPS_BELL.z + 1.2), y: SAND }],
        reads: [
          'Two, and two. It goes out over the cove, and all her green lanterns burn a little higher.',
          'For a while there is nothing. Then, from the other half, somebody knocks on wood. Two, and two.',
        ],
      },
    },
    {
      goal: 'See what the mate has to say to that',
      waiting:
        'He knocked. Did you hear it? Two and two. Go on, go and see. I shall look for my other glove.',
      task: {
        by: 'talk',
        person: 'crake',
        lines: [
          '"After you." She rang "after you". In ninety years I never thought of saying that.',
          'I told her it was dark. She told me it was dark. It is a start. We have a supper to go to.',
          'Take this. It broke when she did. I kept my half, and it seems that she has kept hers.',
        ],
      },
    },
  ],
  prize: { coins: 900, xp: 1_400, rod: 'compromise-rod' },
};

const NOBODYS_IN: Quest = {
  id: 'nobodys-in',
  name: "Nobody's In",
  kind: 'errand',
  giver: 'harrow',
  needs: { level: 8 },
  ask: [
    'Thirteen graves, and not one taken up. Would you ask round? I am told that I come across as keen.',
    'Try the captain, the mate, and the boy up the mast. Only ask. Do not press.',
  ],
  no: 'No matter. They are in no hurry. That is rather the trouble.',
  steps: [
    {
      goal: 'Ask three of the crew about their graves',
      waiting: 'All three are aboard: one in each half, and one at the top.',
      task: {
        by: 'gather',
        parts: [
          {
            id: 'captain',
            goal: 'Ask Captain Stroud',
            task: {
              by: 'talk',
              person: 'stroud',
              lines: [
                'Next to HIM? No. But it is a dry hole, and I have a good many hats. I shall store the hats.',
              ],
            },
          },
          {
            id: 'mate',
            goal: 'Ask Ignatius Crake',
            task: {
              by: 'talk',
              person: 'crake',
              lines: [
                'Has she taken hers? What is in it? Hats? Then I want mine for boots. And deeper than hers.',
              ],
            },
          },
          {
            id: 'boy',
            goal: 'Ask Wilmot Peek',
            task: {
              by: 'talk',
              person: 'wilmot',
              lines: [
                'I can see mine from here. There is a duck living in it. Tell her that the duck is happy!',
              ],
            },
          },
        ],
      },
    },
    {
      goal: 'Tell Moll Harrow what they said',
      task: {
        by: 'talk',
        person: 'harrow',
        lines: [
          'Hats, boots and a duck. Well! That is three in use. I had not hoped for one.',
          'I will put a little plank in for the duck. Here. That is what I had saved for the wreaths.',
        ],
      },
    },
  ],
  prize: { coins: 350, xp: 520 },
};

const ELEVEN_MAPS: Quest = {
  id: 'eleven-maps',
  name: 'Eleven Maps',
  kind: 'errand',
  giver: 'jonty',
  needs: { level: 10 },
  ask: [
    'You look as if you can keep a secret. I have three crosses left, and only two arms.',
    'Dig where the boards stand. Whatever is in there, we go halves.',
  ],
  no: 'You would only have told somebody. Probably me.',
  steps: [
    {
      goal: 'Dig at the three boards',
      waiting: 'By the boards with the crosses on. If there is a hole already, dig next to it.',
      task: {
        by: 'find',
        label: 'Dig',
        reach: 1.9,
        spots: [
          { id: 'dig-a', ...onHollowkeel(72.4, -2.2), y: SAND },
          { id: 'dig-b', ...onHollowkeel(90.6, -4), y: SAND },
          { id: 'dig-c', ...onHollowkeel(76.4, 19.6), y: SAND },
        ],
        reads: [
          'A tin, and another tin, and a third tin. In each lies a map of this beach with a cross on it.',
          'On the back of the last: "Sold: eleven. Reminder: buy more ink."',
        ],
      },
    },
    {
      goal: 'Break it to Jonty Spile',
      waiting: 'And? Is it heavy? It is always heavy, in books.',
      task: {
        by: 'talk',
        person: 'jonty',
        lines: [
          'Eleven. So there are ten others. With the same map. And a spade each. Oh, I have been so lonely!',
          'I shall ask them to breakfast. Here, halves is halves. It is what I had for a shovel.',
        ],
      },
    },
  ],
  prize: { coins: 420, xp: 600 },
};

const NAVIGATION_BY_FISH: Quest = {
  id: 'navigation-by-fish',
  name: 'Navigation by Fish',
  kind: 'errand',
  giver: 'dabney',
  needs: { level: 12 },
  ask: [
    'There is a fish in the cove that always knows where it is. It is always wrong, but it is so SURE.',
    'I want one for the shop window. A Dead Reckoner. People trust a shop that is sure of something.',
  ],
  no: 'I shall point at the sea myself, then. It is only that my arm gets tired.',
  steps: [
    {
      goal: 'Bring Dabney Wrackley a Dead Reckoner',
      waiting:
        'In the cove, between the two halves of the ship and the beach. It will be facing the wrong way.',
      task: {
        by: 'bring',
        person: 'dabney',
        fish: 'dead-reckoner',
        count: 1,
        lines: [
          'Look at it! It is pointing straight at the hats. That is not north, but it is excellent business.',
        ],
      },
    },
  ],
  prize: { coins: 520, xp: 700 },
};

const OPEN_GRAVE = { x: -44.8, z: -50.6 } as const;

/** The secret of the hill: the one grave that nobody asks about. It begins by itself, at night. */
const THIRTEENTH: Quest = {
  id: 'the-thirteenth-grave',
  name: 'The Thirteenth Grave',
  kind: 'riddle',
  giver: 'harrow',
  needs: { level: 15, quests: ['nobodys-in'] },
  starts: {
    ...onHollowkeel(OPEN_GRAVE.x, OPEN_GRAVE.z),
    reach: 1.8,
    time: ['night'],
    sight: { kind: 'lights', ...onHollowkeel(OPEN_GRAVE.x, OPEN_GRAVE.z - 2), y: HILL + 1 },
  },
  ask: [
    'Small green lights stand round the open grave, all seven of them, like people who have come too early.',
    'Twelve graves have a name on them. This one has a pillow in it. The lights go off uphill, and wait.',
  ],
  steps: [
    {
      goal: 'Go where the lights went',
      hidden: true,
      waiting:
        'Lights? Uphill? There is only the chapel up there. It is a boat, but it is very devout.',
      hints: [
        'There is one thing on this hill that is not a grave and not a lamp.',
        'It stands on its end, with its keel to the wind.',
        'The chapel, at the top of the hill. After dark. They do not show themselves by day.',
      ],
      task: {
        by: 'visit',
        ...onHollowkeel(CHAPEL.x + 1.6, CHAPEL.z + 2.4),
        reach: 2.4,
        time: ['night'],
        sight: { kind: 'lights', ...onHollowkeel(CHAPEL.x + 0.8, CHAPEL.z + 1.2), y: HILL + 1.2 },
        reads: [
          'On the inside of the boat, thirteen names are cut. The last is not of the crew: M. HARROW.',
          'Under it, in twelve different hands: "She has done all of ours. Somebody ought to do hers."',
        ],
      },
    },
    {
      goal: 'Say something kind to whoever dug it',
      hidden: true,
      waiting:
        'You are looking at me oddly. Is there earth on my face? There is always earth on my face.',
      hints: [
        'She has dug thirteen. Twelve were for others.',
        'You are asking her this moment.',
        'Moll Harrow, by the open grave. Talk to her.',
      ],
      task: {
        by: 'talk',
        person: 'harrow',
        lines: [
          'So you have seen it. Yes, that one is mine. I like to see that it is aired. I am in no hurry.',
          'They cut my name? With the crew? Well. I have something in my eye. It will be earth.',
          'They gave me these lights for the way home. I know the way home. You take them.',
        ],
      },
    },
  ],
  prize: { coins: 600, xp: 900 },
};

export const KEEL_QUESTS: readonly Quest[] = [
  PORT_OR_STARBOARD,
  NOBODYS_IN,
  ELEVEN_MAPS,
  NAVIGATION_BY_FISH,
  THIRTEENTH,
];

export const KEEL_RODS: readonly Rod[] = [
  {
    id: 'compromise-rod',
    name: 'Compromise Rod',
    description: 'Half of it pulls to port and half to starboard. The fish cannot decide either.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 3_600,
    level: 14,
    stats: { lure: 18, luck: 24, control: 12, calm: 12, strength: 700 },
    gives: { moments: [{ kind: 'wave', every: 4, crosses: 1.6, seconds: 0.9, carries: 0.16 }] },
  },
  // On Dabney's counter, under a cloth, with a second cloth over that.
  {
    id: 'last-round-rod',
    name: 'Last Round',
    description: 'The smallest gun of the Compromise. It was fired at nobody, by both sides.',
    path: 'sidegrade',
    soldIn: 'near-isles',
    price: 22_000,
    level: 22,
    // It hits harder than anything near it, and it is a gun: the bar is no wider for it.
    stats: { lure: 34, luck: 58, control: 6, calm: 18, strength: 3_200 },
    gives: { moments: [{ kind: 'charge', holds: 3.5, seconds: 2.1, burns: 3 }] },
    effect: { kind: 'embers', colors: [0xffe9a0, 0xf08a3c, 0x8f3a34], rate: 2, burst: 8 },
  },
  // In the locker of the hold, behind five fingers that want something each.
  {
    id: 'old-hand-rod',
    name: 'Old Hand',
    description: 'He went down with the ship and has not stopped fishing. He would like company.',
    path: 'sidegrade',
    soldIn: 'near-isles',
    price: 120_000,
    level: 40,
    stats: { lure: 52, luck: 110, control: 26, calm: 26, strength: 6_000 },
    gives: {
      moments: [{ kind: 'hand', holds: 3, seconds: 1.2, stops: 0.8 }],
      hand: { chance: 0.1, most: 3, who: 'The Old Hand', ship: { clean: 3, looks: 2 } },
    },
    effect: { kind: 'bubbles', colors: [0xeafff4, 0x8fe3cf, 0x2b7f92], rate: 4, burst: 16 },
  },
  // Nobody sells it and nobody asks for it: the third Grogbelly gives it up.
  {
    id: 'last-straw-rod',
    name: 'The Last Straw',
    description: 'A Grogbelly has drunk through it for ninety years. It leaks something nice.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 34_000,
    level: 30,
    earn: { by: 'species', fish: 'grogbelly', catches: 3, level: 30 },
    // A steady hand and nothing more, until something comes up in a glass.
    stats: { lure: 44, luck: 78, control: 24, calm: 20, strength: 3_000 },
    gives: { drinks: { chance: 0.14, of: FROM_THE_STRAW } },
    effect: { kind: 'bubbles', colors: [0xffffff, 0xffb0c8, 0x8fe3cf], rate: 3, burst: 10 },
  },
];

export const KEEL_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'captains-log',
    island: 'hollowkeel',
    name: "The captain's log",
    hint: 'She keeps her half tidy, and her opinions behind the guns.',
    label: 'Read the log',
    ...onHollowkeel(-18.8, -15.2),
    y: HOLD,
    reach: 1.6,
    lines: [
      'A book, wrapped in oilcloth, with a ribbon at the last page. "Wind fair. Mate wrong."',
      'So is the page before it, and all the pages before that. The bait has been used for a bookmark.',
    ],
    prize: { coins: 110, xp: 130, bait: { id: 'lugworm', count: 10 } },
  },
  {
    id: 'mates-log',
    island: 'hollowkeel',
    name: "The mate's log",
    hint: 'He sleeps in the front, and writes in bed.',
    label: 'Look in the bunk',
    ...onHollowkeel(22.4, -15.4),
    y: HOLD,
    reach: 1.6,
    lines: [
      'Under the blanket is a book with a page torn out. "Wind fair. Captain wrong."',
      'Further on, very small: "She was right about the soup." It has been crossed out, but not hard.',
    ],
    prize: { coins: 110, xp: 130, bait: { id: 'lugworm', count: 10 } },
  },
  {
    id: 'slate-of-thirteen',
    island: 'hollowkeel',
    name: 'The slate of thirteen',
    hint: 'What a crew owes is written where they drink.',
    label: 'Read the slate',
    ...inRoom('last-orders', SLATE.x, SLATE.z + 0.9),
    y: KEEL_FLOOR,
    reach: 1.4,
    lines: [
      'Twelve names, and ninety years of strokes behind each. Nobody has ever wiped off a single one.',
      'There is a thirteenth line without a name, and no strokes. "On the house", it says. "For whoever reads this."',
    ],
    prize: { coins: 140, xp: 150 },
  },
  {
    id: 'ninety-years-of-gulls',
    island: 'hollowkeel',
    name: 'Ninety years of gulls',
    hint: 'Whoever looks out all day has to write it down somewhere.',
    label: 'Look through the glass',
    ...inRoom('crows-nest', NEST_GLASS.x - 0.7, NEST_GLASS.z + 0.2),
    y: KEEL_FLOOR,
    reach: 1.3,
    lines: [
      'It is pointed at the burnt-down candle, and has rusted fast that way. He has been watching for a light.',
      'Scratched into the brass, very neatly: "Ships: 1. Gulls: 401,226."',
    ],
    prize: { coins: 140, xp: 150 },
  },
];

/** Before Dabney's counter, where fish are bought and his clothes are tried on. */
export const DABNEYS_COUNTER = onHollowkeel(SHOP_AT.x + 3.5, SHOP_AT.z + 1.9);
export const DABNEYS_MIRROR = onHollowkeel(SHOP_AT.x + 6.4, SHOP_AT.z - 1.5);
