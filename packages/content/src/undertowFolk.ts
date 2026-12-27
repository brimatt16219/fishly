import { inRoom } from './insides/index.ts';
import { PLUG_BED, PLUG_DRAIN, PLUG_MIDDLE } from './insides/plugholeInsides.ts';
import { REHEARSAL_FLOOR } from './insides/rehearsalInside.ts';
import { FLEET_FLOOR } from './insides/uprightFleet.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from './types.ts';

/**
 * Who has to do with the places round the Sunken Choir (task 5.26): the woman who minds a
 * plug that she has never seen, and the one singer whom nobody has sent for yet. Nobody is
 * in the Upright Fleet. What there is to know of it stands in a log that lies open there.
 */
const area = 'lanternquay' as const;
const PLUG = 'whoever-had-it-out';
const TUNE = 'four-notes-and-stop';
const FLEET = 'all-hands-to-the-windows';

export const UNDERTOW_FOLK: readonly Townsperson[] = [
  {
    id: 'odile-bung',
    name: 'Odile Bung',
    role: 'Minds the plug',
    area,
    ...inRoom('plughole-bowl', -3.6, 4.6),
    y: PLUG_MIDDLE,
    turn: 20,
    reach: 2.3,
    greeting: 'Did YOU have it out?',
    lines: [
      'A whole city stood here. Then it went down, and it left a hole, and the sea has been falling in ever since.',
      'Cast into the wall. Right into it! They come down with the water, and they are very surprised to meet a hook.',
      'What lives at the top never sees the bottom. What lives at the bottom has seen everything go by.',
      'Every fish out of the wall is a weight off the chain, and up it comes, by a link. Six links, and one can pull.',
      'When the plug is out the last stair is dry for four minutes. Then it goes back in. By itself. I do not ask.',
    ],
    after: {
      quest: PLUG,
      line: 'I have crossed out "Culprit" on my list and written "Colleague". It took me a while to spell.',
    },
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'MORE of it!',
        line: 'In a storm it comes down twice as thick. Something big gargles in it. I put my fingers in my ears.',
      },
      {
        when: { friend: true },
        line: 'Two rods, and the chain comes up twice as fast. I have asked for a second rod for years. In writing.',
      },
    ],
  },
  {
    id: 'crispin-breve',
    name: 'Crispin Breve',
    role: 'The understudy',
    area,
    ...inRoom('choir-rehearsal', 5.6, 4),
    y: REHEARSAL_FLOOR,
    turn: 210,
    reach: 2.3,
    greeting: 'Is it time? No? No.',
    lines: [
      'I know every part up there. All four. If one of them should ever have a cold, I am ready.',
      'They are made of stone. They do not get colds. I have thought about that a good deal.',
      'Strike a pipe and the pool answers. Four notes. Play them back to it, and that voice is loud for you.',
      'For YOU, mind. The next person at the pipes has a tune of their own. One cannot rehearse for another.',
      'There is a sixth sense in this room, and it is that somebody has scratched the wall by the window.',
    ],
    after: {
      quest: TUNE,
      line: 'Up there they have a third voice now, I hear. And I? I have an audience. I would not change.',
    },
    says: [
      {
        when: { done: 'the-missing-note' },
        line: 'The missing note? You found it? They could have asked. I have had one in my pocket all along.',
      },
      {
        when: { friend: true },
        line: 'A duet! Do not look at each other. That is how people start to laugh.',
      },
    ],
  },
];

