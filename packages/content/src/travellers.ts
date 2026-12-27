import type { AreaId, Habitat } from './types.ts';

/**
 * Fish that are on their way: each is in another water every day of the week, the same
 * one on the same day for every server, and comes round again when the week does. The page
 * of the book that they share is no place. People hear of them, and say where they are
 * today and tomorrow; what such a fish likes is secret, as with any other.
 */

/** The page of the book that travellers are on. */
export const TRAVEL_PAGE: AreaId = 'wayfarers';
/** Its one water, which is nowhere: a traveller bites in the waters of its round. */
export const TRAVEL_WATERS: readonly Habitat[] = [
  { id: 'on-the-way', name: 'On the Way' },
  { id: 'under-a-stray', name: 'Under a stray weather' },
  { id: 'in-the-wake', name: 'Behind the whales' },
  { id: 'once-in-a-life', name: 'Once in a life' },
  { id: 'only-looking-in', name: 'Only looking in' },
];

export interface Stop {
  area: AreaId;
  habitat: string;
  /** As people say it: "today it is {where}". */
  where: string;
}

export interface Traveller {
  /** Its species, by id. */
  fish: string;
  /** Monday first, seven waters, none twice. */
  round: readonly Stop[];
}

/** Somebody who has heard of one: `{where}` is where it is today, `{next}` where it will be tomorrow. */
export interface Hearsay {
  person: string;
  fish: string;
  line: string;
}

export interface TravelRules {
  travellers: readonly Traveller[];
  heard: readonly Hearsay[];
}

const stop = (area: AreaId, habitat: string, where: string): Stop => ({ area, habitat, where });

const HARBOUR = stop('lanternquay', 'harbour', 'in the harbour of Lanternquay');
const ROCKS = stop('lanternquay', 'rocks', 'by the rocks of Lanternquay');
const CHANNELS = stop('open-sea', 'channels', 'in the channels out at sea');
const REEF = stop('open-sea', 'reef', 'over Brokenback Reef');
const DEEP = stop('open-sea', 'deep', 'far out in the deep');
const LAGOON = stop('coral-steps', 'lagoon', 'in the lagoon of Coral Steps');
const DROP = stop('coral-steps', 'drop-off', 'off the edge of Coral Steps');
const REEDS = stop('mistmere-fen', 'candlereeds', 'in the reeds of the Fen');
const GREEN = stop('mistmere-fen', 'sunken-green', 'over the sunken green in the Fen');
const DRIZZLE = stop('near-isles', 'drizzle-water', 'off Drizzle End');
const LEGS = stop('midway-isles', 'under-the-legs', 'under Long Legs');
const ARCHES = stop('midway-isles', 'arch-water', 'by the Whistling Arches');
const MOTHS = stop('midway-isles', 'lamplit-pools', 'in the pools of Mothwick Wood');
const SHORE = stop('emberjaw-caldera', 'warm-shore', 'off the warm shore of Emberjaw');
const FLOES = stop('frostspire-reach', 'floe-water', 'among the floes of Frostspire');
const DREGS = stop('lashings', 'dregs', 'among the ships of Lashings');
const GLASS = stop('ember-isles', 'glass-roots', 'off Glasswrack');

export const TRAVELS: TravelRules = {
  travellers: [
    {
      fish: 'journeyman-salmon',
      round: [HARBOUR, CHANNELS, LAGOON, DRIZZLE, REEDS, LEGS, ROCKS],
    },
    {
      fish: 'poste-restante',
      round: [CHANNELS, ARCHES, REEF, HARBOUR, GREEN, MOTHS, LAGOON],
    },
    {
      fish: 'tinker-turtle',
      round: [REEF, DROP, LEGS, CHANNELS, ARCHES, SHORE, REEDS],
    },
    {
      fish: 'big-top-ray',
      round: [DEEP, SHORE, GREEN, DREGS, FLOES, GLASS, DROP],
    },
  ],
  heard: [
    {
      person: 'bascombe',
      fish: 'journeyman-salmon',
      line: 'There is one that works a day in every harbour. Today it is {where}.',
    },
    {
      person: 'gideon',
      fish: 'journeyman-salmon',
      line: 'It fixed my gate and would not be paid. It said it was due {next} tomorrow.',
    },
    {
      person: 'enid',
      fish: 'poste-restante',
      line: 'That letter with fins has been here and gone. They sent it on. It is {where}.',
    },
    {
      person: 'odalys',
      fish: 'poste-restante',
      line: 'Something with stamps on asked me the way. It is {where} now. It will not like it.',
    },
    {
      person: 'hattie',
      fish: 'tinker-turtle',
      line: 'Hear that? Pans. No? Then it is still {where}. It mends anything but its own.',
    },
    {
      person: 'dorrit',
      fish: 'tinker-turtle',
      line: 'I have a kettle waiting for the tinker. It will be {next} tomorrow.',
    },
    {
      person: 'tamsin',
      fish: 'big-top-ray',
      line: 'The big top is {where} today. I have seen the posters. They swam past.',
    },
    {
      person: 'maud',
      fish: 'big-top-ray',
      line: 'Striped, and as wide as a barn. Today {where}. No refunds.',
    },
    {
      person: 'wenke',
      fish: 'big-top-ray',
      line: 'They say that the circus plays {next} tomorrow. Children still ask for the clown.',
    },
  ],
};
