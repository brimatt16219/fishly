import { STEPS } from './maps/coralSteps.ts';
import { CLIFF, DECK, LAWN, ROCK, SAND } from './maps/rows.ts';
import type { TownsfolkRules } from './types.ts';

/**
 * The people of Lanternquay, Pedlar's Stack and Coral Steps. Each stands in one spot all day and greets a
 * player who comes near; talking to them shows their lines. Every line must be
 * true of the game as it is: change a line when the rule it speaks of changes.
 * Their quests come in milestone 3, and the shipwright brings out boats in
 * milestone 2.
 *
 * Their models are `townsfolk-<id>` and `townsfolk-<id>-head`, built by
 * tools/models/townsfolk.py. They stand in the walk map's way like any prop.
 */
export const TOWNSFOLK: TownsfolkRules = {
  greetReach: 6,
  people: [
    {
      id: 'hattie',
      name: 'Hattie Oakum',
      role: 'Shipwright',
      area: 'lanternquay',
      // At the root of the boat dock, by the crates, looking down the harbour road.
      x: 22.6,
      y: LAWN,
      z: 5.0,
      turn: -90,
      reach: 2.2,
      greeting: 'Mind the shavings!',
      lines: [
        'I build the boats on this island, and mend what the sea sends back.',
        'Step onto the boat dock, just here, and I will show you what is for sale. A rowboat is not much money.',
        'Once it is yours it is yours for good. Call it from here or from the end of the old quay, and it comes round.',
        'Friends can hop aboard and fish from the deck, as long as you hold her still.',
      ],
    },
    {
      id: 'bascombe',
      name: 'Old Bascombe',
      role: 'Old fisher',
      area: 'lanternquay',
      // On the old quay's pier, at its west edge, a few steps from where players arrive.
      x: 1.0,
      y: DECK,
      z: 14.8,
      turn: 90,
      reach: 2.2,
      greeting: 'Bite is on, if you are patient.',
      lines: [
        'Sixty years I have fished off these boards.',
        'Never strike at a nibble. Wait till the bobber goes right under.',
        'When a fish runs, keep the bar over it and let it tire before you do.',
      ],
    },
    {
      id: 'petra',
      name: 'Petra Sallow',
      role: 'Stallholder',
      area: 'lanternquay',
      // Between the two stalls on the west side of the market lane.
      x: 8.4,
      y: LAWN,
      z: -10.0,
      turn: 90,
      reach: 2.2,
      greeting: 'Fresh off the boats!',
      lines: [
        'The fish stall on the green by the old quay buys whatever you land.',
        'Price goes by weight: a heavy fish of a kind fetches more than a light one.',
        'Mark your best fish as favourites in the bag, so you never sell one by mistake.',
      ],
    },
    {
      id: 'ambrose',
      name: 'Ambrose Tenley',
      role: 'Curator',
      area: 'lanternquay',
      // West of the aquarium hall's doors, far enough off that the doors keep their own button.
      x: 6.2,
      y: LAWN,
      z: -19.6,
      turn: 90,
      reach: 2.2,
      greeting: 'Open at last. Come and see!',
      lines: [
        'Every angler of level 8 has an aquarium hall of their own behind these doors, and I keep them all.',
        'Bring your best fish in your bag. They live as long in a tank as you care to look at them.',
        'I mean to see one of every fish these waters hold. Perhaps in your hall.',
      ],
    },
    {
      id: 'morwen',
      name: 'Morwen Hale',
      role: 'Lighthouse keeper',
      area: 'lanternquay',
      // On the cliff top, before the lighthouse, looking towards the stairs.
      x: 34.4,
      y: CLIFF,
      z: 0.8,
      turn: -150,
      reach: 2.2,
      greeting: 'Grand view from up here.',
      lines: [
        'I keep the light burning from dusk till dawn.',
        'Some fish bite best after dark. The light keeps night fishers company.',
        'The stairs below the cliff are the only way up. Mind your step.',
      ],
    },
    {
      id: 'gideon',
      name: 'Gideon Burr',
      role: 'Woodcutter',
      area: 'lanternquay',
      // Before his cottage at the edge of the wood, by the west road.
      x: -10.6,
      y: LAWN,
      z: -0.6,
      turn: 0,
      reach: 2.2,
      greeting: 'Fine day for it.',
      lines: [
        'I cut what the storms bring down, and no more.',
        'The stream runs in from the sea and fills the pond. Nothing in either takes a hook.',
        'Cross by the footbridge. The stream is deeper than it looks.',
      ],
    },
    {
      id: 'nell',
      name: 'Nell Tidewell',
      role: 'Beachcomber',
      area: 'lanternquay',
      // On the south beach, looking up towards the island.
      x: 0.6,
      y: SAND,
      z: -48.4,
      turn: 10,
      reach: 2.2,
      greeting: 'Found anything good?',
      lines: [
        'The tide leaves all sorts on this beach.',
        'Fish keep to their own water. What bites in the shallows is not what bites in the harbour.',
        'Try the rocks below the cliff too. They have fish of their own.',
      ],
    },
    {
      id: 'pip',
      name: 'Pip',
      role: 'Pond fisher',
      area: 'lanternquay',
      // On the bank south-east of the pond, looking at the water.
      x: -1.6,
      y: LAWN,
      z: -21.4,
      turn: -53,
      reach: 2.2,
      greeting: 'Shh! You will scare them.',
      lines: [
        'I am fishing the pond. Nothing has bitten yet.',
        'Grandad says the pond is too still for fish. I think they are just shy.',
        'When I am bigger I will fish off the end of the old quay.',
      ],
    },
    {
      id: 'tamsin',
      name: 'Tamsin Rook',
      role: 'Sea trader',
      area: 'lanternquay',
      // On Pedlar's Stack, out at sea, between the hut and the jetty.
      x: 98.6,
      y: ROCK,
      z: 189.6,
      turn: -30,
      reach: 2.0,
      greeting: 'A sail! Come and trade.',
      lines: [
        'Bag full? I pay what the stall on Lanternquay pays, and it saves you the sail home.',
        'I keep bait in the barrel at the other end of the hut. Rods and bobbers you must buy in town.',
        'Every islet has a landing bell. Ring it and your boat comes round, wherever you left it.',
        'No boat of your own? Ring it all the same, and someone will take you home.',
      ],
    },
    // The people of Coral Steps, out at sea.
    {
      id: 'marisol',
      name: 'Marisol Quill',
      role: 'Fish buyer',
      area: 'lanternquay',
      // Beside the blue stall in the village.
      x: 112.7,
      y: STEPS.step1,
      z: 387.6,
      turn: 30,
      reach: 2,
      greeting: 'What did the sea give you?',
      lines: [
        'I buy at this blue stall, and I pay what they pay on Lanternquay.',
        'A basket goes down to the boats by the rope lift. My knees thank whoever built it.',
        'The bell on the beach calls your boat. For fish, try the pools: each step has its own.',
      ],
    },
    {
      id: 'corin',
      name: 'Corin Vask',
      role: 'Rod maker',
      area: 'lanternquay',
      // Beside the red stall.
      x: 121.4,
      y: STEPS.step1,
      z: 387.8,
      turn: -10,
      reach: 2,
      greeting: 'Careful, that one is still wet.',
      lines: [
        'I make rods, and every one on the stall is for sale. A rod must suit the hand.',
        'The Buttress will lift anything and hurry for nothing. The Spillway is the other way about.',
        'The Reefheart I did not make. It goes to someone who knows half the fish of these steps.',
      ],
    },
    {
      id: 'odalys',
      name: 'Odalys Fenn',
      role: 'Coral gardener',
      area: 'lanternquay',
      // Among the racks on the beach, by the lagoon.
      x: 119.9,
      y: SAND,
      z: 397,
      turn: 40,
      reach: 2.2,
      greeting: 'Mind the little ones!',
      lines: [
        'I grow coral from cuttings, and plant it out when it can stand up to the waves.',
        'Here it grows out of the water too. Nobody told it that it should not.',
        'Wade along under the lowest fall and you come to a cove. Someone left a marble there.',
      ],
    },
    {
      id: 'ilo',
      name: 'Keeper Ilo',
      role: 'Shrine keeper',
      area: 'lanternquay',
      // At the top, before the shrine.
      x: 121.8,
      y: STEPS.summit,
      z: 358,
      turn: 20,
      reach: 2.2,
      greeting: 'Softly. Someone slept here.',
      lines: [
        'This was a stair for a god who came down to bathe. One night it lay down here and slept.',
        'When it woke it left its pillow, its jug and one sandal buckle. The jug has not run dry since.',
        'People tie a ribbon to the rail for a dream they would like back.',
      ],
    },
    {
      id: 'tobias',
      name: 'Tobias Wren',
      role: 'Painter',
      area: 'lanternquay',
      // At an easel on the second step, over the village.
      x: 124.2,
      y: STEPS.step2,
      z: 378.2,
      turn: 20,
      reach: 2.2,
      greeting: 'Hold still, the light is good.',
      lines: [
        'Every step has its own colour of water. I have run out of blue twice this week.',
        'Pale over the sand, green over the reef, and then all at once nearly black, where the stair breaks off.',
        'Come back at dusk, when the windows light up in the stone.',
      ],
    },
    {
      id: 'fig',
      name: 'Fig',
      role: 'Puddle expert',
      area: 'lanternquay',
      // By the footprint, on the first step.
      x: 101.6,
      y: STEPS.step1,
      z: 387.4,
      turn: 60,
      reach: 2,
      greeting: 'It is a FOOT!',
      lines: [
        'This puddle is a footprint. Look, those are the toes!',
        'I can lie down in the heel with my arms out. I measured.',
        'Nobody has found the other foot. I think it is hopping.',
      ],
    },
  ],
};