export const UNDERTOW_QUESTS: readonly Quest[] = [
  {
    id: PLUG,
    name: 'Whoever Had It Out',
    kind: 'errand',
    giver: 'odile-bung',
    ask: [
      'Somebody pulled the plug. The FIRST time, when the city went. I have been on the case for eleven years.',
      'I must see it done. Bring the chain up, pull, go down, and look for a name. They always leave names.',
    ],
    replies: [
      {
        say: 'How do I bring it up?',
        answer:
          'Fish! In the wall. A link for each. Whoever else is fishing here is helping you, whether they like it or not.',
      },
      {
        say: 'And if it goes back in?',
        answer:
          'Then you will be put out on the landing, damp and unharmed. It is a very well-mannered hole.',
      },
    ],
    no: 'Then you are still a suspect. It is nothing personal. I am one too.',
    steps: [
      {
        goal: 'Land 2 fish out of the wall, off the middle landing',
        waiting:
          'Stand at the edge of the middle landing, where Odile Bung is, and cast at the wall.',
        task: { by: 'catch', count: 2, area: 'undertow', habitat: 'falls-middle' },
      },
      {
        goal: 'Pull the plug',
        waiting:
          'Six links have to come up first, one for each fish. Then the ring, beside the lamp on this landing.',
        task: { by: 'act', act: 'plug', count: 1 },
      },
      {
        goal: 'Read what is written round the drain',
        waiting:
          'Down the last stair, on the lowest landing. It is dry only while the plug is out.',
        task: {
          by: 'visit',
          ...inRoom('plughole-bed', PLUG_DRAIN.x, PLUG_DRAIN.z),
          reach: 2.6,
          reads: [
            'There is a ring of letters round the drain, worn thin by everything that ever went over them.',
            '"Please replace after use." And under it, smaller, with a different tool: "I did. It leaks. O. B."',
          ],
        },
      },
      {
        goal: 'Tell Odile Bung what it says',
        task: {
          by: 'talk',
          person: 'odile-bung',
          lines: [
            'O. B. Hm. O. B. That could be anybody. Otto Brine. Olive Barge. Odile Bu. Oh.',
            'It was my grandmother. I have her name. And her nose, they say. And her job, it seems.',
            'So it was never pulled at all. It LEAKS. That is no crime, that is plumbing! Take this. Tell everybody!',
          ],
        },
      },
    ],
    prize: { coins: 9000, xp: 9500, bait: { id: 'silver-minnow', count: 16 } },
  },
  {
    id: TUNE,
    name: 'Four Notes and Stop',
    kind: 'errand',
    giver: 'crispin-breve',
    ask: [
      'You have ears! Two! I have sung to this pool for so long that I cannot tell which of us is in tune.',
      'Play with it. I shall stand here and listen with my eyes shut, like a person who has paid.',
    ],
    replies: [
      {
        say: 'I cannot play anything.',
        answer:
          'Three pipes, and it shows you which. I have seen a crab do it. It was a good crab.',
      },
      {
        say: 'What if I get it wrong?',
        answer: 'Then it plays it again. It has nowhere to be. I have nowhere to be either.',
      },
    ],
    no: 'Of course. It is only that there are so few of us who are not made of stone.',
    steps: [
      {
        goal: 'Play a tune back to the pool, twice',
        waiting:
          'Strike a pipe. The pool plays four notes, and lights the pipes as it goes. Then you.',
        task: { by: 'act', act: 'tune', count: 2 },
      },
      {
        goal: 'Land a fish while the high voice is loud',
        waiting: 'Begin with the smallest pipe, play its tune back, and cast while it sings.',
        task: { by: 'catch', count: 1, area: 'undertow', habitat: 'rehearsal-high' },
      },
      {
        goal: 'Ask Crispin Breve how it was',
        task: {
          by: 'talk',
          person: 'crispin-breve',
          lines: [
            'The second note was early. The third was late. Between them they were exactly on time.',
            'Nobody has ever played for me before. They say: "You know it already, Crispin. Why hear it?"',
            'Here. It was meant for my first night. I have decided that this was it.',
          ],
        },
      },
    ],
    prize: { coins: 9500, xp: 10000, bait: { id: 'glow-grub', count: 18 } },
  },
  {
    id: FLEET,
    name: 'All Hands to the Windows',
    kind: 'errand',
    giver: 'keel',
    ask: [
      'You will have seen the chain at the end of the dock. What hangs on it is not a boat. It is three.',
      'They stand on their sterns, lamps lit, nobody aboard. I buy from everybody. So whom do I miss?',
    ],
    replies: [
      {
        say: 'Are there ghosts?',
        answer:
          'I asked that too. No. It is only empty. There is a log on the landing in the middle. Read that.',
      },
      {
        say: 'Why me?',
        answer: 'You have a suit, two good knees, and an honest face. I have one of the three.',
      },
    ],
    no: 'Quite right. I have not been down either. I say that it is my knee.',
    steps: [
      {
        goal: 'Read the log of the Upright Fleet',
        waiting:
          'Down the chain, on the side of the Dry Dock across from me, and over the rope walk.',
        task: {
          by: 'visit',
          ...inRoom('upright-fleet', 2.6, 6.6),
          reach: 2.6,
          reads: [
            '"Day 1. Went down stern first. Nobody hurt. Cook says that the soup is now on the wall."',
            '"Day 3. All hands walk home along the bottom. We leave the lamps lit. It is not the ships we are cross with."',
            '"To whoever comes: haul them level, with the same window at all three. They would so like to be dressed."',
          ],
        },
      },
      {
        goal: 'Haul the three ships level',
        waiting:
          'Each capstan brings the next window down to the water. Have the same one at all three.',
        task: { by: 'act', act: 'dress', count: 1 },
      },
      {
        goal: 'Land a fish while their flags are up',
        waiting: 'Three minutes, and then they swing. If they have, haul them level once more.',
        task: { by: 'catch', count: 1, area: 'undertow', habitat: 'dressed-fleet' },
      },
      {
        goal: 'Tell Drusilla Keel who is down there',
        task: {
          by: 'talk',
          person: 'keel',
          lines: [
            'All of them walked home? Along the BOTTOM? That is two hundred miles. In those boots.',
            'And they left the lamps on. That is no wreck, then. That is three ships that are waiting up.',
            'I shall go down on Sunday and trim the wicks. My knee is better. This is for yours.',
          ],
        },
      },
    ],
    prize: { coins: 10000, xp: 10500, bait: { id: 'eel-strip', count: 18 } },
  },
];

