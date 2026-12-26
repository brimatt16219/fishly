import type { AreaId, TimeOfDay } from './types.ts';

/**
 * Seals, walruses, penguins, manatees and dolphins (task 5.121). None is ever hooked: it has
 * hold of the float, comes up to see who is at the other end, and is let go again, always. So
 * it never lies in a bag, is never sold, traded or given, and wears no coat. What it brought up
 * from the bottom, a few coins, is left beside the float. The book keeps whom one has met.
 * How often one comes is secret (`secret/seaAnimals.ts`).
 */
export interface SeaAnimal {
  /** Its species, by id. */
  fish: string;
  /** Where it comes by, what the book says of that, and the hours it is about, if not all. */
  waters: readonly { area: AreaId; habitat: string }[];
  where: string;
  time?: readonly TimeOfDay[];
  /** What it does before it goes, on the card. */
  goes: string;
}

export interface SeaAnimalRules {
  /** Seconds it looks up out of the water before it goes, and seconds of those before its card comes. */
  looks: number;
  alone: number;
  /** Said under each. */
  letGo: string;
  animals: readonly SeaAnimal[];
}

export const SEA_ANIMALS: SeaAnimalRules = {
  looks: 5.5,
  alone: 2.6,
  letGo: 'Let go again, as always',
  animals: [
    {
      fish: 'drift-seal',
      waters: [
        { area: 'frostspire-reach', habitat: 'floe-water' },
        { area: 'frostspire-reach', habitat: 'green-deep' },
        { area: 'open-sea', habitat: 'reef' },
      ],
      where: 'Among the floes of Frostspire Reach, and over the reef out at sea',
      goes: 'It only wanted to know who was up here.',
    },
    {
      fish: 'ice-edge-walrus',
      waters: [
        { area: 'frostspire-reach', habitat: 'floe-water' },
        { area: 'frostspire-reach', habitat: 'green-deep' },
      ],
      where: 'Among the floes of Frostspire Reach, by day and at dusk',
      time: ['day', 'dusk'],
      goes: 'It gave the float back, and sighed, and sank.',
    },
    {
      fish: 'ledge-penguin',
      waters: [{ area: 'frostspire-reach', habitat: 'floe-water' }],
      where: 'Among the floes of Frostspire Reach, at dawn and by day',
      time: ['dawn', 'day'],
      goes: 'It took one look round and went on with its morning.',
    },
    {
      fish: 'meadow-manatee',
      waters: [
        { area: 'mistmere-fen', habitat: 'candlereeds' },
        { area: 'mistmere-fen', habitat: 'sunken-green' },
        { area: 'swelter', habitat: 'steeped-river' },
      ],
      where: 'In the reeds of Mistmere Fen and the river of Swelter, from dusk on',
      time: ['dusk', 'night'],
      goes: 'It had mistaken the float for a flower. No harm done.',
    },
    {
      fish: 'bow-dolphin',
      waters: [
        { area: 'open-sea', habitat: 'channels' },
        { area: 'open-sea', habitat: 'deep' },
        { area: 'open-sea', habitat: 'reef' },
      ],
      where: 'Anywhere out at sea, at dawn and by day',
      time: ['dawn', 'day'],
      goes: 'It whistled twice, which is a name, and was gone.',
    },
  ],
};

/** The animal that a species is, or nothing for a fish. */
export const seaAnimalOf = (fishId: string): SeaAnimal | undefined =>
  SEA_ANIMALS.animals.find(({ fish }) => fish === fishId);
