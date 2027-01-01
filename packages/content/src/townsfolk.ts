import { EMBERJAW_FOLK } from './caldera.ts';
import { CHOIR_FOLK } from './choirFolk.ts';
import { CHOIR_TOWNSFOLK } from './choirTown.ts';
import { CORAL_TOWNSFOLK } from './coralTown.ts';
import { DANGLES_FOLK } from './danglesFolk.ts';
import { DANGLES_TOWNSFOLK } from './danglesTown.ts';
import { DAYLIGHT_FOLK } from './daylightFolk.ts';
import { DAYLIGHT_MORE_FOLK } from './daylightTale.ts';
import { FEN_TOWNSFOLK } from './fenTown.ts';
import { FROST_FOLK } from './frostFolk.ts';
import { FROST_TOWNSFOLK } from './frostTown.ts';
import { GODSDEEP_FOLK } from './godsdeepFolk.ts';
import { GODSDEEP_TOWNSFOLK } from './godsdeepTown.ts';
import { GUEST_FOLK } from './guestBerth.ts';
import { HALF_MADE_FOLK } from './halfMadeFolk.ts';
import { HALF_PINT_FOLK } from './halfPintFolk.ts';
import { HALF_PINT_LOWER_FOLK } from './halfPintLowerFolk.ts';
import { HALF_PINT_UPPER_FOLK } from './halfPintUpperFolk.ts';
import { INN_FOLK } from './innFolk.ts';
import { CANDLE_FOLK } from './insides/candleFolk.ts';
import { CARRIED_FOLK } from './insides/carriedFolk.ts';
import { CLOAKROOM_FOLK } from './insides/cloakroomFolk.ts';
import { CUP_FOLK } from './insides/coralTale.ts';
import { CITY_FOLK } from './insides/crookgableTale.ts';
import { EAR_FOLK } from './insides/emberTale.ts';
import { MOSS_FOLK } from './insides/fenTale.ts';
import { GEODE_FOLK } from './insides/geodeFolk.ts';
import { KEEL_FOLK } from './insides/hollowkeelTale.ts';
import { LASH_WITHIN_FOLK } from './insides/lashTale.ts';
import { QUAY_FOLK } from './insides/quayTale.ts';
import { WINTER_FOLK } from './insides/restOfWinterFolk.ts';
import { UNDERSOLD_FOLK } from './insides/undersoldTale.ts';
import { UNLANDED_FOLK } from './insides/unlandedTale.ts';
import { CRUST_FOLK } from './insides/upperCrustFolk.ts';
import { JAW_TOWNSFOLK } from './jawTown.ts';
import { LATE_FOLK } from './lateFolk.ts';
import { STEPS } from './maps/coralSteps.ts';
import { BANK } from './maps/mistmereFen.ts';
import { at } from './maps/quayPlaces.ts';
import { CLIFF, DECK, LAWN, ROCK, SAND } from './maps/rows.ts';
import { withNoticed } from './noticed.ts';
import { DOORMAN } from './nuisance.ts';
import { OTHER_FOLK } from './otherFolk.ts';
import { PASSENGERS } from './passengers.ts';
import { BELLOWS_FOLK } from './places/bellowsFolk.ts';
import { BRUSHWORK_FOLK } from './places/brushworkFolk.ts';
import { BURNISHAW_FOLK } from './places/burnishawTale.ts';
import { COPPERWOOD_FOLK } from './places/copperwoodFolk.ts';
import { DUSKQUILL_FOLK } from './places/duskquillTale.ts';
import { EBB_FOLK } from './places/ebbFolk.ts';
import { EMBER_FOLK } from './places/emberFolk.ts';
import { ENOUGH_FOLK } from './places/enoughFolk.ts';
import { EVENING_FOLK } from './places/eveningFolk.ts';
import { FAR_FOLK } from './places/farFolk.ts';
import { FLEETING_FOLK } from './places/fleetingFolk.ts';
import { FORT_FOLK } from './places/fortFolk.ts';
import { GLASS_FOLK } from './places/glassFolk.ts';
import { GLOWERING_FOLK } from './places/gloweringTale.ts';
import { GRACEFALL_FOLK } from './places/gracefallTale.ts';
import { HIGHLORN_FOLK } from './places/highlornTale.ts';
import { LASHINGS_FOLK } from './places/lashingsFolk.ts';
import { LENDING_FOLK } from './places/lendingFolk.ts';
import { LODESTONE_FOLK } from './places/lodestoneFolk.ts';
import { LONGWHILE_FOLK } from './places/longwhileTale.ts';
import { LOOKOUT_FOLK } from './places/lookout.ts';
import { LOWERING_FOLK } from './places/loweringFolk.ts';
import { ISLES_FOLK } from './places/midwayFolk.ts';
import { NEAR_FOLK } from './places/nearFolk.ts';
import { NODAWAY_FOLK } from './places/nodawayTale.ts';
import { OWL_FOLK } from './places/owlightTale.ts';
import { provingFolk } from './places/provingGround.ts';
import { QUARTERHOLM_FOLK } from './places/quarterholmFolk.ts';
import { ROSE_FOLK } from './places/rosewaterTale.ts';
import { SEVEN_FOLK } from './places/sevenFolk.ts';
import { SHRINE_Y } from './places/simmerdown/at.ts';
import { SIMMER_FOLK } from './places/simmerdownTale.ts';
import { SLAGWATER_FOLK } from './places/slagwaterFolk.ts';
import { THUNDERHEARTH_FOLK } from './places/thunderhearthTale.ts';
import { TOAD_FOLK } from './places/toadFolk.ts';
import { TRADE_FOLK } from './places/tradeFolk.ts';
import { UNMOVED_FOLK } from './places/unmovedFolk.ts';
import { UPBEAT_FOLK } from './places/upbeatFolk.ts';
import { WHISTLING_ARCHES } from './places/whistlingArches.ts';
import { POSTHASTE } from './posthaste.ts';
import { QUAY_TOWNSFOLK } from './quayTown.ts';
import { withQuietWord } from './quietStory.ts';
import { SHELTER_FOLK } from './shelter.ts';
import { STORM_FOLK } from './stormFolk.ts';
import { STORM_TOWNSFOLK } from './stormTown.ts';
import { SWALLOW_FOLK } from './swallow.ts';
import { SWELTER_FOLK } from './swelterFolk.ts';
import { SWELTER_MORE_FOLK } from './swelterTale.ts';
import { TURTLE_FOLK } from './turtle.ts';
import type { TownsfolkRules, Townsperson } from './types.ts';
import { UNDERTOW_FOLK } from './undertowFolk.ts';

