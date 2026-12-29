import { LAMP_ROUND } from '../lamps.ts';
import { at } from '../maps/quayPlaces.ts';
import { LAWN, SAND } from '../maps/rows.ts';
import type { Bobber, HiddenPlace, Quest, Title, Townsperson } from '../types.ts';
import { inRoom } from './index.ts';
import { GRATING, LOW_DOOR, LOW_LIGHTS, OWN_HOOK, QUAY_FLOOR } from './quayInsides.ts';
import { KEEPERS, SHOP_FLOOR } from './quayShops.ts';

/** The lamplighter of Lanternquay, and the woman who keeps what the sea has lost. */
export const QUAY_FOLK: readonly Townsperson[] = [
  {
    id: 'odette',
    name: 'Odette Selvedge',
    role: 'Dressmaker',
    area: 'lanternquay',
    // Behind the counter of the Last Peg.
    ...inRoom(KEEPERS.peg.room, KEEPERS.peg.x, KEEPERS.peg.z),
    y: SHOP_FLOOR,
    turn: 0,
    reach: 2.1,
    pose: 'works',
    greeting: 'You may look.',
    lines: [
      'The glass is behind the curtain. Try on whatever you like. It has never laughed.',
      'What is yours is yours. Come in and change as often as you please. I only charge the first time.',
      'People ask how the fitting room fits in here. It does not. I have never mentioned it to the landlord.',
      'This is the finest shop on this sea. There is one peg left. I am waiting for a hat that deserves it.',
      "The keeper at the aquarium sells a wardrobe for one's own hall. It is good. It has no curtain.",
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Drip on the mat.',
        line: 'Wet people buy hats. I have never once done anything about the leak over the door.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I sew the buttons that people do not know they are going to lose.',
      },
    ],
  },
  {
    id: 'corliss',
    name: 'Corliss Ferrule',
    role: 'Rod seller',
    area: 'lanternquay',
    // Behind the desk of the tackle shop.
    ...inRoom(KEEPERS.rods.room, KEEPERS.rods.x, KEEPERS.rods.z),
    y: SHOP_FLOOR,
    turn: 0,
    reach: 2.1,
    greeting: 'Go on. Pick it up.',
    lines: [
      'The two on the stands are mine to sell. Those along the wall are from other shops. I only look.',
      'A rod is a stick that has been listened to. Gideon does the listening, out in the yard.',
      'Rods, bait, floats and bags. For fish you want the stall across the quay. I sell to the hopeful.',
      'The one under my arm is not for sale. It is not very good, either. It was the first.',
    ],
    says: [
      {
        when: { rod: 'quayside-rod' },
        greet: 'That one suits you.',
        line: 'I had the Quayside in the window for a week before you came. I told everybody that it was taken.',
      },
      {
        when: { weather: ['storm'] },
        line: 'Not a day for it. They will all be in tomorrow, for a new one.',
      },
    ],
  },
  {
    id: 'amos',
    name: 'Amos Gutteridge',
    role: 'Lamplighter',
    area: 'lanternquay',
    // By his barrow, a step off the market street.
    ...at.barrow(-2, 0.1),
    y: LAWN,
    turn: 25,
    reach: 2.1,
    greeting: 'Got a light?',
    lines: [
      'The nine old lamps want a flame carried to them. The rest light themselves. I do not trust the rest.',
      'Take the pole off my barrow, any hour you like. Every lamp gives the flame its breath back.',
      'With all nine alight the fish round the island come up to look, and everybody has the good of it.',
      'My knees did it for forty years. Now I count, and other people have the knees.',
    ],
    after: {
      quest: LOW_LIGHTS,
      line: 'I sat by the grating last night. I could hear it lapping. Thank you for going down.',
    },
    says: [
      {
        when: { done: 'a-lamp-for-the-late', days: 2 },
        line: 'Somebody was under the one on the quay last night. I did not look who. It is not that sort of lamp.',
      },
      {
        when: { rod: 'lamplighter-rod' },
        greet: 'There goes my pole.',
        line: 'You carry it well. It always pulled to the left a little, by the third lamp. So did I.',
      },
      {
        when: { time: ['dusk'] },
        greet: 'Now. Now we begin.',
        line: 'This is the minute I like. The sky goes out, the lamps come on, and for one breath nobody is in charge.',
      },
      {
        when: { time: ['day'] },
        line: 'Which of the lamps do you like best? You have to have one. Everybody has one.',
        replies: [
          {
            say: 'The one at the far end.',
            answer: 'They all say that. It is the worst one to get to. I think that is why.',
          },
          { say: 'They are all the same.', answer: 'So are the stars, if you are in a hurry.' },
          { say: 'I am not a lamp person.', answer: 'You will be. It comes on at about dusk.' },
        ],
        off: 'The third one heard that!',
      },
      {
        when: { time: ['night'] },
        line: 'Wick, in the Fen, does a whole village and never sits down. I wrote to ask how. "I start again," it said.',
      },
      {
        when: { hunt: 'here', which: 'long-lantern' },
        line: 'A whole row of lights is going round my island, and nobody lit them, and nobody asked me.',
      },
      { when: { weather: ['rain'] }, greet: 'Look sharp on the corners.' },
    ],
  },
  {
    id: 'cordelia',
    name: 'Cordelia Trove',
    role: 'Lost property',
    area: 'lanternquay',
    // Behind her counter.
    ...inRoom('lost-property', -2.6, -2.1),
    y: QUAY_FLOOR,
    turn: 0,
    reach: 2.6,
    greeting: 'Can you describe it?',
    lines: [
      'Whatever the sea loses comes here in the end. It is all labelled. It is all waiting.',
      'Boots come in singly. The other one always turns up the day after somebody gives up.',
      'The egg came in on a Tuesday. We do not turn it, and we do not discuss it.',
      'Nobody is to touch the shelf in the loft. Those are not lost yet.',
    ],
    after: {
      quest: 'unclaimed',
      line: 'Three gone home in one day. I have had to dust the gaps.',
    },
    says: [
      {
        when: { met: 'long' },
        greet: 'Ah. I had you on the shelf.',
        line: 'After a week I write out a label. I had got as far as "Angler, one, no handle".',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: 'You have lost {n} fish, and not one of them has been handed in. I do call that thoughtless of them.',
      },
      {
        when: { done: 'what-the-wind-had' },
        line: 'Dorcas Mangle has written to me about a fifth thing off her line. I have put out a hook for it.',
      },
      {
        when: { been: 'raftmarket' },
        line: 'Juno Truck tells me that nothing on those rafts was ever mine. I had not asked.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        line: 'One good blow, and by Friday I am out of string for the labels.',
      },
    ],
  },
];

