import { CALDERA_PUZZLES, CALDERA_QUESTS } from './calderaQuests.ts';
import { CHOIR_ERRANDS } from './choirErrands.ts';
import { CHOIR_QUESTS } from './choirTale.ts';
import { PUNT_QUESTS } from './danglesPunts.ts';
import { DANGLES_QUESTS } from './danglesTale.ts';
import { DAYLIGHT_QUESTS } from './daylightTale.ts';
import { DEEDS } from './deeds.ts';
import { placeNamed } from './districts.ts';
import { DRIFT_QUESTS } from './drift.ts';
import { EXAMS } from './exams.ts';
import { FAR_TOWN_ERRANDS } from './farTownErrands.ts';
import { FIRST_BOTTLE } from './firstBottle.ts';
import { FROST_PASSAGES, FROST_PUZZLES, FROST_QUESTS, FROST_REQUESTS } from './frostQuests.ts';
import { GODSDEEP_ERRANDS } from './godsdeepErrands.ts';
import { GODSDEEP_QUESTS } from './godsdeepTale.ts';
import { GUEST_QUESTS } from './guestBerth.ts';
import { HALF_MADE_QUESTS } from './halfMadeFolk.ts';
import { HALF_PINT_QUESTS } from './halfPintFolk.ts';
import { HALF_PINT_LOWER_QUESTS } from './halfPintLowerFolk.ts';
import { HALF_PINT_UPPER_QUESTS } from './halfPintUpperFolk.ts';
import { CANDLE_PUZZLES, CANDLE_QUESTS } from './insides/candleFolk.ts';
import { CARRIED_QUESTS } from './insides/carriedFolk.ts';
import { CLOAKROOM_QUESTS } from './insides/cloakroomFolk.ts';
import { CUP_QUESTS } from './insides/coralTale.ts';
import { CITY_QUESTS } from './insides/crookgableTale.ts';
import { EAR_QUESTS } from './insides/emberTale.ts';
import { FEN_TALE } from './insides/fenTale.ts';
import { GEODE_QUESTS } from './insides/geodeFolk.ts';
import { KEEL_QUESTS } from './insides/hollowkeelTale.ts';
import { LASH_TALES } from './insides/lashTale.ts';
import { QUAY_QUESTS } from './insides/quayTale.ts';
import { WINTER_QUESTS } from './insides/restOfWinterFolk.ts';
import { UNDERSOLD_QUESTS } from './insides/undersoldTale.ts';
import { UNLANDED_QUESTS } from './insides/unlandedTale.ts';
import { CRUST_QUESTS } from './insides/upperCrustFolk.ts';
import { LATE_QUESTS } from './lateFolk.ts';
import { LOVED_QUESTS } from './lovedFish.ts';
import { STEPS } from './maps/coralSteps.ts';
import { at } from './maps/quayPlaces.ts';
import { CLIFF, LAWN, SAND } from './maps/rows.ts';
import { CARD_QUESTS } from './namelessCards.ts';
import { NOTICING_QUESTS } from './noticingQuests.ts';
import { DOORMAN_QUESTS } from './nuisance.ts';
import { RIDE_QUESTS } from './passengers.ts';
import { SUNK_LAMPS } from './past.ts';
import { BELLOWS_QUESTS } from './places/bellowsFolk.ts';
import { BRUSHWORK_QUESTS } from './places/brushworkFolk.ts';
import { BURNISHAW_QUESTS } from './places/burnishawTale.ts';
import { COPPERWOOD_QUESTS } from './places/copperwoodFolk.ts';
import { CREW_QUESTS } from './places/crews/people.ts';
import { DUSKQUILL_QUESTS } from './places/duskquillTale.ts';
import { EBB_QUESTS } from './places/ebbFolk.ts';
import { EMBER_QUESTS } from './places/emberQuests.ts';
import { ENOUGH_QUESTS } from './places/enoughFolk.ts';
import { EVENING_QUESTS } from './places/eveningFolk.ts';
import { FAR_QUESTS } from './places/farQuests.ts';
import { FLEETING_QUESTS } from './places/fleetingFolk.ts';
import { FORT_QUESTS } from './places/fortFolk.ts';
import { GLASS_QUESTS } from './places/glassFolk.ts';
import { GLOWERING_QUESTS } from './places/gloweringTale.ts';
import { GRACEFALL_QUESTS } from './places/gracefallTale.ts';
import { HIGHLORN_QUESTS } from './places/highlornTale.ts';
import { LASHINGS_QUESTS } from './places/lashingsQuests.ts';
import { LENDING_QUESTS } from './places/lendingFolk.ts';
import { LODESTONE_QUESTS } from './places/lodestoneFolk.ts';
import { LONGWHILE_QUESTS } from './places/longwhileTale.ts';
import { LOOKOUT_QUESTS } from './places/lookout.ts';
import { LOWERING_QUESTS } from './places/loweringFolk.ts';
import { ISLES_QUESTS } from './places/midwayQuests.ts';
import { NEAR_QUESTS } from './places/nearQuests.ts';
import { NODAWAY_QUESTS } from './places/nodawayTale.ts';
import { OWL_QUESTS } from './places/owlightTale.ts';
import { QUARTERHOLM_QUESTS } from './places/quarterholmGives.ts';
import { ROSE_QUESTS } from './places/rosewaterTale.ts';
import { SEVEN_QUESTS } from './places/sevenFolk.ts';
import { SHRINE_Y } from './places/simmerdown/at.ts';
import { SIMMER_PUZZLES, SIMMER_QUESTS } from './places/simmerdownTale.ts';
import { SLAGWATER_QUESTS } from './places/slagwaterFolk.ts';
import { THUNDERHEARTH_QUESTS } from './places/thunderhearthTale.ts';
import { TOAD_QUESTS } from './places/toadFolk.ts';
import { TRADE_QUESTS } from './places/tradeQuests.ts';
import { UNMOVED_QUESTS } from './places/unmovedFolk.ts';
import { UPBEAT_QUESTS } from './places/upbeatFolk.ts';
import { POSTHASTE_QUESTS } from './posthaste.ts';
import { withHints } from './questHints.ts';
import { ROOM_BELOW, SEA } from './sea.ts';
import { SHELTER_QUESTS } from './shelter.ts';
import { STORM_QUESTS } from './stormTale.ts';
import { SWELTER_QUESTS } from './swelterFolk.ts';
import { SWELTER_MORE_QUESTS, SWELTER_PUZZLES } from './swelterTale.ts';
import { TOWN_ERRANDS } from './townErrands.ts';
import { TALE_PUZZLES, TOWN_TALES } from './townTales.ts';
import { TRIALS } from './trials.ts';
import type { Passage, Puzzle, Quest, RequestRules } from './types.ts';
import { UNDERTOW_QUESTS } from './undertowFolk.ts';

