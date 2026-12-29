import { emberjaw } from './caldera.ts';
import { JAW } from './maps/emberjawCaldera.ts';
import { SAND } from './maps/rows.ts';
import { OPEN_PALM, PALM } from './places/openPalm.ts';
import type { HiddenPlace, Puzzle, Quest, Title } from './types.ts';

const { sea: palm } = OPEN_PALM;

/** A spot on the Caldera by its place as the island's file writes it. `turn` 0 faces the first camera's bottom edge. */
const spot = <T extends object>(x: number, z: number, rest: T, turn?: number) => ({
  ...rest,
  ...emberjaw(x, z),
  ...(turn !== undefined && { turn: turn + 45 }),
});

/** Where his pillow has a gap under it, before the bowl of the shrine. */
const PILLOW = { x: 2.2, z: -33.4 } as const;
/** Beside the last finger of the hand to the west, where the blue thread comes out. */
const HAND = { x: -14.5, z: 36.7 } as const;

/** The six teeth that Posy never gets round to: the middle of the face of each, and how far it is turned outward. */
const LAST_TEETH: readonly (readonly [id: string, x: number, z: number, turn: number])[] = [
  ['first', -3.2, 22.05, -4],
  ['second', -6.4, 21.95, -10],
  ['third', 6.4, 21.95, 10],
  ['fourth', 9.9, 20.95, 26],
  ['fifth', -9.9, 20.95, -26],
  ['sixth', 3.2, 22.05, 4],
];

