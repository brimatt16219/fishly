import { onDaylight } from './places/oldDaylight/at.ts';
import { LEVEL } from './places/oldDaylight/shape.ts';
import type { Favour, JobTag } from './postTypes.ts';
import type { Townsperson } from './types.ts';

/**
 * The first people of Old Daylight, and what its board asks for. The tale of the
 * place, its other people, its mine and its egg are task 5.69.4. Every line must
 * be true of the game, as in `townsfolk.ts`.
 */
const { ground: Y } = LEVEL;

export const DAYLIGHT_FOLK: readonly Townsperson[] = [
  {
    // Whoever lands meets the survey first. It has been nearly done for forty years.
    id: 'hannibal',
    name: 'Hannibal Chayne',
    role: 'Surveyor',
    area: 'lanternquay',
    ...onDaylight(10.6, 50.2),
    y: Y,
    turn: 20,
    reach: 2.6,
    greeting: 'Mind the level.',
    lines: [
      'Twelve of them, and none smaller than a house. That is the first line I wrote, and I have left it.',
      'Stand still where one puts its head down, and it bows. Then hold on. It carries four.',
      'In the evening the light goes down, and they come from everywhere and stand in a ring, and breathe on it.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'Seven. Put that down.',
        line: 'There are thirteen hollows in the bank. I counted them in my first week. Do not tell the others.',
      },
      {
        when: { time: ['night'] },
        line: 'If the hollows in the stone wood have water in them, somebody stood in the ring. It is gone by six.',
      },
      {
        when: { time: ['dawn', 'day'] },
        line: 'It is grey where the light does not reach. I put a flag at the line every spring. I have many flags.',
      },
      {
        when: { met: 'long' },
        line: 'You were away. They did not remark on it. They have been away themselves.',
      },
    ],
  },
  {
    id: 'faith',
    name: 'Faith Quillon',
    role: 'Fish buyer',
    area: 'lanternquay',
    ...onDaylight(9.2, 72.8),
    y: Y,
    turn: 0,
    reach: 2.4,
    greeting: 'Tar? Not on the paper, then.',
    lines: [
      'I buy anything. What comes out of the Pans I buy twice as gladly, once it has been wiped.',
      'I weigh them, and I write them down. In forty years I have written the same fish once only.',
      'Nothing here is new. That does not make it old, dear. Look at it. It is of this morning.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        line: 'We close for the ring. Not that there is anything to close. I turn the scale to face the lake.',
      },
      {
        when: { weather: ['rain', 'fog'] },
        line: 'In the thick of it you may take one for a tent. I hung a lamp on one once. It was very good about it.',
      },
    ],
  },
];

const HERE = 'old-daylight';
export const DAYLIGHT_JOBS: readonly JobTag[] = [
  {
    id: 'od-water',
    words: 'Land {n} fish from {x}',
    note: 'By the bank will do. One need not be lifted for everything.',
    who: 'Faith Quillon',
    ask: { by: 'catch', area: HERE, count: 14, waters: ['daylight-lake'] },
    minutes: 5,
  },
  {
    id: 'od-tar',
    words: 'Land {n} fish from {x}',
    note: 'Slowly. There is no other way there.',
    who: 'Faith Quillon',
    ask: { by: 'catch', area: HERE, count: 6, waters: ['tar-pans'] },
    minutes: 4.5,
  },
  {
    id: 'od-bring',
    words: 'Bring {n} {x}',
    note: 'For the kettle. They light the soup.',
    who: 'Mabel Canvas',
    ask: { by: 'bring', fish: ['wicklight'], count: 5 },
    minutes: 3.5,
  },
  {
    id: 'od-kind',
    words: 'Land {n} {x}',
    note: 'I am measuring their lids.',
    who: 'Hannibal Chayne',
    ask: { by: 'catch', area: HERE, count: 6, fish: ['buckler-fry'] },
    minutes: 4.5,
  },
  {
    id: 'od-night',
    words: 'Land {n} fish here at night',
    note: 'By the light of the lake. It is quite enough to read by.',
    who: 'Hannibal Chayne',
    ask: { by: 'catch', area: HERE, count: 12, time: ['night'] },
    minutes: 3.5,
  },
  {
    id: 'od-clean',
    words: 'Land {n} fish here cleanly',
    note: 'They are very old. Be polite.',
    who: 'Mabel Canvas',
    ask: { by: 'catch', area: HERE, count: 12, clean: true },
    minutes: 4,
  },
  {
    id: 'od-uncommon',
    words: 'Land {n} Uncommon or rarer here',
    note: 'The common ones I have. In triplicate.',
    who: 'Hannibal Chayne',
    ask: { by: 'catch', area: HERE, count: 8, rarity: 'uncommon' },
    minutes: 4,
  },
  {
    id: 'od-show',
    words: 'Show a Rare fish of these waters',
    note: 'I only want to look. And to measure. And to look again.',
    who: 'Hannibal Chayne',
    ask: { by: 'show', wants: { area: HERE, rarity: 'rare' } },
    minutes: 3,
  },
  {
    id: 'od-tea',
    words: 'Take a mug of tea to {x}',
    note: 'If there are rings in it, stand still until they stop.',
    who: 'Mabel Canvas',
    ask: { by: 'meet', people: ['hannibal', 'faith'] },
    minutes: 1.5,
  },
  {
    id: 'od-figure',
    words: 'Take a figure to {x}',
    note: 'It is a four. Say it is a four. Last time it arrived as a nine.',
    who: 'Hannibal Chayne',
    ask: { by: 'meet', people: ['mabel', 'faith'] },
    minutes: 1.5,
  },
  {
    id: 'od-parcel',
    words: 'Take a parcel to {x}',
    note: 'Flags. One can never have enough. One has, however.',
    who: 'Hannibal Chayne',
    ask: { by: 'carry' },
    minutes: 0,
  },
  {
    id: 'od-part',
    words: 'Find a crafting part',
    note: 'The level has lost a leg. It stands, out of habit.',
    who: 'Hannibal Chayne',
    ask: { by: 'deed', deed: 'part', count: 1 },
    minutes: 5,
  },
];

type Asked = Omit<Favour, 'who'>;
export const DAYLIGHT_FAVOURS: readonly Asked[] = [
  {
    id: 'fv-hannibal-word',
    person: 'hannibal',
    words: 'Tell {x} that the survey is nearly done',
    note: 'It is only fair to warn them.',
    thanks: 'What did they say? Good. They always say that.',
    ask: { by: 'meet', people: ['mabel', 'faith'] },
    minutes: 1.5,
  },
  {
    id: 'fv-faith-fish',
    person: 'faith',
    words: 'Land {n} fish from {x}',
    note: 'I should like to write down something with a fin.',
    thanks: 'Three lines. The page looks quite lived in.',
    ask: { by: 'catch', area: HERE, count: 3, waters: ['fern-pools'] },
    minutes: 2,
  },
  {
    id: 'fv-mabel-wave',
    person: 'mabel',
    words: 'Wave to Mabel Canvas',
    note: 'From there. I want to see whether one can, through the steam.',
    thanks: 'One can. That is one thing less to wonder about.',
    ask: { by: 'emote', emote: 'wave', person: 'mabel' },
    minutes: 1,
  },
];