const ARCHES_AT = WHISTLING_ARCHES.sea;

const PEOPLE: readonly Townsperson[] = [
  {
    id: 'hattie',
    name: 'Hattie Oakum',
    role: 'Shipwright',
    area: 'lanternquay',
    // At the root of the boat dock, looking along the harbour's front.
    ...at.boatDock(1.8, -3.4),
    y: LAWN,
    turn: -90,
    reach: 2.2,
    pose: 'works',
    greeting: 'Mind the shavings!',
    lines: [
      'I build the boats on this island, and mend what the sea sends back.',
      'Step onto the boat dock, just here, and I will show you what is for sale. A rowboat is not much money.',
      'Once it is yours it is yours for good. Call it from here or from the end of the old quay, and it comes round.',
      'Friends can hop aboard and fish from the deck, as long as you hold her still.',
    ],
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'Is she tied up?',
        line: 'That knocking is a boat that would like to come in. I tell them all the same thing: you are a boat.',
      },
      {
        when: { owns: 'bathtub' },
        line: 'I have built ships, and you go about in a bathtub. I am not hurt. I did the plug myself.',
      },
      {
        when: { owns: 'old-galleon' },
        line: 'That galleon of yours leaks in four places. I know all four. I put two of them there, for balance.',
      },
      {
        when: { done: 'a-parcel-for-tamsin', days: 2 },
        line: 'Tamsin has written about the hinge. One word: "Squeaks." That is thanks, where Tamsin comes from.',
      },
      {
        when: { done: 'one-bed-too-many', days: 1 },
        line: 'So Cuthbert has a bed. He gave me leave to dig his hut a cellar, once. It stands on a rock.',
      },
      {
        when: { been: 'raftmarket' },
        line: 'Osric Lash has four hundred knots in that market of his. I would have used nine nails.',
      },
      {
        when: { owns: 'rowboat', number: { of: 'places', least: 1, most: 4 } },
        line: 'A boat, and where to? West, a little south. Lamps on masts. They are all mad there, but the soup is good.',
      },
      {
        when: { been: 'lashings' },
        line: 'Tully Splice does not hold with nails. I send him one every year, in a box, with a ribbon on it.',
      },
      {
        when: { number: { of: 'places', least: 12 } },
        line: 'You have landed on {n} islands. I can read every one of them off your boots.',
      },
    ],
  },
  {
    id: 'ida',
    name: 'Ida Fairlead',
    role: 'Guild clerk',
    area: 'lanternquay',
    // On the west side of the square of the four statues, looking across it.
    ...at.guilds(-7.1),
    y: LAWN,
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
    says: [
      {
        when: { time: ['night'] },
        greet: 'Still open. Just about.',
        line: 'I do the sums at night. The numbers have stopped fidgeting by then.',
      },
      {
        when: { friend: true },
        greet: 'Two of you! Hold still.',
        line: 'Some of my best guilds began with two people and a disagreement.',
      },
      {
        when: { number: { of: 'level', least: 15, most: 49 } },
        line: 'Have you a guild yet? I ask everybody. It is that, or the weather.',
        replies: [
          { say: 'I fish alone.', answer: 'So does everybody. They only do it closer together.' },
          {
            say: 'What would I get from one?',
            answer:
              'A chat across every sea, a goal for the week, and people who ask where you have been.',
          },
          {
            say: 'Not now. I am worn out.',
            answer:
              'Then sit by a statue. They will not ask you anything, and they are very good at it.',
          },
        ],
        off: 'I will put a question mark!',
      },
      {
        when: { number: { of: 'level', least: 50 } },
        line: 'Level {n}. You could found a guild of your own, if you had 50,000 coins and no wish for quiet.',
      },
      {
        when: { done: 'nobody-in-particular', days: 2 },
        line: 'Two more have refused to join us since. It is the best month we have ever had.',
      },
    ],
  },
  {
    id: 'bascombe',
    name: 'Old Bascombe',
    role: 'Old fisher',
    area: 'lanternquay',
    // On the old quay's pier, at its west edge, a few steps from where players arrive.
    ...at.pier(-1, 7.4),
    y: DECK,
    turn: 90,
    reach: 2.2,
    pose: 'sits',
    neck: 1.02,
    greeting: 'Bite is on, if you are patient.',
    lines: [
      'Sixty years off these boards. See a dark shape swim by? Put your bobber down beside it.',
      'Never strike at a nibble. Wait till the bobber goes right under.',
      'When a fish runs, keep the bar over it and let it tire before you do.',
    ],
    says: [
      {
        when: { number: { of: 'lost', least: 1 } },
        line: 'Got away, did it? A card came for me once. I burnt it. Two hands were left in the grate, held apart.',
      },
      {
        when: { time: ['dawn'] },
        greet: 'Early. Good.',
        line: 'The best of the day is the part before anybody has an opinion about it.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain brings them up sooner. It also brings up everybody who would like to tell you so.',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: 'You have let {n} get away. I stopped counting mine at four thousand. Those are the ones I remember.',
      },
      {
        when: { rod: 'driftwood-rod', number: { of: 'rods', least: 2 } },
        line: 'You could have brought any rod you like, and you brought the driftwood. We shall get on.',
      },
      {
        when: { met: 'long' },
        greet: 'There you are.',
        line: 'I thought you had drowned, or got a job. Nothing has happened here, and I can tell you all of it.',
      },
      {
        when: { hunt: 'here', which: 'long-lantern' },
        greet: 'Do not point. They are shy.',
        line: 'My father took one of those lights home once. It sat and looked at the lamp all night. He rowed it back.',
      },
      {
        when: { done: 'the-old-stick', days: 2 },
        line: 'I saw you stand there. I have told nobody. Well, I told Nell.',
      },
      {
        when: { done: 'a-card-for-linus', days: 1 },
        line: 'Linus read me my own card, and asked me what I thought of it. I said that it was fair.',
      },
    ],
  },
  {
    id: 'petra',
    name: 'Petra Sallow',
    role: 'Stallholder',
    area: 'lanternquay',
    // Between the two stalls on the west side of the market street.
    ...at.market(-3.7, -3),
    y: LAWN,
    turn: 90,
    reach: 2.2,
    greeting: 'Fresh off the boats!',
    lines: [
      'The fish stall on the quay buys whatever you land.',
      'Price goes by weight: a heavy fish of a kind fetches more than a light one.',
      'Mark your best fish as favourites in the bag, so you never sell one by mistake.',
    ],
    says: [
      {
        when: { carrying: { rarity: 'legendary' } },
        greet: 'What have you GOT in there?',
        line: 'There is something in that bag worth more than my stall. Mark it as a favourite, before you forget.',
      },
      {
        when: { been: 'long-legs' },
        line: 'So you have met my sister Una. She says that hers is fresher. She sells it over a hole in the floor.',
      },
      {
        when: { weather: ['fog'] },
        line: 'Fog is bad for trade. People cannot find the stall, and then they buy a bucket from a post.',
      },
      {
        when: { done: 'supper-for-six', days: 2 },
        line: 'They have asked when there will be sprats again. I said, when there are fewer uncles.',
      },
      {
        when: { done: 'a-card-for-linus', days: 1 },
        line: 'Linus came and paid for that herring. Then he asked if he might keep the bill.',
      },
      { when: { time: ['dusk'] }, greet: 'Last of the day!' },
    ],
  },
  {
    id: 'ambrose',
    name: 'Ambrose Tenley',
    role: 'Curator',
    area: 'lanternquay',
    // West of the aquarium hall's doors, far enough off that the doors keep their own button.
    ...at.aquarium(-5, 5.4),
    y: LAWN,
    turn: 90,
    reach: 2.2,
    greeting: 'Open at last. Come and see!',
    lines: [
      'Every angler of level 8 has an aquarium hall of their own behind these doors, and I keep them all.',
      'Bring your best fish in your bag. They live as long in a tank as you care to look at them.',
      'I mean to see one of every fish these waters hold. Perhaps in your hall.',
    ],
    says: [
      {
        when: { carrying: { special: 'shiny' } },
        greet: 'Do NOT sell that.',
        line: "There is a Shiny one in your bag. I can hear my own heart. Put it behind glass. Anybody's glass.",
      },
      {
        when: { page: { area: 'lanternquay', share: 1 } },
        line: 'Every fish of this bay is in your book. I sat down when I heard. I have been sitting ever since.',
      },
      {
        when: { done: 'something-loud', season: ['winter'] },
        greet: 'Do not look at the tie.',
        line: 'It is midwinter, and I am wearing it. The eels have come out from behind the rock. We do not discuss it.',
      },
      {
        when: { weather: ['storm'] },
        line: 'Thunder upsets the eels, so I read to them. They do not care for stories about the sea.',
      },
      {
        when: { number: { of: 'kinds', least: 40 } },
        line: '{n} kinds in your book. I have drawn all of those, and not one of them would look at me.',
      },
    ],
  },
  {
    id: 'morwen',
    name: 'Morwen Hale',
    role: 'Lighthouse keeper',
    area: 'lanternquay',
    // On the cliff top, before the lighthouse, looking towards the stairs.
    ...at.lighthouse(-2.6, 1.8),
    y: CLIFF,
    turn: -150,
    reach: 2.2,
    pose: 'away',
    greeting: 'Grand view from up here.',
    lines: [
      'I keep the light burning from dusk till dawn.',
      'Some fish bite best after dark. The light keeps night fishers company.',
      'The stairs below the cliff are the only way up. Mind your step.',
      'The door is open. It is 112 steps to the lamp, and you can see your own house from there.',
      'On a clear night there is a red light, far out to the north-east. It is no lighthouse. It breathes.',
    ],
    after: {
      quest: 'one-notch',
      line: 'It goes out as far as it likes now. Somebody asked Cuthbert for one notch on Monday. He said NO.',
    },
    says: [
      { when: { time: ['day'] }, greet: 'It is the middle of my night.' },
      {
        when: { time: ['night'] },
        greet: 'Mind the beam.',
        line: 'Now I am awake. By day you are only talking to somebody who is being polite.',
      },
      {
        when: { weather: ['fog'] },
        line: 'In this I can see my own hand, and that there is a cup in it. It is when I am needed most.',
      },
      { when: { weather: ['stars', 'aurora'] }, greet: 'Look up. I will mind the sea.' },
      {
        when: { done: 'a-can-of-oil', days: 2 },
        line: 'When the south lamp is lit I blink at it, and it blinks back. We are thinking of learning a second word.',
      },
      {
        when: { been: 'mothwick-wood' },
        line: 'Eudora Wane, out in that wood, says that my light steals her moths. I have sent back all four.',
      },
      {
        when: { done: 'a-card-for-linus', time: ['night'] },
        line: 'At nine I blink at Linus Dockett, and he takes his cap off. That is the whole of our correspondence.',
      },
    ],
  },
  {
    id: 'gideon',
    name: 'Gideon Burr',
    role: 'Woodcutter',
    area: 'lanternquay',
    // In his yard, behind the rod that he is at work on.
    ...at.yard(1.45, 0.85),
    y: LAWN,
    turn: 0,
    reach: 2.2,
    pose: 'works',
    greeting: 'Fine day for it.',
    lines: [
      'I cut what the storms bring down, and no more.',
      'The bench is for anybody. Bring your own wood. The roof is mine, and you may stand under it.',
      'Corliss next door sells the rods. I make the part of them that breaks, and then I make it again.',
      'Cross by the footbridge. The stream is deeper than it looks.',
    ],
    says: [
      {
        when: { done: 'unclaimed', weather: ['wind', 'storm'] },
        line: 'The cock on my cottage says that it is blowing from the east. It has said so ever since you brought it back.',
      },
      {
        when: { weather: ['storm'] },
        greet: 'Fine day for it. Later.',
        line: 'Every storm brings me a tree. I have never asked for one. It is like having a cat.',
      },
      {
        when: { season: ['autumn'] },
        line: 'Damaris sends me a crate of apples every autumn. I never know what to write back. I made her a shelf.',
      },
      {
        when: { done: 'a-good-axe', days: 1 },
        line: 'I did put a bell on that axe. Now I always know where it is, and so does every tree.',
      },
      {
        when: { done: 'nobody-in-particular' },
        greet: 'I have still not joined.',
        line: 'I hear there are three of us. I have never got on so well with people I have not met.',
      },
    ],
  },
  {
    id: 'nell',
    name: 'Nell Tidewell',
    role: 'Beachcomber',
    area: 'lanternquay',
    // On the south beach, looking up towards the island.
    ...at.beach(0.6, -48.4),
    y: SAND,
    turn: 10,
    reach: 2.2,
    greeting: 'Found anything good?',
    lines: [
      'The tide leaves all sorts on this beach.',
      'Fish keep to their own water. What bites in the shallows is not what bites in the harbour.',
      'Try the rocks below the cliff too. They have fish of their own.',
    ],
    says: [
      {
        when: { done: 'unclaimed' },
        line: 'I found my parasol, as you will have heard. On the beach. Where I found it.',
      },
      {
        when: { weather: ['storm'] },
        greet: 'Good. Something will come in.',
        line: 'Let it blow. By the morning this beach will be a shop with nobody minding it.',
      },
      {
        when: { time: ['dawn'] },
        line: 'At this hour there is one set of footprints on the beach, and I know whose. They are never mine.',
      },
      {
        when: { been: 'gullwing-bar' },
        line: 'You have been out to Gullwing Bar. A better class of boot comes in there, I always think.',
      },
      {
        when: { done: 'the-old-stick', days: 1 },
        line: 'Bascombe says that you can stand still. He told me twice. He never tells anybody anything.',
      },
      {
        when: { done: 'something-to-hold', days: 1 },
        line: 'I still find blue wool in my boots. He is sleeping well, I hear. So am I, now that the bale is gone.',
      },
    ],
  },
  {
    id: 'pip',
    name: 'Pip',
    role: 'Pond fisher',
    area: 'lanternquay',
    // On the bank south-west of the pond, looking at the water.
    ...at.pond(6.2, -4.8),
    y: LAWN,
    turn: 37,
    reach: 2.2,
    pose: 'away',
    neck: 0.64,
    greeting: 'Shh! You will scare them.',
    lines: [
      'I am fishing the pond. Nothing has bitten yet.',
      'Grandad says the pond is too still for fish. I think they are just shy.',
      'When I am bigger I will fish off the end of the old quay.',
    ],
    says: [
      {
        when: { done: 'unclaimed', days: 1 },
        line: 'The Unsinkable has sunk twice this week. She is getting really good at it.',
      },
      {
        when: { time: ['night'] },
        greet: 'I AM in bed.',
        line: 'If anybody asks, you saw me in bed. This is what my bed looks like.',
      },
      {
        when: { time: ['day'] },
        line: 'There is a club for people who are not allowed. It is me, Fig, Tib, Midge, Wick and Tam. You cannot join.',
        replies: [
          {
            say: 'Why not?',
            answer: 'Because you ARE allowed. You are allowed everything. We feel sorry for you.',
          },
          {
            say: 'I am not allowed either.',
            answer:
              'What are you not allowed? ... That is not a real one. Come back when you have a real one.',
          },
          {
            say: 'Never mind. I am busy.',
            answer: 'That is what people say when they are not allowed to say what they are doing.',
          },
        ],
        off: 'See? You are allowed to LEAVE!',
      },
      {
        when: { holding: { rarity: 'rare' } },
        greet: 'Is that a REAL one?',
        line: 'Can I touch it? I touched it. It looked at me. I am never going to wash this finger.',
      },
      {
        when: { done: 'the-shy-pond', days: 2 },
        line: 'I said good night to the lights, and one of them went round the other way. That means "you too".',
      },
      {
        when: { done: 'a-card-for-linus', days: 1 },
        line: 'Linus put my drawing up INSIDE HIS HAT. So now he has two noses, and one of them is by me.',
      },
      { when: { friend: true }, greet: 'Shh! BOTH of you!' },
    ],
  },
  {
    id: 'tamsin',
    name: 'Tamsin Rook',
    role: 'Sea trader',
    area: 'lanternquay',
    // On Pedlar's Stack, the corner of Crookgable nearest home, before her hut.
    x: -27.4,
    y: LAWN,
    z: 343.6,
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
    says: [
      {
        when: { been: 'raftmarket' },
        line: 'You have dealt with Dilly Haggerty. No coins! What does Dilly do with a fish on a Monday? Bank it?',
      },
      {
        when: { weather: ['fog'] },
        greet: 'Who is it? Friend or gull?',
        line: 'I have sold the same gull two biscuits today. In this you cannot tell the customers apart.',
      },
      {
        when: { done: 'a-parcel-for-tamsin', days: 1 },
        line: 'That hinge squeaks so well that I have sold the doorbell.',
      },
      {
        when: { met: 'long' },
        greet: 'I thought you had sunk.',
        line: 'I had already put a price on your things. I am glad that I waited. Not very glad. Some of them were nice.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I count the takings, and a seal comes to watch. It has never once offered to help.',
      },
    ],
  },
  {
    id: 'enid',
    name: 'Enid Tallow',
    role: 'Altar keeper',
    area: 'lanternquay',
    // On Tidelight Knoll, beside the arch in the foot of the shrine.
    x: 183,
    y: SHRINE_Y,
    z: -283.2,
    turn: 50,
    reach: 2,
    pose: 'sits',
    neck: 1.02,
    asleep: ['dawn', 'day'],
    greeting: 'Do you hear it too?',
    lines: [
      'There is a stair under the shrine, and at the foot of it a stone that whispers to rods.',
      'Come back at level 30 and buy a candle. Before that it only gives people a headache.',
      'It wakes at dusk and sleeps at dawn. I have never had a morning job.',
    ],
    says: [
      {
        when: { time: ['dawn', 'day'] },
        line: 'Is it dusk? It is not dusk. Then why have you brought all this light with you?',
      },
      {
        when: { time: ['dusk'] },
        greet: 'Good morning.',
        line: 'This is my breakfast. You may have the crust, if you say nothing until I have finished the tea.',
      },
      {
        when: { number: { of: 'level', least: 30 } },
        line: 'The stone will have you now. Think what you lay on it, for it keeps the relic, and there is no receipt.',
      },
      {
        when: { done: 'nobody-in-particular' },
        line: 'Am I still not a member? Good. I thought about it in the bath, and was quite relieved.',
      },
      {
        when: { weather: ['storm'] },
        line: 'My flame leans into the wind in weather like this. I have asked it why. It leans at me.',
      },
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
    says: [
      {
        when: { time: ['dusk'] },
        line: 'The stair goes pink at this hour, and for ten minutes nobody haggles.',
      },
      {
        when: { carrying: { rarity: 'epic' } },
        line: 'Put that on the scale slowly. The scale has not been itself since somebody brought in an anchor.',
      },
      {
        when: { been: 'weighhouse' },
        line: 'Hester Scruple came here to test my scales. "Acceptable," she wrote. I have had it framed.',
      },
      {
        when: { number: { of: 'landed', least: 500 } },
        line: 'You have landed {n} fish. My knees remember a good many of them.',
      },
      {
        when: { time: ['day'] },
        line: 'I had a letter from Hilarion. It was from somebody else, but he had written "Nearly" on it.',
      },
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
    after: {
      quest: 'it-rolls-to-the-left',
      line: 'I put my plane down on Monday. It is still there. I go and look at it, between rods.',
    },
    says: [
      {
        when: { done: 'its-face-to-the-wall', days: 2 },
        line: 'There is a clean patch on the wall, the shape of it. I dust that. I know. I know.',
      },
      {
        when: { rod: 'driftwood-rod' },
        line: 'Is that driftwood? Do not tell me who made it. The sea? Well. The sea has come on a great deal.',
      },
      {
        when: { time: ['dawn'] },
        line: 'Theodora held her line against my best rod. "Straight," she said. What did she think it WAS?',
      },
      {
        when: { rod: 'quayside-rod' },
        line: 'That is a Quayside. Straight, honest, and no conversation whatever.',
      },
      {
        when: { rod: 'reefheart-rod' },
        greet: 'You brought it back to see me.',
        line: 'I did not make the Reefheart. I only dusted it for eleven years. One gets attached.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'Jory Withy does not make rods. Jory GROWS them. I asked what one does all day, then. "Listen," said Jory.',
      },
      {
        when: { done: 'still-wet', days: 3 },
        line: 'Eleven people want the one with the thumb. I have had to do it again on purpose. It is not the same.',
      },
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
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'Hold this one. Hold it!',
        line: 'No, do not talk to it, it is frightened. So am I. You may talk to me.',
      },
      {
        when: { season: ['spring'] },
        line: 'In spring they all want moving at once, and none of them likes who is next door.',
      },
      {
        when: { time: ['night'] },
        line: 'They open up at night, when they think that nobody is looking. I stand behind the rack and hold my breath.',
      },
      {
        when: { done: 'three-cuttings', days: 3 },
        line: 'Your three are doing well. One of them has leaned over to tell the others something.',
      },
      {
        when: { time: ['day'] },
        line: 'There is a gardener on the third step who walks a snail. I asked what for. "It gets restless," I was told.',
      },
      {
        when: { hunt: 'here', which: 'yawnshell' },
        greet: 'It has woken the little ones!',
        line: 'When that thing snores, the whole garden leans to the left. When it yawns, they lean back.',
      },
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
    says: [
      {
        when: { time: ['night'] },
        line: 'The jug sings lower at night. I think that it is out of respect. It may be the damp.',
      },
      {
        when: { been: 'emberjaw-caldera' },
        line: 'Amity writes that theirs snores. Ours had the manners to leave. I never say so. I ask after the noise.',
      },
      {
        when: { done: 'the-jugs-song', days: 2 },
        line: 'Since you were here the jug has been singing it with an extra bit at the end. I think the bit is you.',
      },
      {
        when: { friend: true },
        greet: 'Softly. Both of you.',
        line: 'Two people, and one whisper between you. Most cannot manage that by the third step.',
      },
      {
        when: { time: ['day'] },
        line: 'One carries water up to the spring, and one carries it down. They nod. I have never had the heart.',
      },
      {
        when: { done: 'nearly', days: 1 },
        line: 'I leave the bench free now. Nobody has come yet. It is a very good reason to dust it.',
      },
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
    pose: 'works',
    greeting: 'Hold still, the light is good.',
    lines: [
      'Every step has its own colour of water. I have run out of blue twice this week.',
      'Pale over the sand, green over the reef, and then all at once nearly black, where the stair breaks off.',
      'Come back at dusk, when the windows light up in the stone.',
    ],
    says: [
      {
        when: { weather: ['rainbow'] },
        greet: 'I have NOT got enough paint!',
        line: 'Seven of them, all at once, and none will wait. I have painted the one on the left.',
      },
      {
        when: { time: ['day'] },
        line: 'What do you think of it? Be honest. People who are going to be honest mostly say so first.',
        replies: [
          {
            say: 'It is beautiful.',
            answer: 'That is the wall. The picture is over here. But thank you.',
          },
          {
            say: 'I think it is upside down.',
            answer: 'It IS upside down. Do you know how long I have... No. Leave it. It is better.',
          },
          {
            say: 'I am too tired for art.',
            answer:
              'So is the art. Sit down, both of you. I shall paint something with a bed in it.',
          },
        ],
        off: 'Critics!',
      },
      {
        when: { time: ['dusk'] },
        greet: 'Do not move. That is the light.',
        line: 'There. Did you see it? No, that was it. It is not coming back until tomorrow, and it will be another one.',
      },
      {
        when: { done: 'out-of-blue', days: 1 },
        line: 'I got that blue in the end. Every fish on this island has looked at me differently ever since.',
      },
      {
        when: { done: 'nearly', days: 1 },
        line: 'I have painted a hand in that window, waving back. It is small. He will have to come up to see it.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'I wrote to Linnet Kilner for some of her blue. One drop came, in a thimble. I have not dared to open it.',
      },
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
    pose: 'sits',
    neck: 0.64,
    greeting: 'It is a FOOT!',
    lines: [
      'This puddle is a footprint. Look, those are the toes!',
      'I can lie down in the heel with my arms out. I measured.',
      'One foot is here. I think about the other one a LOT.',
    ],
    says: [
      {
        when: { done: 'how-the-stair-is', days: 2 },
        line: 'I have measured the NEW bit. Then I had lunch, and it was a different bit. This is going to take for ever.',
      },
      {
        when: { weather: ['rain'] },
        greet: 'It is filling UP!',
        line: 'When it rains the toes fill first, and then the heel, and then ME, because I was in it.',
      },
      {
        when: { done: 'the-other-foot', days: 1 },
        line: 'I told everybody that it is walking. Nobody ran away. I said SLOWLY. They did not even pack.',
      },
      {
        when: { time: ['day'] },
        line: 'Corby has been after a marble since he was SIX. I am only after a foot. We should team UP.',
      },
      {
        when: { time: ['dusk'] },
        line: 'Pip sends me letters in bottles. The last one took a year. It said ARE YOU THERE. I was! I WAS!',
      },
      {
        when: { friend: true },
        line: 'If you lie down, and your friend lies down, that is still only ONE toe. Do you want to try?',
      },
    ],
  },
  ...CUP_FOLK,
  ...MOSS_FOLK,
  ...QUAY_FOLK,
  ...UNDERSOLD_FOLK,
  ...UNLANDED_FOLK,
  ...SWALLOW_FOLK,
  ...HALF_PINT_FOLK,
  ...HALF_PINT_UPPER_FOLK,
  ...HALF_PINT_LOWER_FOLK,
  ...ISLES_FOLK,
  ...LOOKOUT_FOLK,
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
    says: [
      {
        when: { weather: ['fog'] },
        line: 'This? This is not our mist. This is only fog, on a visit. It will not stay. Fog never does.',
      },
      {
        when: { been: 'stopclock' },
        line: 'I do not ring the hour. For the hour there is Ottilie Tarry, who has nine of them, and no two agree.',
      },
      {
        when: { friend: true },
        line: 'Ring her once between the two of you. She will not go again for a while, not even for a birthday.',
      },
      {
        when: { met: 'long' },
        greet: 'We kept the bell dry for you.',
        line: 'It has been quiet. I mean that as a complaint.',
      },
    ],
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
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'It makes no odds here, love. Our wet comes up from below. The rain is only showing off.',
      },
      {
        when: { carrying: { area: 'mistmere-fen', rarity: 'rare' } },
        line: 'That one has a face on. I will buy it, but I shall turn it round while I count.',
      },
      {
        when: { time: ['night'] },
        line: 'On Thursdays I follow the round lights. Not far. I like to see where they would have taken me.',
      },
      {
        when: { done: 'a-new-doormat', days: 4 },
        line: 'He has moved another inch. We did not like to say anything, so we have moved the door.',
      },
    ],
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
    pose: 'works',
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
    says: [
      {
        when: { done: 'the-last-crossing', days: 2 },
        line: 'The pier is empty when the bell rings now. I go and stand there for a bit. Somebody should.',
      },
      {
        when: { done: 'raking-for-the-moon', days: 2 },
        line: 'I told the joke at supper, and nobody laughed. I think that you have used it up.',
      },
      {
        when: { been: 'coral-steps' },
        line: 'Corin Vask PAINTS them. You cannot paint a reed. It stops listening, and then what have you got? A stick.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'Hush. The hall is singing.',
        line: 'That low note is my father. He planted that corner badly, and it is the best one we have.',
      },
      {
        when: { rod: 'reedwhistle-rod' },
        line: 'The Reedwhistle! It grew just there, by the door. Do not be hurt if it pulls a little towards home.',
      },
      {
        when: { been: 'kitehook-bluff' },
        line: 'Swithin Spool has a kite with my reed in it. It is the only one of us who ever went anywhere.',
      },
    ],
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
    pose: 'works',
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
    says: [
      {
        when: { been: 'coral-steps' },
        line: 'Tobias Wren begged me for my blue, so I sent one drop. A person should have something to be careful of.',
      },
      {
        when: { bobber: 'chipped-mask' },
        line: 'You fish with a chipped one? Good. The whole ones have never learned anything.',
      },
      {
        when: { time: ['night'] },
        greet: 'Gold shows best at night.',
        line: 'By day people see the mask, and by night they see where it broke. I like the night people.',
      },
      {
        when: { weather: ['rain'] },
        line: 'There is rain on the kiln roof, and it keeps good time. The heron joins in. The heron does not.',
      },
    ],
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
    asleep: ['day'],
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
    says: [
      {
        when: { time: ['day'] },
        line: 'I was NOT asleep. I was looking at the insides of my eyes, to see if they were lit.',
      },
      {
        when: { time: ['night'] },
        line: 'Tam wants to know what the middle of the night is like. I wrote: the same as the edge, but with me in it.',
      },
      {
        when: { weather: ['fog'] },
        line: 'Everybody thinks that fog is dark. It is not. It is all the light at once, with nowhere to go.',
      },
      { when: { bobber: 'quay-lantern' }, greet: 'Yours is lit! Well done!' },
    ],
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
    says: [
      {
        when: { time: ['dusk'] },
        line: 'You will stay to supper.',
        replies: [
          {
            say: 'Yes, please.',
            answer: 'Then sit. Not there, that is taken. No, I do not know by whom.',
          },
          {
            say: 'I have eaten already.',
            answer: 'That was not supper. That was something you did standing up.',
          },
          {
            say: 'I really have to go.',
            answer:
              'They all said that. The water came up, and there they were, still in their coats.',
          },
        ],
        off: 'I shall keep it warm!',
      },
      {
        when: { been: 'skyglass-flats' },
        line: 'Sorrel Panning put a note in with my salt. "What do you DO with it all?" it says. I cook, dear.',
      },
      {
        when: { time: ['night'] },
        line: 'There is soup. There is always soup. I could not tell you any more when it began.',
      },
      {
        when: { done: 'one-fish-short', days: 2 },
        line: 'I used less salt for a week, since she had mentioned it. Nobody noticed. I have gone back.',
      },
      { when: { weather: ['rain', 'storm'] }, greet: 'You are soaked. Sit.' },
    ],
  },
  ...EMBERJAW_FOLK,
  ...FROST_FOLK,
  ...STORM_FOLK,
  ...CHOIR_FOLK,
  ...GODSDEEP_FOLK,
  ...SWELTER_FOLK,
  ...SWELTER_MORE_FOLK,
  ...DAYLIGHT_FOLK,
  ...DANGLES_FOLK,
  ...DAYLIGHT_MORE_FOLK,
  ...DANGLES_TOWNSFOLK,
  ...EAR_FOLK,
  {
    id: 'bryony',
    name: 'Bryony Fetch',
    role: 'Timekeeper',
    area: 'lanternquay',
    // Beside the slate, where she can hear all three arches.
    x: ARCHES_AT.x - 6,
    y: ROCK,
    z: ARCHES_AT.z + 5.4,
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
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'The great one! Listen!',
        line: 'People pay money to sit indoors and hear worse.',
      },
      {
        when: { been: 'stopclock' },
        line: 'Ottilie Tarry says that it stopped. It did no such thing. I was counting.',
      },
      {
        when: { done: 'post-from-the-dawdler', days: 2 },
        line: 'I wrote back on Sunday, as I said. By now the crab has it. It will have stopped to read it first.',
      },
      {
        when: { friend: true },
        line: 'Two of you, and one is standing on one leg. Do not tell me which. ... You.',
      },
    ],
  },
  ...NEAR_FOLK,
  ...SIMMER_FOLK,
  ...KEEL_FOLK,
  ...CITY_FOLK,
  ...OWL_FOLK,
  ...ROSE_FOLK,
  ...BURNISHAW_FOLK,
  ...HIGHLORN_FOLK,
  ...GRACEFALL_FOLK,
  ...LONGWHILE_FOLK,
  ...THUNDERHEARTH_FOLK,
  ...GLOWERING_FOLK,
  ...DUSKQUILL_FOLK,
  ...NODAWAY_FOLK,
  ...QUARTERHOLM_FOLK,
  ...LASHINGS_FOLK,
  ...OTHER_FOLK,
  ...LASH_WITHIN_FOLK,
  ...FAR_FOLK,
  ...SLAGWATER_FOLK,
  ...SEVEN_FOLK,
  ...TOAD_FOLK,
  ...LOWERING_FOLK,
  ...EBB_FOLK,
  ...UNMOVED_FOLK,
  ...COPPERWOOD_FOLK,
  ...LODESTONE_FOLK,
  ...FORT_FOLK,
  ...EVENING_FOLK,
  ...UPBEAT_FOLK,
  ...BRUSHWORK_FOLK,
  ...FLEETING_FOLK,
  ...HALF_MADE_FOLK,
  ...ENOUGH_FOLK,
  ...LENDING_FOLK,
  ...DOORMAN,
  ...POSTHASTE,
  ...UNDERTOW_FOLK,
  ...CRUST_FOLK,
  ...WINTER_FOLK,
  ...GEODE_FOLK,
  ...GLASS_FOLK,
  ...CLOAKROOM_FOLK,
  ...CANDLE_FOLK,
  ...CARRIED_FOLK,
  ...TURTLE_FOLK,
  ...BELLOWS_FOLK,
  ...EMBER_FOLK,
  ...TRADE_FOLK,
  ...QUAY_TOWNSFOLK,
  ...CORAL_TOWNSFOLK,
  ...FEN_TOWNSFOLK,
  ...JAW_TOWNSFOLK,
  ...FROST_TOWNSFOLK,
  ...STORM_TOWNSFOLK,
  ...CHOIR_TOWNSFOLK,
  ...GODSDEEP_TOWNSFOLK,
  ...LATE_FOLK,
  ...INN_FOLK,
  ...PASSENGERS,
  ...SHELTER_FOLK,
  ...GUEST_FOLK,
  ...(globalThis.__FISHLY_PROVING__ ? provingFolk() : []),
];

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
  people: PEOPLE.map(withQuietWord).map(withNoticed),
};