export const UNDERTOW_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'what-went-down-it',
    island: 'plughole',
    name: 'What went down it',
    hint: 'All that was ever lost in a bath, where it is seldom dry.',
    label: 'Look among the lost',
    ...inRoom('plughole-bed', -8.4, -1.6),
    y: PLUG_BED,
    reach: 1.9,
    lines: [
      'Eleven rings, a set of teeth, and a small lead soldier who has kept his post the whole time.',
      'He presents arms. Under his boots is a purse with somebody\'s name on it. It says: "Finder".',
    ],
    prize: { coins: 5000, xp: 5200, bait: { id: 'silver-minnow', count: 12 } },
  },
  {
    id: 'stood-in-the-corner',
    island: 'sunken-choir',
    name: 'Stood in the corner',
    hint: 'Somebody stood in a corner of the Rehearsal with a nail.',
    label: 'Look at the scratches',
    ...inRoom('choir-rehearsal', 9.6, -4.4),
    y: REHEARSAL_FLOOR,
    reach: 1.9,
    lines: [
      'Five strokes, some short and some tall, like pipes: high, low, high, middle, low.',
      'And under them, very small: "It ALWAYS says four. Ask it five."',
    ],
    prize: { coins: 5000, xp: 5200, bait: { id: 'glow-grub', count: 14 } },
  },
  {
    id: 'the-cooks-soup',
    island: 'sunken-choir',
    name: 'The soup of day 1',
    hint: 'Packed for the long walk home, and left at the far ship.',
    label: 'Open the sea chest',
    ...inRoom('upright-fleet', 23.4, 5.6),
    y: FLEET_FLOOR,
    reach: 2,
    lines: [
      'Forty pairs of dry socks, and a note: "For the walk. You will be sorry if you forget these."',
      "They forgot these. In the last pair is the pay of a ship's boy who never came back for it.",
    ],
    prize: { coins: 5200, xp: 5400, bait: { id: 'eel-strip', count: 14 } },
  },
];

export const UNDERTOW_TITLES: readonly Title[] = [
  { id: 'plugs-colleague', name: "the Plug's Colleague", earn: { by: 'quest', quest: PLUG } },
  { id: 'understudys-audience', name: 'the Audience', earn: { by: 'quest', quest: TUNE } },
  { id: 'upright', name: 'the Upright', earn: { by: 'quest', quest: FLEET } },
];
