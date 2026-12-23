import { EMBERJAW_FOLK } from './caldera.ts';
import { FROST_FOLK } from './frostFolk.ts';
import { CUP_FOLK } from './insides/coralTale.ts';
import { QUAY_FOLK } from './insides/quayTale.ts';
import { STEPS } from './maps/coralSteps.ts';
import { BANK } from './maps/mistmereFen.ts';
import { CLIFF, DECK, LAWN, ROCK, SAND, TERRACE } from './maps/rows.ts';
import { BELLOWS_FOLK } from './places/bellowsFolk.ts';
import { EMBER_FOLK } from './places/emberFolk.ts';
import { FAR_FOLK } from './places/farFolk.ts';
import { ISLES_FOLK } from './places/midwayFolk.ts';
import { NEAR_FOLK } from './places/nearFolk.ts';
import { provingFolk } from './places/provingGround.ts';
import { QUARTERHOLM_FOLK } from './places/quarterholmFolk.ts';
import { SLAGWATER_FOLK } from './places/slagwaterFolk.ts';
import { TRADE_FOLK } from './places/tradeFolk.ts';
import { WHISTLING_ARCHES } from './places/whistlingArches.ts';
import type { TownsfolkRules } from './types.ts';

const ARCHES_AT = WHISTLING_ARCHES.sea;