// ------------------------------------------------------------ Mistmere Fen
const fen = placeNamed(SEA, 'mistmere-fen') ?? { x: 0, z: 0 };
/** A spot in the Fen, by its place round the island's own middle. */
const inFen = <T extends object>(x: number, z: number, rest: T) => ({
  x: round(fen.x + x),
  z: round(fen.z + z),
  ...rest,
});
const round = (metres: number): number => Math.round(metres * 100) / 100;
/** The water that the feet of old lamps and posts stand in, the floors of the past, and the banks. */
const FEN_WET = 0.2;
const FEN_FLOOR = 0.55;
const FEN_BANK = 0.6;
/** Once the mist knows the player. */
const LET_IN = { quests: ['a-light-that-answers'] } as const;

/**
 * Favours and tales the townsfolk ask for. Each is a small story of its own:
 * none needs another to be understood. A quest is taken by talking to its
 * giver, goes step by step, and ends beside a person, who gives the prize.
 * The room decides every step (`packages/shared/src/quests.ts`).
 *
 * To add one, write it here and, for a thing as its prize, give that thing
 * `earn: { by: 'quest', quest: '<id>' }`. Every line must be true of the game
 * as it is: what a player is told they saw is there to see (`sight`). A step
 * asks for nothing that needs luck without an end. The coins are up to a few
 * times what fishing for as long would bring, and no more.
 */
