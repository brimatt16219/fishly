import type { YearDay } from './festivalTypes.ts';
import { at } from './maps/quayPlaces.ts';
import { LAWN } from './maps/rows.ts';
import type { Quest, Townsperson } from './types.ts';

/**
 * Who comes to the guest berth of Lanternquay beside Mr Boat, and goes again (task 5.73.9):
 * by the calendar, the same days everywhere, and never two at once. The room and the page
 * both read the dates from here (`packages/shared/src/festivals.ts`). A new visitor is an
 * entry in `VISITORS`, a boat in `tools/models/berth_guests.py`, and a model of whoever it is.
 */
interface Visitor {
  id: string;
  /** The model of what they came in. */
  boat: string;
  /** From the first of these days to the last, both counted, every year. */
  stays: readonly { from: YearDay; to: YearDay }[];
}

const stay = (month: number, day: number, toMonth: number, toDay: number) => ({
  from: { month, day },
  to: { month: toMonth, day: toDay },
});

const VISITORS = {
  waldemar: {
    id: 'waldemar',
    boat: 'bath-barge',
    stays: [stay(1, 5, 1, 25), stay(10, 10, 10, 30)],
  },
  zinnia: { id: 'zinnia', boat: 'seed-ship', stays: [stay(3, 1, 3, 21), stay(9, 1, 9, 21)] },
  rosalba: { id: 'rosalba', boat: 'rainbow-ship', stays: [stay(4, 10, 4, 30), stay(7, 20, 8, 9)] },
  // On the days of Shut Till June (`festivals.ts`), and on no other.
  lionel: { id: 'lionel', boat: 'deckchair-skiff', stays: [stay(6, 12, 6, 27)] },
} as const satisfies Readonly<Record<string, Visitor>>;

export const BERTH_VISITORS: readonly Visitor[] = Object.values(VISITORS);

/** Where whoever is there stands, and where their boat lies: beside Mr Boat and his. */
const STANDS = { ...at.guests(3, -0.6), y: LAWN, turn: 0, reach: 2.2 } as const;
export const VISITOR_BOAT = { ...at.guests(3.8, 5.4), turn: 80 } as const;

const visitor = (
  { id, stays }: Visitor,
  more: Pick<Townsperson, 'name' | 'role' | 'greeting' | 'lines'> &
    Pick<Partial<Townsperson>, 'after' | 'says'>,
): Townsperson => ({ id, area: 'lanternquay', ...STANDS, stays, ...more });

export const VISITOR_FOLK: readonly Townsperson[] = [
  visitor(VISITORS.waldemar, {
    name: 'Waldemar Suds',
    role: 'Has a bath',
    greeting: 'Mind the soap!',
    lines: [
      'Everybody goes to sea to be ON the water. I have never seen why one should stop there.',
      'It is hot. I light the stove at five. By nine I am in, and by ten I know what I think of the day.',
      'Your Mr Boat has been in twice. He came out and said "small sea". I have written that on the side.',
    ],
    after: {
      quest: 'fuller-bath',
      line: 'It is still in there. We have divided it. It has the end with the tap, which I call generous.',
    },
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain is only a bath that has not made up its mind where to go.',
      },
      {
        when: { time: ['night'] },
        line: 'I do not get out at night. I look at the stars, and the stars look away. We are all very polite.',
      },
    ],
  }),
  visitor(VISITORS.zinnia, {
    name: 'Zinnia Sorrel',
    role: 'Of the ship of seeds',
    greeting: 'Do not shake me. Seeds.',
    lines: [
      'One drawer for each island. When somewhere loses a flower, I bring it back. It has worked four times.',
      'The ship was brown when I bought her. I spilled something. Now she wants watering.',
      'I put one in the ground wherever I tie up. Do not ask which. You will notice in a year or two.',
    ],
    after: {
      quest: 'seed-carrier',
      line: 'Three have come up already! They lean towards the sea. I think they remember the way.',
    },
    says: [
      {
        when: { weather: ['rain'] },
        line: 'Listen to that. Every drawer on the ship is wide awake.',
      },
      {
        when: { time: ['night'] },
        line: 'At night they all shut, and the ship sits a hand lower in the water. I have never found out why.',
      },
    ],
  }),
  visitor(VISITORS.rosalba, {
    name: 'Rosalba Arc',
    role: 'Chases rainbows',
    greeting: 'Did it go this way?',
    lines: [
      'I have been under eleven of them. By the time I am there, it is always over the next island.',
      'People say there is a pot at the end. There is. It is mine. I fell over it, and left it there.',
      'I only came in to dry. I have been here for days. I do not think that is how one dries.',
    ],
    after: {
      quest: 'seventh-colour',
      line: 'I have hung it by the glass, where I can see it. Now I know what I am looking for. That helps.',
    },
    says: [
      {
        when: { weather: ['rainbow'] },
        greet: 'THERE! There, there!',
        line: 'Why am I still standing here? I will tell you. From here one can see ALL of it.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain, good. Now only the sun is missing. It is always the one or the other.',
      },
    ],
  }),
  visitor(VISITORS.lionel, {
    name: 'Lionel Lull',
    role: 'Beach steward',
    greeting: 'No running. Please.',
    lines: [
      'I bring the deckchairs. Forty of them. By evening there are forty-one. I have stopped counting them.',
      'I have a whistle. I have never blown it. I believe that everybody can tell.',
      'The beach is on the south side. I tie up here so that I can arrive.',
    ],
    says: [
      {
        when: { weather: ['rain'] },
        line: 'The beach is open in the rain, too. I put the chairs out. Somebody has to believe in it.',
      },
      {
        when: { time: ['night'] },
        line: 'After dark the forty-first chair is gone again. I say good night to it all the same.',
      },
    ],
  }),
];