/**
 * The people of Lanternquay, Pedlar's Stack, Coral Steps, Mistmere Fen and Emberjaw Caldera (`caldera.ts`). Each stands in one spot all day and greets a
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
      id: 'ida',
      name: 'Ida Fairlead',
      role: 'Guild clerk',
      area: 'lanternquay',
      // Between the four statues, looking out to the harbour road.
      x: 16.7,
      y: LAWN,
      z: -14.9,
      turn: 90,
      // Her desk stands between.
      reach: 2.8,
      greeting: 'Looking for company?',
      lines: [
        'A guild is people who fish the better for knowing each other. I keep the books for all of them.',
        'Level 15 will do to join one. To start your own, come at level 50 with 50,000 coins.',
        'Great catches and the goal of the week add to the rating. Every month begins a clean page.',
        'The four statues wear the crests of last month. The crests change. The bronze is patient.',
        'One hour in every four, one fish counts for far more. Your guild page says which, and when.',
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
        'The door is open. It is 112 steps to the lamp, and you can see your own house from there.',
        'On a clear night there is a red light, far out to the north-east. It is no lighthouse. It breathes.',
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
        'The bench by my door is for anybody. Bring your own wood.',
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
        'A man tied up to a rock one night, just east of here. He woke up just west of here. Ask the gulls.',
        'Far out to the north-east there is an island that snores. They pay in warm coins. Lovely people.',
      ],
    },
    {
      id: 'enid',
      name: 'Enid Tallow',
      role: 'Altar keeper',
      area: 'lanternquay',
      // On Tidelight Knoll, beside the arch in the foot of the shrine.
      x: 193,
      y: TERRACE,
      z: -167.2,
      turn: 50,
      reach: 2,
      greeting: 'Do you hear it too?',
      lines: [
        'There is a stair under the shrine, and at the foot of it a stone that whispers to rods.',
        'Come back at level 30 and buy a candle. Before that it only gives people a headache.',
        'It wakes at dusk and sleeps at dawn. I have never had a morning job.',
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
        'One foot is here. I think about the other one a LOT.',
      ],
    },
    ...CUP_FOLK,
    ...QUAY_FOLK,
    ...ISLES_FOLK,
    {
      id: 'emlyn',
      name: 'Emlyn Toll',
      role: 'Bell keeper',
      area: 'lanternquay',
      // On the quay, by the jetty that leads to the bell.
      x: -288.9,
      y: BANK,
      z: -217,
      turn: -135,
      reach: 2.2,
      greeting: 'Mind the rope. It minds you.',
      lines: [
        'One bell up here. Now look at the water under it and count again.',
        'Where the old boards stop short, ring the bell. What has a pale edge will hold you. Mist will not.',
        'She rests two minutes between rings. So do I. It is the only thing we agree on.',
      ],
      after: {
        quest: 'the-second-bell',
        line: 'I hear her at night now, a long way down. I still count two bells. I count them more cheerfully.',
      },
    },
    {
      id: 'dorrit',
      name: 'Dorrit Slake',
      role: 'Fish buyer',
      area: 'lanternquay',
      // Behind her counter, facing the pier.
      x: -284.3,
      y: BANK,
      z: -216.5,
      turn: 45,
      reach: 2,
      greeting: 'Lift your feet, love. Thank you.',
      lines: [
        'I buy by the pier, and I pay what they pay on Lanternquay. Bait is in the barrel past the umbrella.',
        'The square lamps are ours. The round blue ones are not, and you should not follow them. I do.',
        'My doormat got up one morning and swam away. You would be surprised how common that is.',
      ],
      after: {
        quest: 'a-new-doormat',
        line: 'He is settling in. He moved an inch on Thursday, and we were all very proud.',
      },
    },
    {
      id: 'jory',
      name: 'Jory Withy',
      role: 'Rod maker',
      area: 'lanternquay',
      // Before the mouth of the reed hall.
      x: -301.9,
      y: BANK,
      z: -190.2,
      turn: 90,
      reach: 2,
      greeting: 'Hush. That reed is nearly a rod.',
      lines: [
        'Everything in the hall is for sale, except the hall. My father grew the hall.',
        'The Ferrypole does a bit of everything. The Moonrake waits for somebody who knows half our fish.',
        'Great-grandmother hid something the night the water came. We have looked under everything that floats.',
      ],
      after: {
        quest: 'what-grandmother-hid',
        line: 'We have stopped looking under things. The whole family is at a loss for what to do on Sundays.',
      },
    },
    {
      id: 'linnet',
      name: 'Linnet Kilner',
      role: 'Mask mender',
      area: 'lanternquay',
      // Between her bench and the rack of faces.
      x: -291.8,
      y: BANK,
      z: -246.3,
      turn: -15,
      reach: 2.2,
      greeting: 'Come closer, the kiln is warm.',
      lines: [
        'I mend with gold, so that nobody can pretend it never broke.',
        'The rare fish here wear white faces. My family made three once, and none of them was for a fish.',
        "The yard across the water was the bell-wright's. There is no way over. There used to be.",
      ],
      after: {
        quest: 'the-second-bell',
        line: 'Five lamps, each looking at the next. I have hung the pattern over the kiln, the right way up at last.',
      },
    },
    {
      id: 'wick',
      name: 'Wick',
      role: 'Lamplighter',
      area: 'lanternquay',
      // By the landing lamp, where people step ashore.
      x: -281.1,
      y: BANK,
      z: -212.3,
      turn: 45,
      reach: 2.2,
      greeting: 'I am allowed up this late.',
      lines: [
        'I light every lamp in Mistmere. When I get to the last one, the first one wants me again.',
        'The old houses used to say good night one at a time. Ring the bell and watch the windows.',
        'Past the reeds there is a house that is only in the water. I waved. It waved.',
      ],
      after: {
        quest: 'good-night-mistmere',
        line: 'I say good night first now, so that they need not start.',
      },
    },
    {
      id: 'posset',
      name: 'Aunt Posset',
      role: 'Cook',
      area: 'lanternquay',
      // At the table before the one dry house.
      x: -267.1,
      y: BANK,
      z: -234.6,
      turn: -15,
      reach: 2.2,
      greeting: 'Sit. You look thin.',
      lines: [
        'My kettle goes on that chimney. Nobody lives under it. It is always warm.',
        'This house never flooded. We gave a stranger a chair once. That is all I was ever told.',
        'I lay six places, and five of us come. The sixth plate is always clean by morning.',
      ],
      after: {
        quest: 'one-fish-short',
        line: 'There is a chair with your name on it under the long roof. Ring the bell and go and sit down.',
      },
    },
    ...EMBERJAW_FOLK,
    ...FROST_FOLK,
    {
      id: 'bryony',
      name: 'Bryony Fetch',
      role: 'Timekeeper',
      area: 'lanternquay',
      // Beside the slate, where she can hear all three arches.
      x: ARCHES_AT.x - 7.9,
      y: ROCK,
      z: ARCHES_AT.z + 2.9,
      turn: 10,
      reach: 2.2,
      greeting: 'Hush a moment. There.',
      lines: [
        'Three arches and one wind. A breath plays the small one, a breeze the middle one, a gale the great one.',
        'Look at the brass fish on the vane. It swims towards whichever is humming, and so do the others.',
        'I keep my eyes shut to keep the time. You would be surprised what people look like doing it the other way.',
        'North under the small arch, south under the middle, north under the great one. Then home the same way.',
      ],
      after: {
        quest: 'before-the-echo',
        line: 'I still have your time in my ear. It hums a little, on quiet evenings.',
      },
    },
    ...NEAR_FOLK,
    ...QUARTERHOLM_FOLK,
    ...FAR_FOLK,
    ...SLAGWATER_FOLK,
    ...BELLOWS_FOLK,
    ...EMBER_FOLK,
    ...TRADE_FOLK,
    ...(globalThis.__FISHLY_PROVING__ ? provingFolk() : []),
  ],
};