const ALL_QUESTS: readonly Quest[] = [
  ...ISLES_QUESTS,
  // ------------------------------------------------------------ Lanternquay
  {
    id: 'what-the-tide-took',
    name: 'What the Tide Took',
    kind: 'errand',
    giver: 'nell',
    ask: [
      'My net tore in the last blow, and five glass floats went off with the tide.',
      'They will have come back up this beach by now. Fetch them for me, would you?',
    ],
    steps: [
      {
        goal: 'Pick up glass floats on the long beach',
        waiting: 'Green glass, big as your head. They will be along this beach somewhere.',
        task: {
          by: 'find',
          label: 'Pick up the float',
          model: 'glass-float',
          reach: 1.6,
          spots: [
            { id: 'west', ...at.beach(-19, -47), y: SAND, turn: 20 },
            { id: 'anchor', ...at.beach(-12, -50), y: SAND, turn: 80 },
            { id: 'nets', ...at.beach(9.5, -47.2), y: SAND, turn: 140 },
            { id: 'traps', ...at.beach(17, -50.5), y: SAND, turn: 200 },
            { id: 'east', ...at.beach(22.5, -45.5), y: SAND, turn: 310 },
          ],
        },
      },
      {
        goal: 'Take the floats back to Nell',
        task: {
          by: 'talk',
          person: 'nell',
          lines: [
            'All five, and not a chip on them! The sea is careful when it wants to be.',
            'Here. I dug these out of the sand this morning.',
          ],
        },
      },
    ],
    prize: { coins: 120, xp: 150, bait: { id: 'shore-shrimp', count: 15 } },
  },
  {
    id: 'supper-for-six',
    name: 'Supper for Six',
    kind: 'errand',
    giver: 'petra',
    ask: [
      'My sister is bringing the whole family to supper, and I promised them fried sprats.',
      'Six Dock Sprats would do it. They bite in the harbour, off the old quay.',
    ],
    steps: [
      {
        goal: 'Bring Petra 6 Dock Sprats',
        waiting: 'Six Dock Sprats, if you please. They bite off the old quay.',
        task: {
          by: 'bring',
          person: 'petra',
          fish: 'dock-sprat',
          count: 6,
          lines: ['Lovely and fresh. You have saved my supper, and my good name.'],
        },
      },
    ],
    prize: { coins: 150, xp: 160 },
  },
  {
    id: 'clean-hands',
    name: 'Clean Hands',
    kind: 'errand',
    giver: 'bascombe',
    needs: { level: 2 },
    ask: [
      'Anyone can drag a fish in. Landing one clean is another matter.',
      'Keep the bar over it from first to last, and never let it slip. Show me five like that.',
    ],
    steps: [
      {
        goal: 'Land fish with a clean catch',
        waiting: 'Clean, mind. The bar stays over the fish from first to last.',
        task: { by: 'catch', count: 5, clean: true },
      },
      {
        goal: 'Tell Old Bascombe',
        task: {
          by: 'talk',
          person: 'bascombe',
          lines: [
            'I heard about the last one. My father would have nodded, and he never nodded.',
            'So do it properly. Bow to the water. It let you have all five.',
          ],
        },
      },
      {
        goal: 'Bow to the water beside Old Bascombe',
        waiting: 'Bow. You did not do it alone. There was a good deal of sea in it.',
        task: { by: 'emote', emote: 'bow', ...at.pier(-1, 7.4), reach: 5 },
      },
      {
        goal: 'Tell Old Bascombe it is done',
        task: {
          by: 'talk',
          person: 'bascombe',
          lines: ['It saw. It never shows anything, but it saw. Here. I dug these for you.'],
        },
      },
    ],
    prize: { coins: 100, xp: 200, bait: { id: 'lugworm', count: 20 } },
  },
  {
    id: 'the-shy-pond',
    name: 'The Shy Pond',
    kind: 'errand',
    giver: 'pip',
    ask: [
      'There ARE fish in the pond. I heard one. But they only come up when it is dark.',
      'They go quiet when it is me. Will you go and look? Stand really close, by the water.',
    ],
    steps: [
      {
        goal: 'Stand by the pond after dark, from 21:00',
        waiting: 'Go when it is dark! And tell me what you see.',
        task: {
          by: 'visit',
          ...at.pond(3.3, -3.9),
          reach: 2.2,
          time: ['night'],
          // Over the water, beside whoever stands there.
          sight: { kind: 'lights', ...at.pond(0.8, -1.9), y: 0.85 },
        },
      },
      {
        goal: 'Tell Pip what you saw',
        task: {
          by: 'talk',
          person: 'pip',
          lines: [
            'Little lights, going round and round? I KNEW it!',
            'I folded you one, so you can remember it. It floats and everything.',
          ],
        },
      },
    ],
    prize: { coins: 60, xp: 180 },
  },
  {
    id: 'a-good-axe',
    name: 'A Good Axe',
    kind: 'errand',
    giver: 'gideon',
    ask: [
      'I put my axe down in the wood to watch a jay, and now I cannot tell one tree from the next.',
      'It is in a stump past the footbridge, a good way in. If you are going that way, look for it.',
    ],
    steps: [
      {
        goal: "Look for Gideon's axe in the wood",
        waiting:
          'Over the footbridge, and follow the path a good way in. In a stump, or I am a herring.',
        hidden: true,
        task: {
          by: 'find',
          label: 'Take the axe',
          model: 'lost-axe',
          leaves: 'stump',
          reach: 1.7,
          spots: [{ id: 'axe', x: -42.25, y: LAWN, z: -24, turn: 35 }],
        },
      },
      {
        goal: 'Take the axe back to Gideon',
        task: {
          by: 'talk',
          person: 'gideon',
          lines: [
            'There she is. My grandmother cut that handle. I will put a bell on it.',
            'Stand there a moment, and be a tree. I have lost my eye for how far off they are.',
          ],
        },
      },
      {
        goal: 'Stand still by Gideon, as a tree would',
        waiting: 'Trees do not fidget. Stand quite still, and let me look at you.',
        task: { by: 'still', ...at.yard(1.45, 0.85), reach: 5, seconds: 8 },
      },
      {
        goal: 'Ask Gideon how you were',
        task: {
          by: 'talk',
          person: 'gideon',
          lines: [
            'Four paces. Thank you. You make a good tree. You swayed in the right places.',
            'This is for your trouble. A real one I would have watered.',
          ],
        },
      },
    ],
    prize: { coins: 180, xp: 180 },
  },
  {
    id: 'the-curators-eye',
    name: "The Curator's Eye",
    kind: 'errand',
    giver: 'ambrose',
    needs: { level: 5 },
    ask: [
      'I have drawn every common fish in this bay twice over. My pencils are bored.',
      'Land something Rare from these waters, or rarer, and come and tell me every spot on it.',
    ],
    steps: [
      {
        goal: 'Land a Rare fish off Lanternquay',
        waiting: 'Rare, or rarer still. Different hours bring different fish.',
        task: { by: 'catch', count: 1, area: 'lanternquay', rarity: 'rare' },
      },
      {
        goal: 'Describe it to Ambrose',
        task: {
          by: 'talk',
          person: 'ambrose',
          lines: ['Slower, slower! How many fins? Oh, this will want the good paper.'],
        },
      },
    ],
    prize: { coins: 300, xp: 320 },
  },
  {
    id: 'a-parcel-for-tamsin',
    name: 'A Parcel for Tamsin',
    kind: 'errand',
    giver: 'hattie',
    needs: { level: 5 },
    ask: [
      "Tamsin Rook out on Pedlar's Stack asked me for a new hinge, a month ago now.",
      'You will want a boat, or a friend with one. It is south, the near corner of a town that says it is not there.',
    ],
    steps: [
      {
        goal: "Take the hinge to Tamsin on Pedlar's Stack",
        waiting:
          "Pedlar's Stack is south of the docks, at the near corner of Crookgable. Aboard, the arrows show the way.",
        task: {
          by: 'talk',
          person: 'tamsin',
          lines: [
            'My hinge! I have been propping that door with a cod since the new moon.',
            'Hattie never takes money from me, so you had better have it.',
          ],
        },
      },
    ],
    prize: { coins: 350, xp: 300, bait: { id: 'eel-strip', count: 10 } },
  },
  {
    id: 'the-old-watchers',
    name: 'The Old Watchers',
    kind: 'chain',
    giver: 'morwen',
    needs: { level: 6 },
    ask: [
      'See the stone owl by the cliff edge? There are five on this island, older than the lighthouse.',
      'They used to watch over the light. Years of storms have turned their heads.',
      'Set all five to look at the lamp again, and something may thank you for it.',
    ],
    steps: [
      {
        goal: 'Turn the stone owls to face the lighthouse',
        waiting:
          'One up here, one between market and pond, one in the wood, and two towards the long beach. Watch their eyes.',
        hidden: true,
        task: { by: 'solve', puzzle: 'old-watchers' },
      },
      {
        goal: 'Stand by the lighthouse after dark, from 21:00',
        waiting: 'Come up here after dark and stand by the lamp. I want you to see it.',
        task: {
          by: 'visit',
          ...at.lighthouse(-0.5, -2.5),
          reach: 2.4,
          time: ['night'],
          // At the lamp itself.
          sight: { kind: 'flare', ...at.lighthouse(), y: CLIFF + 6.95 },
        },
      },
      {
        goal: 'Talk to Morwen Hale',
        task: {
          by: 'talk',
          person: 'morwen',
          lines: [
            'You saw it too, then. My old owl wide awake, and the lamp in company again. It has waited years for that.',
            'This was on the sill this morning. There are no owls on Lanternquay. Keep it.',
          ],
        },
      },
    ],
    prize: { coins: 500, xp: 700 },
  },
  {
    // The way into Mistmere Fen: from its third step on, the mist lets the player by (`sea.ts`).
    id: 'a-light-that-answers',
    name: 'A Light That Answers',
    kind: 'chain',
    giver: 'morwen',
    // The mist knows the lantern from the moment it is lit.
    keepsFrom: 2,
    needs: { visited: 'coral-steps' },
    soon: 'There is a light in the west I mean to ask about. Come by again when you have seen Coral Steps.',
    ask: [
      'At night I count my light going round. This past month something has been counting back.',
      'It comes from the west, where the chart is blank. They say the mist there lets a borrowed flame by.',
      'I will be plain with you. What lies beyond that mist is made for levels 35 to 60.',
    ],
    steps: [
      {
        goal: 'Ask Keeper Ilo for a paper lantern',
        waiting:
          'Keeper Ilo folds lanterns, at the top of Coral Steps. It is a long stair and a good view.',
        task: {
          by: 'talk',
          person: 'ilo',
          lines: [
            'One lantern left. It has never been lit. I think it has been waiting to be asked.',
            'No matches. It wants a flame that somebody else has kept. There is one on Tidelight Knoll.',
          ],
        },
      },
      {
        goal: 'Light the lantern on Tidelight Knoll',
        waiting:
          'Tidelight Knoll. Its lamp never goes out. I would know. I look at it every night.',
        task: {
          by: 'find',
          label: 'Borrow the flame',
          reach: 1.8,
          spots: [{ id: 'lamp', x: 178, y: SHRINE_Y, z: -283.4 }],
        },
      },
      {
        goal: 'Find the light that answers, to the west',
        waiting: 'Out past the long beach, and keep west. My light will be behind you all the way.',
        task: {
          by: 'talk',
          person: 'wick',
          lines: [
            'That was HER? Up on the cliff? I have been answering for a month. I thought she was saying good night.',
            'Keep the lantern. The mist knows it now, and it will let you by whenever you like.',
          ],
        },
      },
    ],
    prize: { coins: 2500, xp: 1800 },
  },
  // ------------------------------------------------------------ Coral Steps
  {
    id: 'three-cuttings',
    name: 'Three Cuttings',
    kind: 'errand',
    giver: 'odalys',
    needs: { level: 10, visited: 'coral-steps' },
    ask: [
      'These three are strong enough to leave me, and my back will not take me to the cove.',
      'Wade along under the lowest fall and plant them where I have raked the beds. Gently!',
    ],
    steps: [
      {
        goal: 'Plant coral cuttings in the cove',
        waiting: 'The cove is past the lowest fall. I raked three beds there.',
        task: {
          by: 'find',
          label: 'Plant a cutting',
          model: 'coral-bed',
          leaves: 'coral-cutting',
          reach: 1.6,
          spots: [
            { id: 'near', x: 145.5, y: SAND, z: 397.4 },
            { id: 'middle', x: 149.6, y: SAND, z: 398.4, turn: 120 },
            { id: 'far', x: 159.4, y: SAND, z: 402.2, turn: 240 },
          ],
        },
      },
      {
        goal: 'Tell Odalys they are planted',
        task: {
          by: 'talk',
          person: 'odalys',
          lines: [
            'Did you say good night to them? No matter. I will say it from here.',
            'Come back when they have slept a night. One never knows with cuttings.',
          ],
        },
      },
      {
        goal: 'Let the cuttings have a day and a night',
        waiting: 'Not yet. They have not stopped being surprised.',
        task: { by: 'wait', days: 1 },
      },
      {
        goal: 'Ask Odalys whether they have taken',
        task: {
          by: 'talk',
          person: 'odalys',
          lines: [
            'All three have taken! They are settled in, and already not speaking to one another.',
          ],
        },
      },
    ],
    prize: { coins: 250, xp: 200 },
  },
  {
    id: 'out-of-blue',
    name: 'Out of Blue',
    kind: 'errand',
    giver: 'tobias',
    needs: { level: 10, visited: 'coral-steps' },
    ask: [
      'I am out of blue again, and the one thing on this island bluer than the sea is a fish.',
      'Show me a Tessera Dragonet from the pools. I only want to look at it. The fish is yours.',
    ],
    steps: [
      {
        goal: 'Show Tobias a Tessera Dragonet',
        waiting: 'A Tessera Dragonet. The pools on the steps have them, and they like the day.',
        task: {
          by: 'show',
          person: 'tobias',
          wants: { fish: 'tessera-dragonet' },
          lines: [
            'Look at that. How is anyone supposed to mix that? A little higher. Sit still, fish.',
            'There. I have it. No, I have its elbow. That will have to do. Keep it, keep it.',
          ],
          wrong:
            'A good fish, and the wrong blue. That one I can see out of the window for nothing.',
        },
      },
    ],
    prize: { coins: 300, xp: 250 },
  },
  {
    id: 'the-other-foot',
    name: 'The Other Foot',
    kind: 'errand',
    giver: 'fig',
    needs: { level: 10, visited: 'coral-steps' },
    ask: [
      'If one foot is HERE, the other foot has to be somewhere. I worked it out.',
      'It is not on the stair. I looked. So it has to be out in the sea, to the west, on something flat.',
      'I am not allowed on boats. Will you go? You have to measure it.',
    ],
    steps: [
      {
        goal: 'Find the other footprint, west in the sea',
        waiting: 'West! On something flat! Did you bring string?',
        hidden: true,
        task: {
          by: 'find',
          label: 'Measure the footprint',
          reach: 4.5,
          spots: [{ id: 'foot', x: -165, y: SAND, z: 223.1, turn: -80 }],
        },
      },
      {
        goal: 'Tell Fig how big it is',
        task: {
          by: 'talk',
          person: 'fig',
          lines: [
            'The SAME SIZE? Then it is not hopping. It is just walking very, very slowly.',
            'I made this for whoever found it. It is the big toe.',
          ],
        },
      },
    ],
    prize: { coins: 600, xp: 500 },
  },
  {
    id: 'the-jugs-song',
    name: "The Jug's Song",
    kind: 'chain',
    giver: 'ilo',
    needs: { level: 15, visited: 'coral-steps' },
    ask: [
      'There are five bronze bowls on this island, one on each level and one on the beach.',
      'Struck in the right order they play what the jug sings to itself. I have never managed it.',
      'But first, manners. Tie a ribbon to each rail. One does not ask the sleeping for nothing.',
    ],
    steps: [
      {
        goal: 'Tie ribbons to the wishing rails',
        waiting: 'Two rails on the third step, and one behind me.',
        task: {
          by: 'find',
          label: 'Tie a ribbon',
          leaves: 'tied-ribbon',
          reach: 1.7,
          // On the rails themselves, and turned as they are: a ribbon has no post of its own.
          spots: [
            { id: 'west', x: 123.4, y: STEPS.step3, z: 368 },
            { id: 'east', x: 126.4, y: STEPS.step3, z: 367.8, turn: -6 },
            { id: 'top', x: 125, y: STEPS.summit, z: 353.4 },
          ],
        },
      },
      {
        goal: 'Strike the bowls as the god came down',
        waiting: 'It came down to bathe. I think the song goes the way its feet went.',
        hidden: true,
        task: { by: 'solve', puzzle: 'jugs-song' },
      },
      {
        goal: 'Talk to Keeper Ilo',
        task: {
          by: 'talk',
          person: 'ilo',
          lines: [
            'I heard it. The whole stair heard it. The jug stopped a moment to listen.',
            'Take this bowl. It is too small for the steps, and it has been humming since you began.',
          ],
        },
      },
    ],
    prize: { coins: 900, xp: 900 },
  },
  ...CUP_QUESTS,
  ...QUAY_QUESTS,
  ...UNDERSOLD_QUESTS,
  ...UNLANDED_QUESTS,
  // ------------------------------------------------------------ Mistmere Fen
  {
    id: 'the-second-bell',
    name: 'The Second Bell',
    kind: 'main',
    giver: 'emlyn',
    needs: LET_IN,
    ask: [
      'A boat with a light on the bow. We were told there would be one. That was some time ago.',
      'There is one bell in this tower and two in the water. I ring mine to hear the other answer. It never has.',
      'Ring her, and follow the folk in the white faces. Tell me where they stop. My knees cannot keep up.',
    ],
    steps: [
      {
        goal: 'Ring the bell and follow the white faces',
        waiting:
          'White faces, small lanterns, walking in step. They come out of the long roof. Do not hurry them.',
        task: { by: 'visit', ...inFen(-5.2, -5.2, { reach: 3 }), bell: 55 },
      },
      {
        goal: 'Find whose chair stands empty at supper',
        waiting:
          'They bow to that gate? Then somebody was expected. There is a supper under the long roof, while she rings.',
        task: {
          by: 'find',
          label: 'Read the card',
          model: 'supper-card',
          reach: 1.2,
          spots: [inFen(25, 4.5, { id: 'chair', y: FEN_FLOOR, turn: 135 })],
          bell: 0,
          reads: [
            'For our neighbour under the Green. Three faces, with our love, so that nobody need stare.',
          ],
        },
      },
      {
        goal: 'Land a Rare fish that wears a white face',
        waiting:
          'Three faces. Linnet must see how the blue was laid. The Rare fish here wear one, and anything rarer.',
        task: { by: 'catch', count: 1, area: 'mistmere-fen', rarity: 'rare' },
      },
      {
        goal: 'Show the white face to Linnet Kilner',
        waiting:
          'Linnet is at the kiln. Go by the old wall, or over the roof, and knock the mud off first.',
        task: {
          by: 'talk',
          person: 'linnet',
          lines: [
            'Hold it still. There. That is our blue. My family painted three of those, each larger than a door.',
            'The pattern was never a flower. It is five lamps, each looking at the next, and the last looks over the water.',
            'They stand out there yet, all looking the wrong way. The old village still knows which way is right.',
          ],
        },
      },
      {
        goal: 'Turn the five sunk lamps as they once stood',
        waiting: 'Ring the bell and see where each one shone. Then turn it, and go on to the next.',
        task: { by: 'solve', puzzle: 'five-sunk-lamps' },
      },
      {
        goal: "Find what lies in the bell-wright's yard",
        waiting:
          'The yard is over the water from the kiln, where the old boards stop short. You know what to do about that.',
        task: {
          by: 'find',
          label: "Take the bell's tongue",
          model: 'bell-tongue',
          reach: 1.6,
          spots: [inFen(10.6, -21.1, { id: 'yard', y: FEN_FLOOR, turn: 30 })],
          bell: 0,
        },
      },
      {
        goal: "Take the bell's tongue to Emlyn Toll",
        task: {
          by: 'talk',
          person: 'emlyn',
          lines: [
            'That is her tongue. Somebody took it out for a wedding, so that she would not ring over the music.',
            'And the water came up to see why it was so quiet. I think it only wanted somebody to tell it when.',
            'Keep it. Knock at the gate with it. It will know the sound, and it will stay open for you after this.',
          ],
        },
      },
    ],
    prize: { coins: 9000, xp: 6000 },
  },
  {
    id: 'good-night-mistmere',
    name: 'Good Night, Mistmere',
    kind: 'chain',
    giver: 'wick',
    needs: LET_IN,
    ask: [
      'The old houses said good night to each other. One, and then one, and then one. I counted five.',
      'Their door-bells still stick out of the water. If somebody pulled them in the right order, they would know.',
      'Know what? That we are still here! I would do it, but I am not allowed on the chimneys.',
    ],
    steps: [
      {
        goal: 'Pull the door-bells in the old order',
        waiting:
          'Ring the big bell and watch the windows go out. That is the order. I wrote it down, and then it rained.',
        task: { by: 'solve', puzzle: 'lights-out' },
      },
      {
        goal: 'Stand on Crook Bridge after dark, from 21:00',
        waiting:
          'Now stand under the little roof on Crook Bridge when it is dark. I want to know if they say it back.',
        task: {
          by: 'visit',
          ...inFen(19.7, 28.7, { reach: 2 }),
          time: ['night'],
          sight: { kind: 'answer', ...inFen(19.7, 28.7, { y: 1 }) },
        },
      },
      {
        goal: 'Tell Wick what the houses did',
        task: {
          by: 'talk',
          person: 'wick',
          lines: [
            'They said it BACK? All five? I knew it. I told everyone. I told the heron.',
            'I have tied the old cord again in three places. Pull it there, and she rings just the same.',
            'And you can have my second-best hat. It has a light in it, so people can see you saying good night.',
          ],
        },
      },
    ],
    prize: { coins: 3500, xp: 2200 },
  },
  {
    id: 'one-fish-short',
    name: 'One Fish Short',
    kind: 'errand',
    giver: 'posset',
    needs: LET_IN,
    ask: [
      'There is a supper under that long roof, and it has been one fish short for as long as I can remember.',
      'You only see it while the bell rings. The cook wants a Lingerling, and they only bite then too.',
    ],
    steps: [
      {
        goal: 'Take a Lingerling to the cook at supper',
        waiting:
          'A plain one will do. They bite in the lanes, and only while the bell rings. She is under the long roof then.',
        task: {
          by: 'bring',
          person: 'supper-cook',
          fish: 'lingerling',
          count: 1,
          bell: 0,
          lines: [
            'At last. We have been one fish short all evening. It has been rather a long evening.',
            'Go out by the street, not by the window. And tell Posset that she salts too much.',
          ],
        },
      },
      {
        goal: 'Tell Aunt Posset what the cook said',
        task: {
          by: 'talk',
          person: 'posset',
          lines: [
            "Too much SALT? Well. She would know. She taught my grandmother's grandmother.",
            'She has written you a card, all the same. There is a chair for you in that loft from now on.',
          ],
        },
      },
    ],
    prize: { coins: 2500, xp: 1500 },
  },
  {
    id: 'what-grandmother-hid',
    name: 'What Grandmother Hid',
    kind: 'errand',
    giver: 'jory',
    needs: LET_IN,
    ask: [
      'My great-grandmother hid a box the night the water came, and told nobody where. We are a stubborn family.',
      'But you can still see her do it, while the bell rings. She thinks that nobody is looking.',
    ],
    steps: [
      {
        goal: 'Find the box great-grandmother hid',
        waiting:
          'Follow her while the bell rings, and dig afterwards. She hates to be interrupted.',
        hidden: true,
        task: {
          by: 'find',
          label: 'Dig here',
          reach: 1.6,
          spots: [inFen(-4.4, 31, { id: 'box', y: FEN_BANK })],
        },
      },
      {
        goal: 'Take the box to Jory Withy',
        task: {
          by: 'talk',
          person: 'jory',
          lines: [
            "A whistle cut from a reed, and a note. 'For whoever is nosy enough.' That is her. That is exactly her.",
            'You dug, so you are the nosy one. The whistle is yours. I will keep the note.',
          ],
        },
      },
    ],
    prize: { coins: 2200, xp: 1400 },
  },
  {
    id: 'a-new-doormat',
    name: 'A New Doormat',
    kind: 'errand',
    giver: 'dorrit',
    needs: LET_IN,
    ask: [
      'I want a new doormat. A Doormat Sole, if you see one. They lie in the drowned lanes and feel put upon.',
    ],
    steps: [
      {
        goal: 'Bring Dorrit a Doormat Sole',
        task: {
          by: 'bring',
          person: 'dorrit',
          fish: 'doormat-sole',
          count: 1,
          lines: [
            'Look at it. It has taken to the work already. No, do not step on it, it is working.',
          ],
        },
      },
    ],
    prize: { coins: 1500, xp: 900 },
    // It lies on the pale patch before her counter, where the old one was.
    leaves: [
      { ...inFen(34.86, 20.15, { id: 'sole', y: 0.62, turn: 45 }), model: 'doormat', variant: 1 },
    ],
  },
  ...FEN_TALE,
  FIRST_BOTTLE,
  // ------------------------------------------------------ over every island
  {
    // The long riddle. It begins and ends where small lights go round by night,
    // and Morwen, who asks for nothing, has a word on every step of it.
    id: 'a-step-down',
    name: 'A Step Down',
    kind: 'riddle',
    giver: 'morwen',
    needs: { level: 45, quests: ['a-light-that-answers', 'the-jugs-song'] },
    starts: {
      // On the footbridge, a little way from the pond.
      ...at.bridge(),
      reach: 1.8,
      time: ['night'],
      sight: { kind: 'lights', ...at.bridge(0, 1.8), y: 1.5 },
    },
    ask: [
      'One light has left the others in the pond. It waits by the bridge until you are close, and then it speaks.',
      '"We were ten lamps, and we went out, one here and one there. I am the only one who found the way back."',
      '"Go and see where the others were. Begin with my sister. She is a good deal taller than I am."',
    ],
    steps: [
      {
        goal: 'Stand by my sister when nobody can see her',
        hidden: true,
        waiting:
          'Her sister? Only one lamp on this coast is called she. Come up when it is too thick for me to see her.',
        task: {
          by: 'visit',
          ...at.lighthouse(-2.6, 1.8),
          reach: 4,
          weather: ['fog'],
          sight: { kind: 'flare', ...at.lighthouse(), y: CLIFF + 6.95 },
          reads: [
            'In fog the beam has something to lie on. It goes round once, and stops for a moment over the far bar.',
            '"Nobody lives there. Go while the sun is new, and dig where a wing would fold."',
          ],
        },
      },
      {
        goal: 'Dig where nobody lives, while the sun is new',
        hidden: true,
        waiting:
          'Where nobody lives? Bare sand, bent like a wing, out past the reef. I would be there before breakfast.',
        task: {
          by: 'find',
          label: 'Dig in the wet sand',
          reach: 2.4,
          time: ['dawn'],
          spots: [{ id: 'bar', x: -148, y: SAND, z: 222 }],
          reads: [
            'A tin lamp with no wick. Scratched into its foot is half a name: "...LING".',
            '"She broke her back on a reef, and never let go of the other half."',
          ],
        },
      },
      {
        goal: 'Read the other half of the name',
        hidden: true,
        waiting:
          'A ship with a broken back? There is one on the reef to the west, with her stern still up.',
        task: {
          by: 'find',
          label: 'Read the name',
          reach: 2,
          spots: [{ id: 'stern', x: -227.4, y: SAND, z: 138.6 }],
          reads: [
            '"STAR", and there the wood stops. The Starling. She carried lamps for a trader on a rock.',
            '"He kept one thing back. It has been under a counter ever since, for one coin."',
          ],
        },
      },
      {
        goal: 'Buy what was kept back, for one coin',
        hidden: true,
        waiting:
          'A trader on a rock, with a counter? You have sold her fish. Ask, and have a coin ready.',
        task: {
          by: 'talk',
          person: 'tamsin',
          coins: 1,
          lines: [
            'THAT? It has been under the counter since my grandfather. One coin, he said. Somebody would ask.',
            'It is a wick, and a note. "Light it where a flame leans the wrong way." I never asked. I never do.',
          ],
        },
      },
      {
        goal: 'Light the wick where a flame leans wrong',
        hidden: true,
        waiting:
          "My neighbour's flame on the Knoll never goes out. Once, in a storm, I saw it lean INTO the wind.",
        task: {
          by: 'find',
          label: 'Light the wick',
          reach: 1.8,
          weather: ['storm'],
          spots: [{ id: 'knoll', x: 178, y: SHRINE_Y, z: -283.4 }],
          reads: [
            'The flame leans into the storm, over your hand, and the wick is lit. It hums five notes that you know.',
            '"That is how the stair sings going down. We were always sung home the other way."',
          ],
        },
      },
      {
        goal: 'Sing the stair its song, from end to start',
        hidden: true,
        waiting:
          'Five bowls, on Coral Steps, and a song that runs down to the beach. Then this one runs up from it.',
        task: {
          by: 'find',
          label: 'Strike the bowl softly',
          reach: 1.9,
          inOrder: true,
          spots: [
            { id: 'bowl-beach', x: 107, y: SAND, z: 398 },
            { id: 'bowl-village', x: 145, y: STEPS.step1, z: 389 },
            { id: 'bowl-second', x: 111, y: STEPS.step2, z: 376 },
            { id: 'bowl-third', x: 122, y: STEPS.step3, z: 366.5 },
            { id: 'bowl-summit', x: 115, y: STEPS.summit, z: 357.5 },
          ],
          reads: [
            'The last note does not stop. It goes on up, and hangs over the highest pool, waiting for something.',
            '"Come back under a sky that comes down to look, or one with curtains. And do not look at the sky."',
          ],
        },
      },
      {
        goal: 'Look into the highest pool, not at the sky',
        hidden: true,
        waiting:
          'Falling stars, or lights in the north. You could wait. Or there is a shrine in the Fen that takes requests.',
        task: {
          by: 'visit',
          x: 134,
          z: 357.9,
          reach: 6.5,
          weather: ['stars', 'aurora'],
          reads: [
            'There are lights in the pool that are not in the sky. They make a house, upside down, with every window lit.',
            '"There. They have plenty. Ask at the door, while it has one."',
          ],
        },
      },
      {
        goal: 'Borrow a lamp from a house that is not there',
        hidden: true,
        waiting:
          'A house that is only in the water? Wick waved at one, past the reeds. Ring their bell, and somebody may be in.',
        task: {
          by: 'find',
          label: 'Take a lamp',
          reach: 1.8,
          bell: 0,
          spots: [inFen(-8.4, 54.4, { id: 'water-house', y: 0.75 })],
          reads: [
            '"Take a lamp in with you," says the old man at the door. "We have plenty, and it is only a step down."',
            'It is lit already. "Home," says the small light, "is where you first saw the others."',
          ],
        },
      },
      {
        goal: 'Take it home, where small lights go round',
        hidden: true,
        waiting:
          'Home? You have walked past it since your first night here, by the sound of it. So have I, every night.',
        task: {
          by: 'find',
          label: 'Hold it to the water',
          reach: 2.2,
          time: ['night'],
          spots: [{ id: 'pond', ...at.pond(3.3, -3.9), y: LAWN }],
          reads: [
            'Ten lights, and they stop going round. Under them the water has stairs in it. It always had.',
            '"It is only a step down," says the lamp. "Mind the first one."',
          ],
        },
      },
    ],
    prize: { coins: 25_000, xp: 12_000, rod: 'tenth-lamp-rod' },
  },
  // ------------------------------------------------------------ The Whistling Arches
  {
    id: 'all-in-one-breath',
    name: 'All in One Breath',
    kind: 'errand',
    giver: 'bryony',
    ask: [
      'There is a course here as old as the stone: north under the small arch, and south under the middle one.',
      'North again under the great one, turn, and home the same way.',
      'I time each boat against its own kind, so a bathtub may shame a cutter.',
      'Bring me a fair time. It is on the slate for whatever you are sailing.',
    ],
    steps: [
      {
        goal: 'Weave the arches and back in a fair time',
        waiting:
          'It begins going north, under the small arch. Ease off for the turns. Everybody forgets the turns.',
        task: { by: 'sail', within: 'fair' },
      },
      {
        goal: 'Hear what Bryony heard',
        task: {
          by: 'talk',
          person: 'bryony',
          lines: [
            'There. In at the small one and out again, all on one breath. I held mine too.',
            'My mother gave this to anybody who did it. She gave away three in forty years. The turns, you see.',
          ],
        },
      },
    ],
    prize: { coins: 250, xp: 420 },
  },
  {
    id: 'before-the-echo',
    name: 'Before the Echo',
    kind: 'errand',
    giver: 'bryony',
    needs: { level: 15, quests: ['all-in-one-breath'] },
    soon: 'There is a swifter time than the fair one. I say it to nobody under level 15. It upsets them.',
    ask: [
      'Shout under the great arch, and count. That is how long the echo takes to come home. Not long.',
      'There is a swift time on the slate, under the fair one. Sail that, and you are back before it is.',
    ],
    steps: [
      {
        goal: 'Weave the arches and back in a swift time',
        waiting:
          'The swift time is the lower one. Any boat can do it. I have heard a barrel raft do it.',
        task: { by: 'sail', within: 'swift' },
      },
      {
        goal: 'Tell Bryony, who has heard already',
        task: {
          by: 'talk',
          person: 'bryony',
          lines: [
            'I heard you go out, and I heard you come in, and the echo came in after you, quite put out.',
            'Take this. It fell off the great arch in a storm, and it has been playing itself ever since.',
          ],
        },
      },
    ],
    prize: { coins: 400, xp: 700, rod: 'windpipe-rod' },
  },
  // ------------------------------------------------------------ The Dawdler
  {
    id: 'a-week-of-crusts',
    name: 'A Week of Crusts',
    kind: 'errand',
    giver: 'perpetua',
    ask: [
      'I save them my crusts all week, the little yellow ones behind the feet. I have never seen one close.',
      'I should like to know they are eating. Catch eight for me and have a good look at each.',
    ],
    steps: [
      {
        goal: 'Land Crumbchasers round the Dawdler',
        waiting:
          'Off the ledges, or from your boat, anywhere its feet have been. A lugworm would help.',
        task: { by: 'catch', count: 8, fish: 'crumbchaser' },
      },
      {
        goal: 'Tell Perpetua how they looked',
        task: {
          by: 'talk',
          person: 'perpetua',
          lines: [
            'Round as buttons! All eight? Then somebody else feeds them too. I am not jealous. I am a little jealous.',
            'I whittled this in the evenings. The face is not right. It never looks round for long enough.',
          ],
        },
      },
    ],
    prize: { coins: 180, xp: 340, bait: { id: 'bread-crust', count: 12 } },
  },
  {
    id: 'post-from-the-dawdler',
    name: 'Post from the Dawdler',
    kind: 'errand',
    giver: 'perpetua',
    needs: { level: 15, quests: ['a-week-of-crusts'] },
    soon: 'I am writing a letter. It is not ready yet, and nor are you, I think. Come by at level 15.',
    ask: [
      'I have a letter box, and nobody has ever put anything in it. I think I have to go first.',
      'There is a woman at the Whistling Arches who listens. I see her scarf as we go by. Would you take her this?',
      'We shall not be here when you come back, of course. We shall be somewhere.',
    ],
    steps: [
      {
        goal: "Take Perpetua's letter to Bryony Fetch",
        waiting: 'Her scarf is yellow, and it never hangs down. You cannot miss her.',
        task: {
          by: 'talk',
          person: 'bryony',
          lines: [
            'From the crab? I have heard that crab every other day for years. I never knew that anybody was aboard.',
            'She writes that the beans are up. Tell her it favours its left front foot, and that I will write on Sunday.',
          ],
        },
      },
      {
        goal: 'Find the Dawdler, and tell Perpetua',
        task: {
          by: 'talk',
          person: 'perpetua',
          lines: [
            'On Sunday! Its left front foot. I have been leaning to the right for two years and never knew why.',
            'Take this. It was a bean pole until somebody left it in the ground. It is in no hurry, and I find it catches.',
          ],
        },
      },
    ],
    prize: { coins: 350, xp: 650, rod: 'slowcoach-rod' },
  },
  ...NEAR_QUESTS,
  ...SIMMER_QUESTS,
  ...KEEL_QUESTS,
  ...CITY_QUESTS,
  ...OWL_QUESTS,
  ...ROSE_QUESTS,
  ...BURNISHAW_QUESTS,
  ...HIGHLORN_QUESTS,
  ...GRACEFALL_QUESTS,
  ...LONGWHILE_QUESTS,
  ...THUNDERHEARTH_QUESTS,
  ...GLOWERING_QUESTS,
  ...DUSKQUILL_QUESTS,
  ...NODAWAY_QUESTS,
  ...QUARTERHOLM_QUESTS,
  ...LASHINGS_QUESTS,
  ...LASH_TALES,
  ...CREW_QUESTS,
  ...FAR_QUESTS,
  ...SLAGWATER_QUESTS,
  ...BELLOWS_QUESTS,
  ...EMBER_QUESTS,
  ...CALDERA_QUESTS,
  ...FROST_QUESTS,
  ...STORM_QUESTS,
  ...CHOIR_QUESTS,
  ...CHOIR_ERRANDS,
  ...GODSDEEP_QUESTS,
  ...GODSDEEP_ERRANDS,
  ...LATE_QUESTS,
  ...SWELTER_QUESTS,
  ...SWELTER_MORE_QUESTS,
  ...DAYLIGHT_QUESTS,
  ...DANGLES_QUESTS,
  ...PUNT_QUESTS,
  ...SEVEN_QUESTS,
  ...TOAD_QUESTS,
  ...LOWERING_QUESTS,
  ...EBB_QUESTS,
  ...UNMOVED_QUESTS,
  ...COPPERWOOD_QUESTS,
  ...LODESTONE_QUESTS,
  ...FORT_QUESTS,
  ...EVENING_QUESTS,
  ...UPBEAT_QUESTS,
  ...BRUSHWORK_QUESTS,
  ...FLEETING_QUESTS,
  ...HALF_MADE_QUESTS,
  ...DRIFT_QUESTS,
  ...ENOUGH_QUESTS,
  ...LENDING_QUESTS,
  ...CARD_QUESTS,
  ...DOORMAN_QUESTS,
  ...POSTHASTE_QUESTS,
  ...UNDERTOW_QUESTS,
  ...CRUST_QUESTS,
  ...WINTER_QUESTS,
  ...GEODE_QUESTS,
  ...GLASS_QUESTS,
  ...CLOAKROOM_QUESTS,
  ...CANDLE_QUESTS,
  ...CARRIED_QUESTS,
  ...HALF_PINT_QUESTS,
  ...HALF_PINT_UPPER_QUESTS,
  ...HALF_PINT_LOWER_QUESTS,
  ...EAR_QUESTS,
  ...TRADE_QUESTS,
  ...NOTICING_QUESTS,
  // Before the tales that are told only to whoever has passed one.
  ...TRIALS,
  ...TOWN_TALES,
  ...TOWN_ERRANDS,
  ...FAR_TOWN_ERRANDS,
  ...LOVED_QUESTS,
  ...LOOKOUT_QUESTS,
  ...DEEDS,
  ...EXAMS,
  ...RIDE_QUESTS,
  ...SHELTER_QUESTS,
  ...GUEST_QUESTS,
];

