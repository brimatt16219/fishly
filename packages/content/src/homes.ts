import { placeNamed } from './districts.ts';
import type { HomeRules, LostHome, Stray } from './homeTypes.ts';
import { MOSS, onMoss } from './maps/highMoss.ts';
import { BANK, MOUND } from './maps/mistmereFen.ts';
import { SEA } from './sea.ts';

const fen = placeNamed(SEA, 'mistmere-fen') ?? { x: 0, z: 0 };
const round = (metres: number): number => Math.round(metres * 100) / 100;
const at = (x: number, z: number) => ({ x: round(fen.x + x), z: round(fen.z + z) });
const moss = (x: number, z: number) => {
  const spot = onMoss(x, z);
  return at(spot.x, spot.z);
};
/** The streets of the past, for feet. */
const STREET = 0.75;

const STRAYS: readonly Stray[] = [
  { id: 'umbrella', as: 'old', ...at(33.2, 18), y: BANK, turn: 30, where: 'on the quay' },
  { id: 'steps', as: 'child', ...at(-0.4, 6.4), y: MOUND, turn: 45, where: 'on the Quiet Mound' },
  { id: 'kiln', as: 'woman', ...at(20.8, -9.6), y: BANK, turn: 60, where: 'on Kiln Bank' },
  { id: 'elder', as: 'child', ...at(-3.8, 23), y: BANK, turn: 45, where: 'under the Elder' },
  { id: 'reeds', as: 'man', ...at(12.8, 48.6), y: BANK, turn: 60, where: 'by the reed hall' },
  { id: 'table', as: 'old', ...at(44.2, -2.4), y: BANK, turn: 20, where: 'on the far bank' },
  { id: 'moss', as: 'woman', ...moss(-39, -5.2), y: MOSS.top, turn: 45, where: 'on the High Moss' },
  { id: 'cutting', as: 'man', ...moss(-52.6, 6.9), y: MOSS.low, turn: 45, where: 'in the peat' },
];

const HOUSES: readonly LostHome[] = [
  {
    house: 'reedcutters',
    name: "The reedcutters' house",
    ...at(12.5, 23.3),
    y: STREET,
    hints: [
      'All the beds in our house rustle. Father brings his work home.',
      'There is a boat on our roof. Nobody will say how.',
    ],
    thanks: 'That is our boat! And that is our roof under it. Mind the reeds, they are everywhere.',
    light: at(15.5, 25.3),
  },
  {
    house: 'eelers',
    name: "The eelers' house",
    ...at(41.6, 3.6),
    y: STREET,
    hints: [
      'You smell our house before you see it. I like it now.',
      'We dry long baskets on the roof. Things climb out of them.',
    ],
    thanks: 'Smell that? Home. Come in for supper. No? Everybody says no.',
    light: at(38.6, 2.6),
  },
  {
    house: 'netmakers',
    name: "The netmakers' house",
    ...at(37.2, 55.6),
    y: STREET,
    hints: [
      'Mother says our house is mostly holes, tied together.',
      'A net hangs over our roof. It is the first you pass, by water.',
    ],
    thanks: 'She has left it out to dry again. It has never once been dry.',
    light: at(41.2, 44.6),
  },
  {
    house: 'coopers',
    name: "The coopers' house",
    ...at(52.9, 28.4),
    y: STREET,
    hints: [
      'Nothing stays where you put it in our house. It rolls.',
      'Our chimney has hoops round it. My uncle makes barrels.',
    ],
    thanks: 'He is asleep in the big one. You can hear him. It booms.',
    light: at(46.6, 25.6),
  },
  {
    house: 'grandmothers',
    name: "Grandmother's house",
    ...at(6.2, 21.2),
    y: STREET,
    hints: [
      'My granny waters the roof. Somebody has to, she says.',
      'There is a flower in a pot, right up on the ridge.',
    ],
    thanks: 'She has kept me a slice. She always keeps a slice. She does not say who for.',
    light: at(5.8, 21.6),
  },
  {
    house: 'ferrymens',
    name: "The ferrymen's house",
    ...at(33.2, 45.6),
    y: STREET,
    hints: [
      'People knock on our window at night, and Father goes out.',
      'There is an oar on our roof, so that people know who to wake.',
    ],
    thanks:
      'He left the oar out. Then he is in. He will want to row you somewhere. Do not let him.',
    light: at(35.2, 39.6),
  },
  {
    house: 'water-house',
    name: 'The Water House',
    ...at(-6.7, 52.8),
    y: STREET,
    hints: [
      'We have six chairs, and one of them is always wet.',
      'It is past the reeds, all by itself, where the boards stop.',
    ],
    thanks: 'You found it! Hardly anybody does. Take a lamp. We have such a lot of lamps.',
    light: at(-5.4, 51.2),
  },
  {
    house: 'potters',
    name: "The potters' house",
    ...at(21.3, 1.8),
    y: STREET,
    hints: [
      'We eat off the good plates. They are the ones that came out wrong.',
      'Our roof is blue. The tiles were a mistake as well.',
    ],
    thanks: 'Blue as anything. You must take a plate. Take two. Please, take some plates.',
    light: at(19.6, 5.2),
  },
];

/** Seeing people home, by the rules of `homeTypes.ts`. */
export const HOMES: HomeRules = {
  place: 'mistmere-fen',
  within: 80,
  strays: STRAYS,
  houses: HOUSES,
  reach: { hand: 2.2, door: 2.4 },
  least: 40,
  lit: { seconds: 170, within: 4.6, area: 'mistmere-within', habitat: 'homelight', wait: 0.5 },
};
