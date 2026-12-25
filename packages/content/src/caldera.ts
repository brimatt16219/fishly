import { ANVILS, JAW, turned } from './maps/emberjawCaldera.ts';
import { SAND } from './maps/rows.ts';
import { EMBERJAW_AT } from './sea.ts';
import type { SleeperRules, Townsperson } from './types.ts';

/** A spot on Emberjaw Caldera as its file writes it, in the sea. */
export const emberjaw = (x: number, z: number): { x: number; z: number } => {
  const [toX, toZ] = turned(x, z);
  const round = (metres: number): number => Math.round(metres * 100) / 100;
  return { x: round(EMBERJAW_AT.x + toX), z: round(EMBERJAW_AT.z + toZ) };
};

/**
 * The lullaby of Emberjaw. He stirs at four in the morning, at noon and at
 * eight in the evening, for a minute at most, and eight strokes on the right
 * anvils send him back to sleep. One player can run them alone in half of it.
 */
export const SLEEPER: SleeperRules = {
  place: 'emberjaw-caldera',
  area: 'emberjaw-caldera',
  first: 4,
  every: 8,
  stirs: 1,
  anvils: ANVILS.map(({ x, z }) => ({ area: 'lanternquay', ...emberjaw(x, z), reach: 1.9 })),
  tune: [0, 1, 2, 1, 2, 3, 1, 0],
  breath: 3,
  wait: 0.65,
  answers: 'threadbare',
};

/** Somebody at a spot of the Caldera. `turn` 0 faces the first camera's bottom edge. */
const at = (
  x: number,
  z: number,
  turn: number,
  person: Omit<Townsperson, 'area' | 'x' | 'z' | 'turn'>,
): Townsperson => ({ ...person, area: 'lanternquay', ...emberjaw(x, z), turn: turn + 45 });