/** Every quest, the older ones with their hints and answers (`questHints.ts`). */
export const QUESTS: readonly Quest[] = ALL_QUESTS.map(withHints);

/**
 * Things in the world to turn or strike. How each is solved is in
 * `secret/puzzles.ts`, for the room alone. A piece is two models, `<model>-base`
 * and `<model>`, whose second version is lit.
 */
export const PUZZLES: readonly Puzzle[] = [
  ...CALDERA_PUZZLES,
  ...TALE_PUZZLES,
  ...FROST_PUZZLES,
  ...SWELTER_PUZZLES,
  ...CANDLE_PUZZLES,
  ...SIMMER_PUZZLES,
  {
    id: 'old-watchers',
    kind: 'turn',
    label: 'Turn the stone owl',
    reach: 1.9,
    model: 'stone-owl',
    lift: 0.55,
    pieces: [
      { id: 'cliff', ...at.lighthouse(-6.75, 7), y: CLIFF, turn: 7 },
      { id: 'market', x: -14, y: LAWN, z: -6.5, turn: 5 },
      { id: 'wood', x: -31.5, y: LAWN, z: -27.5, turn: 6 },
      { id: 'lane', x: 21.25, y: LAWN, z: -34.75, turn: 3 },
      { id: 'beach', ...at.beach(3, -40), y: LAWN, turn: 4 },
    ],
  },
  {
    id: 'jugs-song',
    kind: 'order',
    label: 'Strike the bronze bowl',
    reach: 1.9,
    model: 'song-bowl',
    lift: 0.6,
    pieces: [
      { id: 'beach', x: 107, y: SAND, z: 398 },
      { id: 'village', x: 145, y: STEPS.step1, z: 389 },
      { id: 'second', x: 111, y: STEPS.step2, z: 376 },
      { id: 'third', x: 122, y: STEPS.step3, z: 366.5 },
      { id: 'summit', x: 115, y: STEPS.summit, z: 357.5 },
    ],
  },
  {
    // Sunk and twisted. While the bell rings each throws a stripe of light the
    // way it faced of old, to the next one (`LAMP_STRIPES` in `past.ts`).
    id: 'five-sunk-lamps',
    kind: 'turn',
    label: 'Turn the sunk lamp',
    reach: 1.9,
    model: 'sunk-lamp',
    lift: 0.25,
    together: true,
    pieces: SUNK_LAMPS.map(({ id, x, z, turn }) => inFen(x, z, { id, y: FEN_WET, turn })),
  },
  {
    id: 'lights-out',
    kind: 'order',
    label: 'Pull the door-bell',
    reach: 1.9,
    model: 'bell-pull',
    lift: 0.9,
    pieces: [
      inFen(15.5, 28.8, { id: 'reedcutters', y: FEN_WET }),
      inFen(-0.5, 19.2, { id: 'grandmothers', y: FEN_WET }),
      inFen(12.7, -3.7, { id: 'potters', y: FEN_WET }),
      inFen(38.4, -2.5, { id: 'eelers', y: FEN_WET }),
      inFen(21.2, 43, { id: 'ferrymens', y: FEN_WET }),
    ],
  },
];