/** One small errand each: they want to see a fish, and keep nothing but the thought of it. */
export const VISITOR_QUESTS: readonly Quest[] = [
  {
    id: 'fuller-bath',
    name: 'A Fuller Bath',
    kind: 'errand',
    giver: 'waldemar',
    needs: { level: 5 },
    ask: [
      'A bath is a pond that has had an education. But a pond has something in it.',
      'I should like to meet a fish as one bather meets another. A rare one. It ought to have conversation.',
    ],
    no: 'Quite right. One should think about whom one shares a bath with.',
    steps: [
      {
        goal: 'Show Waldemar on the quay a Rare fish',
        waiting: 'I have made room at the other end.',
        task: {
          by: 'show',
          person: 'waldemar',
          wants: { rarity: 'rare' },
          wrong:
            'Charming. But we should have nothing to say to each other after the first evening.',
          lines: [
            'Good evening. (He lifts his cap to it.) After you. No, no. After YOU.',
            '(They look at each other over the foam for quite a while.) Yes. This is what was missing.',
          ],
        },
      },
    ],
    prize: { coins: 260, xp: 320, bait: { id: 'shore-shrimp', count: 12 } },
  },
  {
    id: 'seed-carrier',
    name: 'Carried a Long Way',
    kind: 'errand',
    giver: 'zinnia',
    needs: { level: 5 },
    ask: [
      'Seeds go by wind, by bird and by boot. One of mine goes by FISH, and I have never seen how.',
      'It hangs on out at sea, my book says. Bring me one from the open sea, and let me look behind its gills.',
    ],
    no: 'It has waited since the last page was written. It can wait for you.',
    steps: [
      {
        goal: 'Show Zinnia on the quay a fish of the open sea',
        waiting: 'From far out, please. Those by the shore have all had a wash.',
        task: {
          by: 'show',
          person: 'zinnia',
          wants: { area: 'open-sea' },
          wrong: 'That one has never been farther out than I can throw. Look how clean it is.',
          lines: [
            'Hold it to the light ... there! Three of them, hooked on, behind the left one. It never felt a thing.',
            'So that is how the beach pea got to six islands. (She writes it down, and has to start again twice.)',
          ],
        },
      },
    ],
    prize: { coins: 220, xp: 300, bait: { id: 'shore-shrimp', count: 12 } },
  },
  {
    id: 'seventh-colour',
    name: 'The Seventh Colour',
    kind: 'errand',
    giver: 'rosalba',
    needs: { level: 5 },
    ask: [
      'My sail has six colours. There are seven. I can never remember which one I have left out.',
      'A fish that shines has all of them, if one turns it. Just let me have one look at such a one.',
    ],
    no: 'Then I shall go on guessing. Is it brown? It is not brown, is it?',
    steps: [
      {
        goal: 'Show Rosalba a Shiny, Blessed or coated fish',
        waiting: 'Slowly, when you have it. I want to count along.',
        task: {
          by: 'show',
          person: 'rosalba',
          wants: { special: 'any' },
          wrong:
            'Two colours. Three, if one is kind. No, it has to be one that does it on purpose.',
          lines: [
            'Red, orange, yellow, green, blue ... and THAT one. Between the blue and the violet. Of course.',
            '(She looks at her sail for a long time.) I shall not sew it on. One should have a reason to go on looking.',
          ],
        },
      },
    ],
    prize: { coins: 340, xp: 420, bait: { id: 'glow-grub', count: 6 } },
  },
];
