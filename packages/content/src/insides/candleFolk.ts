import type { BoatDock, HiddenPlace, Puzzle, Quest, Townsperson } from '../types.ts';
import { CANDLE_LEDGE } from './candleInsides.ts';
import { inRoom } from './index.ts';

/**
 * Who is in Candlemouth: a chandler who sells light by the colour, and a brother who has
 * been watching one candle and is not sure what he does when it is out. What she asks goes
 * once through every hall, and opens the last.
 */
const at = (room: string, x: number, z: number) => ({
  area: 'lanternquay' as const,
  ...inRoom(room, x, z),
  y: CANDLE_LEDGE,
});
const TALE = 'a-warm-wall';

/** The runs of wax that sound, along the ledge of their hall, each shorter than the one before. */
const RUNS = [
  { id: 'long', x: 16.2, z: -4.6, scale: 1.15 },
  { id: 'middling', x: 16.4, z: -2, scale: 0.95 },
  { id: 'short', x: 16.4, z: 0.6, scale: 0.8 },
  { id: 'new', x: 16.2, z: 3.2, scale: 0.65 },
] as const;

export const CANDLE_FOLK: readonly Townsperson[] = [
  {
    id: 'petronel',
    name: 'Petronel Dripping',
    role: 'Chandler. Yes, really',
    ...at('candle-drip', 1.6, -10.4),
    turn: 0,
    reach: 3.4,
    greeting: 'Mind your sleeves. It drips.',
    lines: [
      'It is a family name. We were Drippings before there was a drip.',
      'Hang another colour from your boat, and other fish come up. Same water, same hall. I only sell the glass.',
      'What comes to which? I could tell you. Then you would have been told, and what is that worth?',
      'Four halls, and the last comes round to me again. You cannot get lost. You can only be a while.',
    ],
    after: {
      quest: TALE,
      line: 'All my life I have sold what somebody made in there. I have started leaving a saucer of water out.',
    },
    says: [
      {
        when: { been: 'cell-of-your-own' },
        greet: 'You have wax on your nose.',
        line: 'It made one for YOU? I have been here thirty years. Well. I expect it is a small one.',
      },
      {
        when: { time: ['night'] },
        line: 'Is it night out? One would never know. I go by when I am cross.',
      },
      {
        when: { weather: ['storm', 'rain'] },
        greet: 'You are dripping. Join us.',
        line: 'We do not get weather in here. Somebody comes in now and then with some on them.',
      },
    ],
  },
  {
    id: 'brother-gutter',
    name: 'Brother Gutter',
    role: 'Watches the great candle',
    ...at('candle-burn', -12.6, 0),
    turn: 90,
    reach: 3,
    greeting: 'Shh. It is burning.',
    lines: [
      'I came for one evening, to see it burn down. It is a very good candle.',
      'By my marks it has gone down as much as a thumb since I sat here. I was a young man with a thinner thumb.',
      'When it is out I shall get up and do things. I have a list. Most of it I have crossed off by waiting.',
      'Sailors leave their seal in the wall behind me. It runs over them, in time. I read each of them once.',
    ],
    after: {
      quest: TALE,
      line: 'So they add to it from below, by night. Then it will never... Oh. Oh, how very restful.',
    },
    says: [
      {
        when: { carrying: { fish: 'both-ends' } },
        greet: 'Put that one down gently.',
        line: 'Lit at both ends. I knew a man like it. He got a great deal done, and then he did not.',
      },
      {
        when: { time: ['dawn'] },
        line: 'You have a look of morning about you. How is it? No, do not say. I shall go and see, after.',
      },
    ],
  },
];