/** The people of Emberjaw. Every line must be true of the game, as in `townsfolk.ts`. */
export const EMBERJAW_FOLK: readonly Townsperson[] = [
  at(0.9, 35.6, 10, {
    id: 'tam',
    name: 'Tam Wicket',
    role: 'Dock hand',
    y: SAND,
    reach: 2,
    greeting: 'Mind your line up there!',
    lines: [
      'He has the beach pulled up to his chin. Those are his fingers. He gets cold, my gran says.',
      'Up the chin and through the gap. That is where he lost a tooth. Nobody has ever found it. I looked.',
      'The sea here is warm as soup and any rod will do in it. The lava eats rods. It ate mine.',
      'It wants a rod that was born heat-proof. Berrin Hobday, on Kettle Rock, gives his old one away for a fish.',
      'Lava is good from about level 25. It is best a good deal later.',
    ],
    after: {
      quest: 'under-the-pillow',
      line: 'I have eleven left on top. I worked it out. I am going to be so rich.',
    },
    says: [
      {
        when: { time: ['dusk', 'night'] },
        line: 'Wick is allowed up ALL NIGHT. I showed Gran the letter. She says Wick must be very good. I am very good!',
      },
      {
        when: { rod: 'pothook-rod' },
        greet: 'Is that the POTHOOK?',
        line: 'From Berrin? Does it burn? Does it smell? Can I lick it? Gran always says no to that one.',
      },
      {
        when: { done: 'under-the-pillow', days: 2 },
        line: 'There is another one loose. I am not pulling it. I am only reminding it.',
      },
      {
        when: { number: { of: 'lost', least: 30 } },
        line: '{n} got away from you? That is more than I am years old. That is more than Gran can hold her breath.',
      },
    ],
  }),
  at(9.2, 7.6, 6, {
    id: 'maud',
    name: 'Maud Kippering',
    role: 'Fish smoker',
    y: JAW.tongue,
    reach: 2.2,
    pose: 'works',
    greeting: 'Smoked while you wait!',
    lines: [
      'I buy whatever you catch. He does the smoking. One breath and a herring is done.',
      'Now and then a fish comes out of the lava with gold stuck to it. That goes straight in your purse.',
      'Gold is heavy, it sinks, and he has been swallowing ships since before there were ships.',
    ],
    after: {
      quest: 'something-loud',
      line: 'Ambrose has written. He wants to know, very politely, when MY birthday is.',
    },
    says: [
      {
        when: { time: ['dawn'] },
        line: 'His breath is best at dawn, long and even. I do the big ones then, and I hum, so that he does not turn over.',
      },
      {
        when: { weather: ['fog'] },
        greet: 'Follow the smell!',
        line: 'People ask me if that is fog or if it is me. It is him. It is nearly always him.',
      },
      {
        when: { done: 'something-loud', days: 3 },
        line: 'I have begun on a waistcoat. Do not warn him.',
      },
      {
        when: { carrying: { area: 'emberjaw-caldera' } },
        line: 'Warm already! You have saved me the fuel. There is no fuel. Then you have saved HIM the trouble.',
      },
    ],
  }),
  at(-3.4, 6.2, -8, {
    id: 'ysolt',
    name: 'Ysolt Hammerlow',
    role: 'Smith',
    y: JAW.tongue,
    reach: 2.2,
    pose: 'works',
    greeting: 'Stand clear of the sparks.',
    lines: [
      'We light nothing here. We open the door at the back and there is the fire.',
      'Five rods. The one of straw and the one that is a fuse are for WATER. You would think I need not say so.',
      'The other three were born heat-proof. I cannot make your old one so. Nobody can, whatever they charge.',
      'The Hundredheat goes to somebody who knows half of our fish. It has been through enough.',
      'It was Berrin Hobday who taught me. He says he has retired. He still sends me notes.',
    ],
    after: {
      quest: 'he-said-hm',
      line: 'I have had it lettered on a card and hung it over the door of the forge. It says: hm.',
    },
    says: [
      {
        when: { done: 'he-said-hm', days: 2 },
        line: 'Berrin has sent me a letter. It is an empty sheet, and he has signed it. I have read it nine times.',
      },
      {
        when: { rod: 'hundredheat-rod' },
        line: 'A hundred times in the fire, and you lean it against a wall. I saw. It forgives you.',
      },
      {
        when: { weather: ['rain'] },
        line: 'The rain comes in at the door and goes out by the roof, as a cloud. I have never owned a mop.',
      },
      {
        when: { number: { of: 'rods', least: 8 } },
        line: 'You own {n} rods. And which of them do you talk to? ... No, no. It is always the one people do not say.',
      },
    ],
  }),
  at(0, 10.4, 0, {
    id: 'barnaby',
    name: 'Barnaby Thrum',
    role: 'Lullaby keeper',
    y: JAW.tongue,
    reach: 2,
    greeting: 'Softly, please.',
    lines: [
      'At four, at noon and at eight he stirs. Then the four anvils have to sing him down again.',
      'Strike the one that glows, and then the next. It goes low, second, third, second, third, high, second, low.',
      'Get it right to the end and he sighs, and fish bite sooner in his mouth and off his shore for three minutes.',
      'If nobody comes I do it myself. He goes back to sleep, but he does not sigh. I play it like a smith.',
      'On a clear night something goes by in the Throat, very deep, large and blue. My gran saw it twice.',
    ],
    after: {
      quest: 'something-to-hold',
      line: 'He is smiling. You cannot tell from here, but I have known that mouth all my life.',
    },
    says: [
      {
        when: { done: 'one-bar-of-a-cradle', days: 2 },
        line: 'I sit with him of an evening now, and play nothing at all. My family would be appalled. He likes it.',
      },
      {
        when: { time: ['night'] },
        greet: 'He is well under. Listen.',
        line: 'Four in the morning is the worst of the three. He does it with such an innocent look on his face.',
      },
      {
        when: { weather: ['storm'] },
        line: 'Thunder has never woken him. It is somebody putting down a spoon that does it.',
      },
      {
        when: { done: 'the-tick', days: 1 },
        line: 'One verse, last night. ONE. I did not know what to do with the other two, so I ate the biscuit.',
      },
      {
        when: { done: 'something-to-hold', days: 2 },
        line: 'I played it slower last night, and he patted the whale in time. I had to stop. Something in my eye. Ash.',
      },
      {
        when: { friend: true },
        line: 'Two of you, and four anvils. My family has waited two hundred years for a second pair of hands.',
      },
    ],
  }),
  at(-9.2, 25.2, 160, {
    id: 'posy',
    name: 'Posy Brushett',
    role: 'Tooth warden',
    y: JAW.jaw,
    reach: 2,
    greeting: 'Wipe your feet!',
    lines: [
      'Thirty teeth and one brush. By the time I reach the last the first wants doing again.',
      'People live in the back ones. Warm floors, thick walls, and nobody has ever complained of the view.',
      'I had one word with him about flossing. He was asleep, but I feel that it went in.',
      'Fennimore Tilth grows flowers from loose scales, in the ash north of here. He has a bed to spare.',
    ],
    after: {
      quest: 'thirty-teeth',
      line: 'The Tuesdays are a great success. We do not talk much, but we have the same standards.',
    },
    says: [
      {
        when: { time: ['day'] },
        line: 'Show me your teeth. ... Thank you. And how often do you brush?',
        replies: [
          {
            say: 'Twice a day.',
            answer: 'Nobody ever says once. In all these years, not one person has ever said once.',
          },
          {
            say: 'That is my own business.',
            answer: 'That is what HE said. More or less. He was asleep.',
          },
          {
            say: 'I forget, when I am tired.',
            answer: 'Thank you. That is the first honest mouth this week. Do the backs.',
          },
        ],
        off: 'I could see from here!',
      },
      {
        when: { weather: ['rain'] },
        line: 'The rain does the fronts for me. It never does the backs. Nobody ever does the backs.',
      },
      {
        when: { time: ['night'] },
        line: 'They put their lamps out in the molars about now. I go round on my toes. People have work in the morning.',
      },
    ],
  }),
  at(2.4, -31.6, 20, {
    id: 'amity',
    name: 'Keeper Amity',
    role: 'Shrine keeper',
    y: JAW.face,
    reach: 2.2,
    greeting: 'Whisper.',
    lines: [
      'The others sleep in the sea and are forgotten. This one snores, so somebody has to look after him.',
      'What you lay in the bowl here is heard in the Fen too. The sleeping gods share a dream, and a price list.',
      'He opens an eye now and then. It is quite all right. He has never yet seen anything he did not like.',
    ],
    says: [
      {
        when: { been: 'coral-steps' },
        line: 'Ilo writes to me every month, to ask after the noise. At least ours is still HERE, I write back.',
      },
      {
        when: { time: ['night'] },
        line: 'He is deeper under at night. I can dust right up to the lashes.',
      },
      {
        when: { weather: ['stars'] },
        greet: 'Make one for him, too.',
        line: 'They fall all round him, and he has never once made a wish. So I do it. It is always the same one.',
      },
      {
        when: { done: 'something-to-hold', days: 1 },
        line: 'I dusted that shut hand for nineteen years. I thought that he was waving.',
      },
    ],
  }),
];
