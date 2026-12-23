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
  }),
  at(9.2, 7.6, 6, {
    id: 'maud',
    name: 'Maud Kippering',
    role: 'Fish smoker',
    y: JAW.tongue,
    reach: 2.2,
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
  }),
  at(-3.4, 6.2, -8, {
    id: 'ysolt',
    name: 'Ysolt Hammerlow',
    role: 'Smith',
    y: JAW.tongue,
    reach: 2.2,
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
  }),
];