/** What is asked for on Emberjaw Caldera, by the rules of `quests.ts`. */
export const CALDERA_QUESTS: readonly Quest[] = [
  {
    id: 'under-the-pillow',
    name: 'Under the Pillow',
    kind: 'errand',
    giver: 'tam',
    ask: [
      'It came OUT! In an apple! Look at it. Do not touch it. All right, you can touch it.',
      'Gran says that a tooth goes under a pillow at night. His is the biggest there is, up between his brows.',
      'I am not allowed up there after dark. You are ever so old. Would you?',
    ],
    steps: [
      {
        goal: 'Tuck the tooth under his pillow, at night',
        waiting:
          'Up the chin, round by his cheek and over his nose. It has to be night. I looked it up.',
        task: {
          by: 'find',
          label: 'Tuck the tooth in',
          reach: 1.8,
          time: ['night'],
          spots: [spot(PILLOW.x, PILLOW.z, { id: 'tooth-in', y: JAW.face })],
          reads: [
            'The pillow is stone, and warm. There is room under it for one small tooth.',
            'For a moment he does not snore. Then he goes on.',
          ],
        },
      },
      {
        goal: 'Look under his pillow once it is light',
        waiting: 'Is it morning yet? You cannot look before it is morning. Everybody knows that.',
        task: {
          by: 'find',
          label: 'Look under the pillow',
          model: 'giant-penny',
          reach: 1.8,
          time: ['dawn', 'day'],
          spots: [spot(PILLOW.x, PILLOW.z, { id: 'coin-out', y: JAW.face }, 20)],
          reads: [
            'The tooth is gone. In its place is a coin as wide as a dinner plate, too hot to hold for long.',
            'Beside it, pressed into the ash, is the print of a thumb that you could lie down in.',
          ],
        },
      },
      {
        goal: 'Take Tam Wicket what was there',
        task: {
          by: 'talk',
          person: 'tam',
          lines: [
            'That is BIGGER than the wheel on the coal cart. Is it all for one tooth? How much is a whole mouth?',
            'Another one came out while I was waiting. You have it. You did all the stairs.',
          ],
        },
      },
    ],
    prize: { coins: 2_400, xp: 2_600 },
  },
  {
    id: 'something-loud',
    name: 'Something Loud',
    kind: 'errand',
    giver: 'maud',
    ask: [
      'My brother Ambrose keeps the aquarium at Lanternquay. He has worn the same grey tie for thirty years.',
      'It is his birthday, and I am going to do something about it. Bring me a Kippertie off the shore.',
    ],
    steps: [
      {
        goal: 'Bring Maud Kippering a Kippertie',
        waiting: 'Off the shore, by daylight. You will hear it before you see it.',
        task: {
          by: 'bring',
          person: 'maud',
          fish: 'kippertie',
          count: 1,
          lines: [
            'Oh, that is dreadful. It is perfect. One hour in his breath and it will never fade.',
            'There. Take it over to him, and stay until he has put it on. Do not let him say later.',
          ],
        },
      },
      {
        goal: 'Take the tie to Ambrose Tenley',
        waiting:
          'By the big doors on the market street at Lanternquay. Grey hair, grey coat, grey tie.',
        task: {
          by: 'talk',
          person: 'ambrose',
          lines: [
            'From Maud. I see. Is it still... no. It is only smoked. That is a great relief.',
            'I shall wear it to feed the eels. They are not easily upset. There. How is it?',
            'The eels have gone behind the rock. Would you tell her that it is very warm, and thank her?',
          ],
        },
      },
      {
        goal: 'Tell Maud Kippering that he wore it',
        task: {
          by: 'talk',
          person: 'maud',
          lines: [
            'Behind the rock! Then it is even better than I thought. He will be wearing it at midwinter, you watch.',
            'I had the wool for a small one left over. It has been smoked as well. It goes with everything.',
          ],
        },
      },
    ],
    prize: { coins: 3_200, xp: 3_000 },
  },
  {
    id: 'he-said-hm',
    name: 'He Said Hm',
    kind: 'errand',
    giver: 'ysolt',
    ask: [
      'I have made a hook. It took me all winter, and it is the first thing of mine that I like.',
      'I want to send it to Berrin. First I want to know that it holds. Five fish from the Slowfire, landed cleanly.',
      'Cleanly, mind. He will ask.',
    ],
    steps: [
      {
        goal: 'Land fish cleanly in the Slowfire',
        waiting:
          'The lava round the tongue, on a rod that can stand it. If the catch slips back even once it does not count.',
        task: {
          by: 'catch',
          count: 5,
          area: 'emberjaw-caldera',
          habitat: 'slowfire',
          clean: true,
        },
      },
      {
        goal: 'Take the hook to Berrin on Kettle Rock',
        waiting:
          'Kettle Rock, north of Lanternquay. Do not tell him that I am nervous. I am not nervous.',
        task: {
          by: 'talk',
          person: 'berrin',
          lines: [
            'From Ysolt. Let us see it, then. The bend is mine. The eye is mine. I taught her both.',
            'The barb is not mine. I never got it as fine as that. Thirty years I tried for that barb.',
            'Do not tell her I said so, or she will stop. Tell her that I said hm.',
          ],
        },
      },
      {
        goal: 'Tell Ysolt Hammerlow what he said',
        task: {
          by: 'talk',
          person: 'ysolt',
          lines: [
            'He said hm? Was it a short one, or did it go up at the end?',
            'It went up at the end. He has said that to me twice in eleven years. I have to sit down.',
            'Take this. It is what I put by for lessons. I do not think I need any more of them.',
          ],
        },
      },
    ],
    prize: { coins: 7_000, xp: 6_000, bait: { id: 'eel-strip', count: 20 } },
  },
  {
    id: 'thirty-teeth',
    name: 'Thirty Teeth',
    kind: 'errand',
    giver: 'posy',
    ask: [
      'Thirty teeth, and I get as far as twenty-four before the first wants doing again. Every day. For years.',
      'Take the spare brush. Do the six I never reach, and for one day, ONE, he will have a clean mouth.',
    ],
    steps: [
      {
        goal: 'Brush the teeth that Posy never reaches',
        waiting:
          'Up and down, not across. Mind the people who live in them, and do not do their windows.',
        task: {
          by: 'find',
          label: 'Brush the tooth',
          model: 'tooth-soot',
          leaves: 'tooth-shine',
          reach: 2,
          spots: LAST_TEETH.map(([id, x, z, turn]) => spot(x, z, { id, y: JAW.jaw }, turn)),
          reads: ['That is the last of them. Somewhere below there is a small, contented noise.'],
        },
      },
      {
        goal: 'Show Posy a Toothbrush Goby',
        waiting:
          'It works the shore at dawn and at dusk, twice a day. I have such respect for that.',
        task: {
          by: 'show',
          person: 'posy',
          wants: { fish: 'toothbrush-goby' },
          lines: [
            'All thirty. Look at them. Go up on his nose and look at them. I could cry.',
            'And this is my colleague! Let me shake it by the fin. No, you keep it. Its cousin does Tuesdays.',
          ],
          wrong: 'Nobody ever cleaned a tooth with THAT. I mean the one with the bristles.',
        },
      },
    ],
    prize: { coins: 4_500, xp: 4_500, bait: { id: 'shore-shrimp', count: 40 } },
  },
  {
    // The lullaby has a second half, and there is a reason why nobody has played it.
    id: 'something-to-hold',
    name: 'Something to Hold',
    kind: 'chain',
    giver: 'barnaby',
    ask: [
      'My family has played him to sleep for two hundred years, and three times a day he stirs again.',
      'I used to think that we had the tune wrong. Now I think that we do not have all of it.',
      'Play it with me once, from low to low. Then go and listen to him. I am too old to climb about on a face.',
    ],
    steps: [
      {
        goal: 'Be there as the anvils sing him to sleep',
        waiting:
          'At four, at noon and at eight. Strike the one that glows, and then the next, to the end.',
        task: { by: 'lull' },
      },
      {
        goal: 'Go by boat and listen at his ear, at night',
        waiting:
          'Round the side of his head, by water. He hums when it is dark. I have never had a boat.',
        task: {
          by: 'visit',
          ...emberjaw(-41, -22),
          reach: 7,
          afloat: true,
          time: ['night'],
          reads: [
            'He is humming, very low. Low, second, third. It is our tune, and he has it by heart.',
            'Where ours ends, his goes on. Five notes more, slowly, as if somebody were patting a back.',
            'Then he stops, and waits, as you do when it is another person who has the next line.',
          ],
        },
      },
      {
        goal: 'Hum the notes in the stone hand, at night',
        waiting:
          'Patting? There is a stone hand out by Lanternquay. It shuts at dusk, as if there were something in it.',
        task: {
          by: 'find',
          label: 'Hum the five notes',
          reach: 2,
          time: ['night'],
          spots: [{ id: 'stone-hand', x: palm.x - 5.2, y: PALM.top, z: palm.z - 1.6 }],
          reads: [
            'The stone under you answers. It taps, very gently, one finger at a time.',
            'The little finger. The middle one. The thumb. Then the ring finger, and the pointing one last.',
            'It has done this many times, and on something a good deal larger than you.',
          ],
        },
      },
      {
        goal: 'Play the five notes on the iron hand',
        waiting:
          'On his cheek, five chimes. Little finger, middle, thumb, then the ring finger, and the pointing one last.',
        task: { by: 'solve', puzzle: 'iron-hand' },
      },
      {
        goal: 'Ask Keeper Amity if there were words',
        waiting:
          'If there ever were words then Amity has them. She dusts everything up there, once a year.',
        task: {
          by: 'talk',
          person: 'amity',
          lines: [
            'So that is what those are for. My gran used to hang her washing on them.',
            'There are words. They are cut in the back of the pillow, for whoever sat there and sang.',
            '"The tide is out, the lamp is low, and here is your" something. The last word has been worn quite away.',
            'Here is your what? You have seen his hands, on the beach. One of them has been shut on nothing for an age.',
          ],
        },
      },
      {
        goal: 'Bring Nell Tidewell a Bolster Bass',
        waiting:
          'To hold, at that size? Ask Nell, at Lanternquay. What is lost comes to her beach. It will want filling.',
        task: {
          by: 'bring',
          person: 'nell',
          fish: 'bolster-bass',
          count: 1,
          lines: [
            'Feathers all the way through! So THAT is what the wool is for. I have a whole bale of it, and it is blue.',
            'It came up this beach before my grandmother was born, with a pattern and a ticket pinned to it.',
            'The pattern is a whale. The ticket says: THE SAME AGAIN, PLEASE. HE HAS LOST THE OTHER ONE.',
            'It is only knots. I do nets. There, and mind the button, it is a dinner plate. He has waited long enough.',
          ],
        },
      },
      {
        goal: 'Put the whale into his hand on the beach',
        waiting: 'Nell knitted that? In one go? Then do not stand here. Take it to him.',
        task: {
          by: 'find',
          label: 'Put it in his hand',
          reach: 2,
          spots: [spot(HAND.x, HAND.z, { id: 'his-hand', y: SAND })],
          reads: [
            'It goes in under his fingers as if there had always been a place for it.',
            'The whole beach rises, a little way, and goes down again. It takes a long time to go down.',
          ],
        },
      },
      {
        goal: 'Tell Barnaby Thrum what he is holding',
        task: {
          by: 'talk',
          person: 'barnaby',
          lines: [
            'He will stir at four, all the same. They do. You go to them, and you play it, and they go off again.',
            'But I was down there just now, and he was not feeling about for anything. He always did, you know.',
            'There was an end of the wool left over. I think that you ought to have it. He has the rest.',
          ],
        },
      },
    ],
    prize: { coins: 18_000, xp: 14_000 },
    leaves: [spot(HAND.x, HAND.z, { id: 'rag-whale', model: 'rag-whale', y: SAND }, -28)],
  },
];