/** Fish that people ask for one after another, for more than a stall would pay. */
export const REQUESTS: RequestRules = {
  people: [
    {
      person: 'petra',
      area: 'lanternquay',
      ask: [
        'Any one of these will do. Fresh, mind: landed since we spoke. I can tell. So can they.',
        'I have three buyers, and each of them is sure that the other two are imaginary.',
      ],
      thanks: ['The very thing. The other two have changed their minds. They heard you coming.'],
    },
    {
      person: 'tamsin',
      area: 'open-sea',
      ask: [
        'A ship is due that will take any one of these. Do not ask me why. I never do.',
        'Fresh, though. Landed after today. They are particular about it, for people with a ship like that.',
      ],
      thanks: ['That will do nicely. There will be another ship. There is always another ship.'],
    },
    {
      person: 'marisol',
      area: 'coral-steps',
      ask: [
        'The kitchen up the stair would like one of these, and will not say which. That is for you to say.',
        'Straight out of the water, please. I will make it worth the climb.',
      ],
      thanks: [
        'Up the stair it goes. They will have thought of something else before it gets there.',
      ],
    },
    {
      person: 'posset',
      area: 'mistmere-fen',
      ask: [
        'There are five for supper, and three of them have asked for something. One of these will settle it.',
        'Fresh, dear. Not one that has been in a bag since Sunday. I pay three times what the stall does.',
      ],
      thanks: ['That will do nicely. Go and sit by the kettle. The other two can have soup.'],
    },
    {
      person: 'perpetua',
      area: 'midway-isles',
      ask: [
        'I have the pot on, and nothing for it but beans. If you should meet any of these, I would swap you.',
        'We passed all three on Tuesday, and I had nothing to catch them with. It would have to be a new one.',
      ],
      thanks: [
        'Oh, well done. You had to go back for it, too. We never can.',
        'Look at that. I shall tell the beans.',
      ],
    },
    {
      person: 'maud',
      area: 'emberjaw-caldera',
      ask: [
        'Somebody up in the back teeth has dreamt of one of these three nights running. Would you?',
        'It has to be fresh, or it will not take the smoke. I pay three times what I give over the counter.',
      ],
      thanks: [
        'One breath on this side, one breath on that. Lovely. They will be dreaming of another by tonight.',
      ],
    },
    ...FROST_REQUESTS,
    {
      person: 'signe',
      area: 'frostspire-reach',
      ask: [
        'If you should have one of these by you, I would dearly like to meet it. Any of them. They need not dress.',
        'Only do not tell me about the hook. I know that there was one. We need not go into it.',
      ],
      thanks: [
        'Oh, how do you do! It is looking at me. It shall have the bucket by the window, and the good water.',
      ],
    },
    {
      person: 'ivo',
      area: 'stormcrown-isles',
      ask: [
        'I have not begun yet, and I am expected home with a fish. Any one of these would keep them quiet.',
        'It has to be new today. My aunt can tell. I pay three times what Magnus shouts.',
      ],
      thanks: [
        'Oh. That went well. I do not like it when things go well. Something will be along to make up for it.',
      ],
    },
    {
      person: 'avis',
      area: 'sunken-choir',
      ask: [
        'I have a chord with a hole in it. Any one of these would do for the middle. I can hear where it should be.',
        'It has to be a new one. They forget the tune in a bag. I pay three times what Drusilla weeps for it.',
      ],
      thanks: [
        'Laaa. There it is. Do you hear how the other two sat down? Now I shall not sleep, for joy.',
      ],
    },
    {
      person: 'caspar',
      area: 'godsdeep',
      ask: [
        'Would you have one of these for me that is still asleep? I hold it, for a while, and then I pay for it.',
        'Only a new one. In a bag they lie awake and think. I pay three times what Griselda whispers.',
      ],
      thanks: [
        '(He takes it in both hands, and does not breathe.) Yes. ... It smiled. Did you see? No. Sh.',
      ],
    },
  ],
  shows: 3,
  pays: 3,
  // About what two and four ordinary casts bring.
  least: { common: 45, uncommon: 90 },
  rungs: [
    { from: 0, rarities: ['common', 'uncommon'] },
    { from: 5, rarities: ['uncommon', 'rare'] },
    { from: 15, rarities: ['uncommon', 'rare', 'epic'] },
  ],
  gift: { every: 5, bait: { id: 'goldleaf-minnow', count: 5 } },
};

/** The way down from the pond into the Room Below, and up again. */
/**
 * What a giver says to whoever gives up what they had asked for. Anybody may say
 * any of them: they are asked again as if for the first time.
 */
export const GIVEN_UP: readonly string[] = [
  'No harm done. Come and ask me again some time.',
  'Put it down, then. It will still be there tomorrow.',
  'As you like. If you think better of it, you know where I am.',
  'Then it waits a little longer. It is good at that.',
];

export const PASSAGES: readonly Passage[] = [
  {
    id: 'step-down',
    label: 'Step down',
    quest: 'a-step-down',
    ...at.pond(3.3, -3.9),
    reach: 2.2,
    to: { x: ROOM_BELOW.x, z: ROOM_BELOW.z + 9 },
  },
  {
    id: 'step-up',
    label: 'Climb the steps',
    quest: 'a-step-down',
    x: ROOM_BELOW.x,
    z: ROOM_BELOW.z + 10.4,
    reach: 1.8,
    to: at.pond(3.3, -3.9),
  },
  ...FROST_PASSAGES,
];
