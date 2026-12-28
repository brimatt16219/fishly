import type { EnoughRules } from './enoughTypes.ts';
import shape from './insides/enoughInside.json' with { type: 'json' };
import { FLATS_CHAIR, SKYGLASS_FLATS } from './places/skyglassFlats.ts';

const { sea: flats } = SKYGLASS_FLATS;

/** Enough, as `enoughTypes.ts` explains it. First-pass numbers, all Proposed. */
export const ENOUGH: EnoughRules = {
  room: 'enough',
  area: 'late-isles',
  level: 130,
  corners: [
    {
      id: 'fish',
      from: {
        by: 'fish',
        area: 'stormcrown-isles',
        rarities: ['rare', 'epic', 'legendary', 'mythic'],
      },
      found: 'It had something in its cheek: the corner of a map, drawn in gold.',
      clue: 'One was swallowed under the crown of the storm, by a fish that thinks itself something better.',
    },
    {
      id: 'chest',
      from: { by: 'chest' },
      found: 'And flat against the lid of the chest: the corner of another map, drawn in gold.',
      clue: 'One lies in a chest, and only a poorer map than this knows where.',
    },
    {
      id: 'trap',
      from: { by: 'trap' },
      found: 'Somebody has papered this trap from inside, with the corner of a map drawn in gold.',
      clue: 'One went into a trap on the sea bed. Whoever lives there has hung it on the wall.',
    },
    {
      id: 'job',
      from: { by: 'job' },
      found: 'Your pay comes wrapped in paper. It is the corner of a map, drawn in gold.',
      clue: 'One is wages by now. Do what the boards in the towns ask, and look at the wrapping.',
    },
    {
      id: 'chair',
      from: {
        by: 'look',
        x: flats.x + FLATS_CHAIR.x,
        z: flats.z + FLATS_CHAIR.z,
        reach: 1.8,
        label: 'Look under the chair',
      },
      found: 'Folded under one leg, so that it does not rock: the corner of a map, drawn in gold.',
      clue: 'One keeps a chair from rocking, on a shore that is mostly sky.',
    },
  ],
  haze: { x: 400, z: 1120, enters: 15, outside: 30 },
  arrives: { x: 0, z: 33, facing: 180 },
  leaves: 38,
  scales: {
    ...shape.spots.scales,
    reach: 2.2,
    worth: { common: 3, uncommon: 2, rare: 1 },
    gilt: ['another-gold-one', 'eighteen-carp', 'heavy-purse', 'the-golden-mean', 'gilt-complex'],
    plain: {
      'grey-comfort': 4,
      'brown-study': 5,
      'nothing-special': 6,
      'plain-truth': 8,
      'quite-enough': 12,
    },
    aDay: 12,
    minutes: 0.2,
    drawer: { minutes: 4, bait: { id: 'silver-minnow', count: 8 } },
  },
  words: {
    first:
      'A map has four corners. This one has five. Captain Maybury, on Lashings, has a table for such things.',
    whole: 'That is all five. Lay them out on the map table of Lashings.',
    laid: 'It leads into a bank of haze, far to the south, where no chart has anything. Now yours has a mark.',
    seen: 'A bank of haze, all by itself. It is gold along the edges, and the sun is somewhere else.',
    in: 'You hold up the map. The haze reads it, twice, and lets you by. Everything is very yellow.',
    guest:
      'Somebody aboard has the map, so the haze lets you in as company. Alone you would need your own.',
    out: 'The haze shuts behind you. The sea has never been so nicely blue.',
    turned:
      'The haze thickens, and thins, and you are sailing the way you came. It wants to see a map first.',
    bare: 'Four legs, and a chip of wood under one of them.',
    weighed: 'Down goes the pan, as if it had waited for that all year.',
    gilt: 'You lay {fish} on the pan. The pan goes UP. Gold weighs nothing here. There is too much of it.',
    drawer:
      'The pan is down as far as it goes, and a drawer slides out: plain bait, for something plain.',
    full: 'The pan is down for today. Tomorrow it will have forgotten.',
    none: 'Gold scales, one pan. It wants a plain fish, that nobody would look at twice. You have none.',
  },
};