/** The five chimes on his cheek, set like the fingers of a hand: what each is called is all that tells them apart. */
export const CALDERA_PUZZLES: readonly Puzzle[] = [
  {
    id: 'iron-hand',
    kind: 'order',
    label: 'Strike the chime',
    reach: 1.5,
    model: 'iron-finger',
    lift: 0.3,
    pieces: [
      spot(-15.4, -16.4, { id: 'thumb', y: JAW.face, scale: 0.72 }),
      spot(-14.6, -18.4, { id: 'pointing', y: JAW.face, scale: 0.95 }),
      spot(-13.2, -19.1, { id: 'middle', y: JAW.face, scale: 1.08 }),
      spot(-11.8, -18.9, { id: 'ring', y: JAW.face, scale: 0.96 }),
      spot(-10.6, -18, { id: 'little', y: JAW.face, scale: 0.74 }),
    ],
  },
];

/** What nobody points to on the Caldera, by the rules of `hidden.ts`. */
export const CALDERA_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'what-he-held',
    island: 'emberjaw-caldera',
    name: 'What he held',
    hint: 'One of his hands is shut on more than the beach.',
    label: 'Look under his fingers',
    ...spot(HAND.x, HAND.z, { y: SAND }),
    reach: 1.8,
    lines: [
      'A thread of blue wool, as thick as a rope. It goes down under the beach, out towards the lava, and it is warm.',
      'You pull it. A long way down, under everything, something large and soft comes one stitch nearer.',
      'Somebody else has tried to fish it up. They left their bait here, and they had the right idea.',
    ],
    prize: { coins: 2_500, xp: 0, bait: { id: 'eel-strip', count: 25 } },
  },
  {
    id: 'left-nostril',
    island: 'emberjaw-caldera',
    name: 'The clear nostril',
    hint: 'One side of his nose is blocked. The other has a ladder.',
    label: 'Climb in',
    ...spot(-1.9, -11.5, { y: JAW.face }),
    reach: 1.5,
    leads: emberjaw(6.2, 38.4),
    lines: [
      'It is dark in here, and very warm, and there is a draught. Then the draught stops.',
      'He sneezes. You land on your feet, more or less, a good way down on the beach.',
    ],
  },
  {
    id: 'very-small-door',
    island: 'emberjaw-caldera',
    name: 'The very small door',
    hint: 'Behind the last tooth lives somebody who is out all night.',
    label: 'Knock',
    ...spot(-22.4, -7.4, { y: JAW.jaw }),
    reach: 1.5,
    lines: [
      'A brass plate, the size of a stamp: TEETH TAKEN IN, COINS GIVEN OUT. NIGHTS ONLY.',
      'Nobody comes. On a hook hangs a ledger. The oldest line in it says: ONE GIANT, LOWER, FRONT. PAID IN FULL.',
      'Under the mat there is a little something, for whoever has the manners to knock.',
    ],
    prize: { coins: 4_000, xp: 2_000 },
  },
  {
    id: 'corner-of-his-eye',
    island: 'emberjaw-caldera',
    name: 'The corner of his eye',
    hint: 'He has slept for so long that it has piled up.',
    label: 'Dig in the sand',
    ...spot(5.9, -23.4, { y: JAW.face }),
    reach: 1.6,
    lines: [
      'Sand, in the corner of his eye, as everybody has in the morning. He has about a cartload.',
      'It is very fine, and a little gold, and it makes you yawn. Fish cannot keep away from it.',
    ],
    prize: { coins: 0, xp: 1_500, bait: { id: 'goldleaf-minnow', count: 15 } },
  },
];

/** Of the town alone: a title already earned never asks for more. */
export const CALDERA_TITLES: readonly Title[] = [
  { id: 'bless-you', name: 'Bless You', earn: { by: 'places', ids: ['left-nostril'] } },
  {
    id: 'light-sleeper',
    name: 'Light Sleeper',
    earn: { by: 'places', ids: CALDERA_HIDDEN.map(({ id }) => id) },
  },
];