/** The tops of the three lamps over the low door, from left to right as one stands before it. */
const doorLamps = [-0.72, 0, 0.72].map((along, i) => ({
  id: ['from-the-stair', 'from-the-fen', 'from-the-mountain'][i] as string,
  x: LOW_DOOR.x + along,
  y: LAWN + (i === 1 ? 2.3 : 2.12),
  z: LOW_DOOR.z + 1.42,
  turn: LOW_DOOR.turn,
}));

export const QUAY_QUESTS: readonly Quest[] = [
  {
    id: 'nine-lamps',
    name: 'Nine Lamps',
    kind: 'errand',
    giver: 'amos',
    needs: { level: 4 },
    ask: [
      'You have two good knees. I can hear them from here. Do me a round.',
      'Nine old lamps, about the whole island. Take the pole, and carry the flame from one to the next.',
      'Dawdle and it goes out. Get to a lamp in time and it has its breath back. In rain, look sharp.',
    ],
    steps: [
      {
        goal: 'Light the nine old lamps in one round',
        waiting: 'The pole is on the barrow. Begin where you like, but all nine on the one flame.',
        task: { by: 'lamps' },
      },
      {
        goal: 'Tell Amos Gutteridge',
        task: {
          by: 'talk',
          person: 'amos',
          lines: [
            'I know. I counted them from here. That one at the far end always comes last, and always comes.',
            'There is a wage in it, whenever you feel like it. And the fish bite sooner for as long as they burn.',
          ],
        },
      },
    ],
    prize: { coins: 180, xp: 220, bait: { id: 'lugworm', count: 10 } },
  },
  {
    id: 'unclaimed',
    name: 'Unclaimed',
    kind: 'errand',
    giver: 'cordelia',
    needs: { level: 4 },
    ask: [
      'Three things on this shelf belong to people who live within sight of the door. Nobody has asked.',
      'People do not. They say it was only an old hat, and look at the sea. Take them round for me.',
      'A toy boat, a tin cock off a roof, and a parasol. It is all on the labels. Do be tactful.',
    ],
    steps: [
      {
        goal: 'Take the toy boat to Pip by the pond',
        waiting: 'Pip is the small one by the pond. It says PIP on the hull. In crayon.',
        task: {
          by: 'talk',
          person: 'pip',
          lines: [
            'The Unsinkable! She sank! I never told anybody. Did she go all the way round the world?',
            'I am going to put her in again right now. She has been practising.',
          ],
        },
      },
      {
        goal: 'Take the tin cock to Gideon Burr',
        waiting:
          'The woodcutter, in his yard beside the tackle shop. The roof of his cottage has looked surprised since autumn.',
        task: {
          by: 'talk',
          person: 'gideon',
          lines: [
            'That came off in the big wind. I told people I had taken it down.',
            'Up it goes. Now I shall know which way the weather is wrong.',
          ],
        },
      },
      {
        goal: 'Take the parasol to Nell on the beach',
        waiting:
          'Nell, on the long beach. She finds things all day long. She will not like being found out.',
        task: {
          by: 'talk',
          person: 'nell',
          lines: [
            'My own parasol. I have combed this beach for that for two years. She had it on a SHELF?',
            'Say nothing. I shall put it up, and we shall say that I found it.',
          ],
        },
      },
      {
        goal: 'Tell Cordelia Trove they are home',
        task: {
          by: 'talk',
          person: 'cordelia',
          lines: [
            'All three? And did anybody cry? No. Good. They usually do it later, round the back.',
            "Here is the finder's fee. It has been here since before me. Nobody had claimed that, either.",
          ],
        },
      },
    ],
    prize: { coins: 260, xp: 300, bait: { id: 'shore-shrimp', count: 15 } },
    leaves: [
      { id: 'toy-boat', model: 'toy-boat', ...at.pond(-1.2, -1.2), y: 0, turn: 70 },
      { id: 'tin-cock', model: 'tin-cock', ...at.woodcutter(1.8), y: LAWN + 4.25, turn: 20 },
      { id: 'parasol', model: 'nells-parasol', ...at.beach(1.7, -49), y: SAND, turn: 0 },
    ],
  },
  {
    // From its fifth step on the low door is open, and from its last the lamps below burn (`quayInsides.ts`).
    id: LOW_LIGHTS,
    name: 'Three Lights Down',
    kind: 'chain',
    giver: 'amos',
    needs: { level: 60, quests: ['nine-lamps'], visited: 'emberjaw-caldera' },
    soon: 'That low iron door? Not yet. It wants light from farther off than you have been. A good deal farther.',
    ask: [
      'You have been asking about that door since you came. I saw you looking. Everybody looks.',
      'It was the first thing they taught me and the last thing I may tell: it opens to three lights not our own.',
      'One off the great stair. One out of the marsh. One from the mountain. Hang them, and it has to let you by.',
    ],
    steps: [
      {
        goal: 'Ask Keeper Ilo for a light off the stair',
        waiting: 'Ilo, at the top of Coral Steps. Go gently. Everybody whispers up there.',
        task: {
          by: 'talk',
          person: 'ilo',
          lines: [
            'For the low door? Then somebody still counts the lamps. Hold the jar under the spout, and wait.',
            'That is this morning, off the highest pool. It keeps, if you do not shake it.',
          ],
        },
      },
      {
        goal: 'Ask Wick for a light out of the marsh',
        waiting: 'In Mistmere, by the water. You will not find it by its lamp. It has so many.',
        task: {
          by: 'talk',
          person: 'wick',
          lines: [
            'A light to take AWAY? They mostly come here to stay. Let me ask them.',
            'This one says it has never been anywhere. Be kind to it. It goes green when it is shy.',
          ],
        },
      },
      {
        goal: 'Ask Ysolt for a light from the mountain',
        waiting: 'Ysolt Hammerlow, at the forge on the Caldera. Mind your sleeves.',
        task: {
          by: 'talk',
          person: 'ysolt',
          lines: [
            'One ember. He breathed on that himself, last night, so it will not go out before you do.',
            'Carry it in the iron cup. Not in your pocket. I say it because of the last one who came.',
          ],
        },
      },
      {
        goal: 'Hang the three lights over the low door',
        waiting:
          'Over the door, behind the market. There are three hooks. They have been empty since my master.',
        task: {
          by: 'find',
          label: 'Hang a light',
          leaves: 'door-light',
          reach: 2.2,
          spots: doorLamps,
          reads: [
            'Morning, marsh and mountain, side by side. Something behind the iron slides back by itself.',
            'It smells of lamp oil down there, and of tide. All the light in the gutters runs in under the door.',
          ],
        },
      },
      {
        goal: 'Land a fish from the light under the town',
        waiting:
          'There was a harbour here before there was a lane. They built the lane on it. Go and see what fell through.',
        task: { by: 'catch', count: 1, area: 'low-harbour' },
      },
      {
        goal: 'Hang a lamp of your own among the others',
        waiting:
          'Up the old steps, through the arch with a lamp over it. There is a hook. There always is.',
        task: {
          by: 'find',
          label: 'Hang up your lamp',
          leaves: 'own-lamp',
          reach: 1.8,
          spots: [
            { id: 'own-hook', ...inRoom('wall-of-lamps', OWN_HOOK.x, OWN_HOOK.z), y: QUAY_FLOOR },
          ],
          reads: [
            'Everybody who ever lit this town has left a lamp here, on the last evening. All of them are out.',
            'You hang up yours. It catches. Then the one beside it does. Then, all along the wall, the rest.',
          ],
        },
      },
      {
        goal: 'Tell Amos what is down there',
        task: {
          by: 'talk',
          person: 'amos',
          lines: [
            "All of them? Lit? Was there one with a dent in it, and half a biscuit in the top? That is my master's.",
            'My hook is the one by the door. I shall want it one day. Not this week. There are lamps to do.',
          ],
        },
      },
    ],
    prize: { coins: 9_000, xp: 9_000 },
  },
];