export const CANDLE_QUESTS: readonly Quest[] = [
  {
    id: TALE,
    name: 'A Warm Wall',
    kind: 'errand',
    giver: 'petronel',
    needs: { level: 30 },
    ask: [
      'Here is a thing that I do not say to customers. I have never made a candle in my life.',
      'I scrape it off the walls. Every morning there is more. So: whose is it?',
    ],
    replies: [
      {
        say: 'Did you never look?',
        answer: 'I looked as far as the end of my ledge. Beyond it there is only wet.',
      },
      {
        say: 'Perhaps the wall makes it.',
        answer: 'A wall that works nights. I should like to meet its mother.',
      },
    ],
    no: 'It has kept for some hundred years. It is wax.',
    steps: [
      {
        goal: 'Catch 2 fish in the Drip by a blue lamp',
        waiting:
          'Brine, the blue glass with the drop on it, off my shelf. Hang it on your boat and fish from her deck.',
        task: { by: 'catch', count: 2, area: 'candlemouth', habitat: 'drip-brine' },
      },
      {
        goal: 'Ring the runs of wax in the third hall',
        waiting:
          'East, through the Stubs and on. Put your ear to the drips first: they always fall in one order.',
        task: { by: 'solve', puzzle: 'runs-of-wax' },
      },
      {
        goal: 'Ask Brother Gutter about the wax',
        waiting: 'There is a brother by the great candle. He has been sitting there a good while.',
        task: {
          by: 'talk',
          person: 'brother-gutter',
          lines: [
            'You rang the Runs? In order? Something behind the wall here stopped to listen. It never stops.',
            'I lean there in winter. It is warm. To get through, one would have to rub it with something slippery.',
          ],
        },
      },
      {
        goal: 'Bring Brother Gutter 2 Trimwick Gobies',
        waiting:
          'The slippery one. In this hall it comes up to green, as far as I have seen, and I have seen as far as here.',
        task: {
          by: 'bring',
          person: 'brother-gutter',
          fish: 'trimwick-goby',
          count: 2,
          lines: [
            'Good and slippery. Rub it on the wall at the end of the ledge, and lean. Do not push. It is rude.',
            'I would come along. But look at it. It might go out at any moment.',
          ],
        },
      },
      {
        goal: 'Lean on the warm wall',
        waiting: 'At the end of the ledge, by the arch with nothing behind it.',
        task: {
          by: 'find',
          label: 'Lean on it',
          reach: 1.7,
          spots: [
            {
              id: 'warm',
              ...at('candle-burn', -11.4, -9.6),
              tells: ['It gives. It gives like butter, and a gold light comes through.'],
            },
          ],
          reads: [
            'The hum stops. Then it goes on, a little louder, as if somebody had moved over to make room.',
          ],
        },
      },
      {
        goal: 'Sail into the warm',
        waiting: 'Is there a way in? Then what are you doing out here? Take the boat.',
        task: {
          by: 'visit',
          ...inRoom('candle-comb', 0, 2),
          reach: 8,
          afloat: true,
          reads: [
            'Six-sided, all of it, up into the dark. No bees. The cells fill all the same, one after another.',
            'Whoever it is, it is working round you, and it does not seem to mind.',
          ],
        },
      },
      {
        goal: 'Tell Petronel who makes the wax',
        task: {
          by: 'talk',
          person: 'petronel',
          lines: [
            'Nobody. And you saw nobody doing it. And nobody moved over for you.',
            'I shall go on scraping, then. But I shall say thank you to the wall. Good morning, and thank you.',
            'This one came off by itself, whole. It is still warm. I think it is meant for you.',
          ],
        },
      },
    ],
    prize: { coins: 1200, xp: 1500, bait: { id: 'glow-grub', count: 15 } },
  },
];

export const CANDLE_PUZZLES: readonly Puzzle[] = [
  {
    id: 'runs-of-wax',
    kind: 'order',
    label: 'Tap the run of wax',
    reach: 1.5,
    model: 'wax-run',
    lift: 0.7,
    pieces: RUNS.map(({ id, x, z, scale }) => ({
      id,
      ...inRoom('candle-runs', x, z),
      y: CANDLE_LEDGE,
      scale,
    })),
    sings: {
      label: 'Listen to it drip',
      ...inRoom('candle-runs', 13, -6.4),
      reach: 1.5,
    },
  },
];

export const CANDLE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'under-the-wax',
    island: 'candlemouth',
    name: 'A name under the wax',
    hint: 'Somebody sat on a stool in the second hall and picked wax.',
    label: 'Pick at the wax',
    ...inRoom('candle-stubs', -12, -11.4),
    y: CANDLE_LEDGE,
    reach: 1.5,
    lines: [
      'Under a finger of wax somebody has scratched: "Snuffed all six. Went to supper."',
      'Under that, an older hand: "Snuffed all six." And an older one. It goes on as far as you care to pick.',
    ],
    prize: { coins: 450, xp: 600 },
  },
  {
    id: 'cell-of-your-own',
    island: 'candlemouth',
    name: 'A cell of your own',
    hint: 'In the warm, among the cells at the back, one has a hat.',
    label: 'Look into the odd cell',
    ...inRoom('candle-comb', 6, -9.4),
    y: CANDLE_LEDGE,
    reach: 1.7,
    lines: [
      'One cell has another shape than the rest. It has a hat. It has your nose, very nearly.',
      'It is empty and clean, with a small shelf in it for a rod. It is not finished. There seems to be no hurry.',
    ],
    prize: { coins: 600, xp: 800 },
  },
];

/** The rings at Petronel's ledge: a boat is called there too, by whoever came in on foot or lost theirs inside. */
export const CANDLE_DOCK: BoatDock = {
  area: 'lanternquay',
  ...inRoom('candle-drip', 5.6, -8.9),
  reach: 2.2,
  name: 'The Drip',
  sells: false,
  ferry: true,
  most: { length: 11.5, beam: 4 },
  moorings: [
    { ...inRoom('candle-drip', 9.4, -6.6), turn: -90, length: 6.3, beam: 2.4 },
    { ...inRoom('candle-drip', 0.2, -5.8), turn: 90, length: 11.5, beam: 4 },
  ],
};