/** For whoever has hung up their lamp below. */
export const QUAY_BOBBERS: readonly Bobber[] = [
  {
    id: 'drowned-lamp',
    name: 'Drowned Lamp',
    description: 'It has been under for a hundred years, and will not hear of going out.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: LOW_LIGHTS },
  },
];

/** What nothing points to on Lanternquay, out of doors and in (`hidden.ts`). */
export const QUAY_HIDDEN: readonly HiddenPlace[] = [
  {
    // All that Lanternquay has to say of the eight: somebody asked, and somebody promised.
    id: 'keep-it-burning',
    island: 'lanternquay',
    name: 'Keep it burning',
    hint: 'The frame round the great lamp is older than the lamp.',
    label: 'Look up at the frame',
    ...inRoom('lamp-room', 0.3, 3.1),
    y: QUAY_FLOOR,
    reach: 1.3,
    lines: [
      'Cut into the beam, higher than any ladder on this island, each letter as long as your arm:',
      'KEEP IT BURNING. Under it, small and in another hand: "We will."',
    ],
    prize: { coins: 40, xp: 120 },
  },
  {
    id: 'the-rail',
    island: 'lanternquay',
    name: 'The long rail',
    hint: '112 steps up. Nobody said how one goes down.',
    label: 'Sit on the rail',
    ...inRoom('lamp-room', 2.6, -3.2),
    y: QUAY_FLOOR,
    reach: 0.9,
    leads: inRoom('keepers-room', 1.2, 1.2),
    lines: [
      'One hundred and twelve steps, eleven turns, one brass knob at the bottom.',
      'Morwen Hale does not look up. "Everybody does it once," she has written on the wall. "Mind the knob."',
    ],
  },
  {
    id: 'back-in-five',
    island: 'lanternquay',
    name: 'Back in five',
    hint: 'The harbourmaster is back in five. So says the card.',
    label: 'Knock at the shutter',
    ...at.harbourmaster(-0.5, 2.55),
    y: LAWN,
    reach: 1.4,
    hours: { from: 17, to: 18.5, else: 'A card in the window: "BACK IN FIVE." The ink has faded.' },
    shows: { model: 'harbour-hand', ...at.harbourmaster(-0.5), y: LAWN, turn: 0 },
    lines: [
      "It is five o'clock. The shutter goes up a hand's breadth, and a hand puts out a cup of tea.",
      '"Harbour dues for one, standing: none. Evening too fine." It is stamped twice. The shutter comes down.',
    ],
    prize: { coins: 90, xp: 60 },
  },
  {
    id: 'not-lost-yet',
    island: 'lanternquay',
    name: 'Not lost yet',
    hint: 'The warehouse has a shelf for what nobody misses. So far.',
    label: 'Read the labels',
    ...inRoom('lost-property', 5, -3.1),
    y: 2.4,
    reach: 1.7,
    lines: [
      'A tidy shelf. "Kettle, Tuesday." "Left glove, G. Burr, first frost." "Temper, P. Sallow, any day now."',
      'On the last hook is a rod like yours. The label has your name on it, and tomorrow, crossed out.',
    ],
    prize: { coins: 60, xp: 80 },
  },
  {
    id: 'uncounted-lamp',
    island: 'lanternquay',
    name: 'The uncounted lamp',
    hint: 'He counts nine. Count again, from as high up as you can get.',
    label: 'Clear the ivy away',
    x: LAMP_ROUND.tenth.x,
    y: LAWN,
    z: LAMP_ROUND.tenth.z,
    reach: 1.8,
    lines: [
      'Another old lamp, quite grown over. There is oil in it still. Nobody has told Amos.',
      'From now on it is on your round, if you like. It pays a little more, because nobody is supposed to know.',
    ],
    prize: { coins: 120, xp: 150 },
  },
  {
    id: 'petras-boots',
    island: 'lanternquay',
    name: 'Under the grating',
    hint: 'What has Petra been standing on, all these years?',
    label: 'Look up through the bars',
    ...inRoom('under-lane', GRATING.x, GRATING.z),
    y: QUAY_FLOOR,
    reach: 1.4,
    lines: [
      "Boots. Petra Sallow's boots. And under the left one, seen from here as plain as day, a gold coin.",
      '"I know," says Petra, quite quietly, to nobody in the lane. "It is a good spot."',
    ],
    prize: { coins: 1_000, xp: 500 },
  },
];

export const QUAY_TITLES: readonly Title[] = [
  { id: 'by-the-rail', name: 'Came by the Rail', earn: { by: 'places', ids: ['the-rail'] } },
  { id: 'quick-flame', name: 'Quick Flame', earn: { by: 'lamps', swift: true } },
  {
    id: 'knows-the-harbour',
    name: 'Knows the Harbour',
    earn: { by: 'places', ids: QUAY_HIDDEN.map(({ id }) => id) },
  },
  {
    id: 'keeps-the-dusk',
    name: 'Keeps the Dusk',
    earn: { by: 'page', area: 'low-harbour' },
  },
  { id: 'last-lamplighter', name: 'Lit Them All', earn: { by: 'quest', quest: LOW_LIGHTS } },
];

/** The spyglass on the gallery, which looks out over the real harbour. */
export const SPYGLASS = { ...inRoom('lamp-room', 3.1, 2.7), reach: 1.7 } as const;
