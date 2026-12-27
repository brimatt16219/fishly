import { FESTIVAL_WATERS } from './festivals.ts';
import { GREAT_WATERS } from './fish/greatFish.ts';
import { OFF_THE_TOP_WATERS } from './fish/offTheTop.ts';
import { POT_LUCK_WATERS } from './fish/potLuck.ts';
import { TRAVEL_WATERS } from './travellers.ts';
import type { Area } from './types.ts';

/**
 * The eight launch areas in the order a player reaches them, and the open sea
 * between them, which is for every level. Names and order are decided. An
 * area gets its base XP and its waters when its fish are written; until then
 * both are empty.
 */
export const AREAS: readonly Area[] = [
  {
    id: 'lanternquay',
    name: 'Lanternquay',
    levels: { from: 1, to: 15 },
    baseXp: 19,
    habitats: [
      { id: 'shallows', name: 'Shallows' },
      { id: 'harbour', name: 'Harbour' },
      { id: 'rocks', name: 'Rocks' },
    ],
  },
  {
    id: 'coral-steps',
    name: 'Coral Steps',
    levels: { from: 15, to: 35 },
    baseXp: 26,
    habitats: [
      { id: 'pools', name: 'Tide Pools' },
      { id: 'lagoon', name: 'Lagoon' },
      { id: 'drop-off', name: 'Drop-off' },
    ],
  },
  {
    id: 'mistmere-fen',
    name: 'Mistmere Fen',
    levels: { from: 35, to: 60 },
    baseXp: 28,
    habitats: [
      { id: 'drowned-lanes', name: 'Drowned Lanes' },
      { id: 'candlereeds', name: 'Candlereeds' },
      { id: 'sunken-green', name: 'Sunken Green' },
    ],
  },
  {
    id: 'emberjaw-caldera',
    name: 'Emberjaw Caldera',
    levels: { from: 60, to: 95 },
    baseXp: 32,
    habitats: [
      { id: 'warm-shore', name: 'Warm Shore' },
      { id: 'slowfire', name: 'The Slowfire', liquid: 'lava' },
      { id: 'throat', name: 'The Throat', liquid: 'lava' },
    ],
  },
  {
    id: 'frostspire-reach',
    name: 'Frostspire Reach',
    levels: { from: 95, to: 135 },
    baseXp: 36,
    habitats: [
      { id: 'floe-water', name: 'Under the Floes' },
      { id: 'green-deep', name: 'The Green Deep' },
      { id: 'rime-lake', name: 'The Rime Lake' },
      { id: 'sliver-pane', name: 'A Pane with Slivers' },
      { id: 'broad-pane', name: 'A Pane with a Shape' },
      { id: 'dark-pane', name: 'A Pane Gone Dark' },
      { id: 'warm-spring', name: 'The Warm Spring' },
      { id: 'black-well', name: 'The Black Well' },
      { id: 'melted-sky', name: 'The Melted Sky' },
      { id: 'lit-sky', name: 'The Sky, Lit' },
    ],
  },
  {
    id: 'stormcrown-isles',
    name: 'Stormcrown Isles',
    levels: { from: 135, to: 180 },
    baseXp: 40,
    habitats: [
      { id: 'lee-water', name: 'In the Lee' },
      { id: 'wild-sea', name: 'The Wild Sea' },
      { id: 'slate-basin', name: 'A Slate Basin' },
      { id: 'seventh-basin', name: 'After the Seventh' },
      { id: 'bright-basin', name: 'A Basin That Jumps About' },
      { id: 'great-basin', name: 'A Great Basin, Filled' },
      { id: 'glass-pool', name: 'The Pool on Glass' },
      { id: 'woken-pool', name: 'The Pool on Glass, Awake' },
      { id: 'eye-water', name: 'The Eye' },
    ],
  },
  {
    id: 'sunken-choir',
    name: 'The Sunken Choir',
    levels: { from: 180, to: 235 },
    baseXp: 50,
    habitats: [
      { id: 'whirling-sea', name: 'The Whirling Sea' },
      { id: 'launching-pool', name: 'The Launching Pool' },
      { id: 'treble-pool', name: "The Trebles' Pool" },
      { id: 'alto-pool', name: "The Altos' Pool" },
      { id: 'tenor-pool', name: "The Tenors' Pool" },
      { id: 'bass-pool', name: "The Basses' Pool" },
      { id: 'drowned-streets', name: 'The Streets' },
      { id: 'quench-pool', name: 'Where Bells Cool' },
      { id: 'under-the-rose', name: 'Under the Rose' },
    ],
  },
  {
    id: 'godsdeep',
    name: 'The Godsdeep',
    levels: { from: 235, to: 300 },
    baseXp: 64,
    habitats: [
      { id: 'first-rope', name: 'On Forty Metres of Rope' },
      { id: 'last-daylight', name: 'The Last Daylight' },
      { id: 'table-water', name: 'Beside the Long Table' },
      { id: 'the-ink', name: 'The Ink' },
      { id: 'his-water', name: 'The Water by His Bed' },
      { id: 'paint-red', name: 'Red Paint' },
      { id: 'paint-orange', name: 'Orange Paint' },
      { id: 'paint-yellow', name: 'Yellow Paint' },
      { id: 'paint-green', name: 'Green Paint' },
      { id: 'paint-blue', name: 'Blue Paint' },
      { id: 'paint-violet', name: 'Violet Paint' },
      { id: 'paint-rinse', name: 'The Rinse' },
    ],
  },
  {
    id: 'open-sea',
    name: 'Open Sea',
    levels: null,
    baseXp: 22,
    habitats: [
      { id: 'channels', name: 'Channels' },
      { id: 'reef', name: 'Reef' },
      { id: 'deep', name: 'The Deep' },
    ],
  },
  // Where the long riddle ends. It has a page only for whoever has been there.
  {
    id: 'room-below',
    name: 'The Room Below',
    levels: null,
    baseXp: 28,
    habitats: [{ id: 'still-water', name: 'Still Water' }],
  },
  // Under Coral Steps (`insides/coralInsides.ts`): the sink, and the water beside a cup (`cups.ts`).
  {
    id: 'scullery',
    name: 'The Scullery',
    levels: null,
    baseXp: 22,
    habitats: [
      { id: 'sink', name: 'The Sink' },
      { id: 'cup-wake', name: "A Cup's Wake" },
    ],
  },
  // Behind the doors of Mistmere Fen and on its High Moss (`insides/fenInsides.ts`,
  // `maps/highMoss.ts`), and the light of a house somebody was seen home to (`homes.ts`).
  {
    id: 'mistmere-within',
    name: 'Mistmere Within',
    levels: null,
    baseXp: 28,
    habitats: [
      { id: 'flooded-kitchen', name: 'The Flooded Kitchen' },
      { id: 'second-bell', name: 'The Second Bell' },
      { id: 'homelight', name: 'The Light of a House' },
      { id: 'high-water', name: 'The High Water' },
    ],
  },
  // Inside the head of the giant of Emberjaw (`insides/emberInsides.ts`): the sea
  // in his ear, and what he dreams of (`dreams.ts`).
  {
    id: 'emberjaw-within',
    name: 'Emberjaw Within',
    levels: null,
    baseXp: 32,
    habitats: [
      { id: 'ear-water', name: 'The Sea in His Ear' },
      { id: 'dream-sea', name: 'A Dream of the Sea' },
      { id: 'dream-snow', name: 'A Dream of Snow' },
      { id: 'dream-supper', name: 'A Dream of Supper' },
      { id: 'dream-night', name: 'A Dream of Good Night' },
    ],
  },
  // Under the market lane of Lanternquay (`insides/quayInsides.ts`): where its light has run down to.
  {
    id: 'low-harbour',
    name: 'The Low Harbour',
    levels: null,
    baseXp: 34,
    habitats: [{ id: 'sunk-light', name: 'The Sunk Light' }],
  },
  // Below the harbour of Lanternquay, from dusk to dawn (`undersold.ts`): the pool that everybody throws a coin in.
  {
    id: 'undersold',
    name: 'Undersold',
    levels: null,
    baseXp: 26,
    habitats: [{ id: 'coin-pool', name: 'The Coin Pool' }],
  },
  // In a whale (`swallow.ts`). Her pool has eight of its own, and for a while whatever swims where she is.
  {
    id: 'the-swallow',
    name: 'The Swallow',
    levels: null,
    baseXp: 26,
    habitats: [
      { id: 'belly-pool', name: 'Her Belly' },
      { id: 'berth-water', name: 'Behind the Baleen' },
    ],
  },
  // Under the sea, from the Half-Pint (`halfPint.ts`): six fish and a water to every layer.
  {
    id: 'half-pint',
    name: 'Half-Pint',
    levels: null,
    baseXp: 34,
    habitats: [
      { id: 'the-green', name: 'The Green' },
      { id: 'the-snow', name: 'The Snow', baseXp: 40 },
      { id: 'the-lamps', name: 'The Lamps', baseXp: 43 },
      { id: 'the-road', name: 'The Road', baseXp: 60 },
    ],
  },
  // Under the Weighhouse, in the halls of the Unlanded (`unlanded.ts`): six that nobody believes, and what one has lost.
  {
    id: 'hearsay',
    name: 'Hearsay',
    levels: null,
    baseXp: 22,
    habitats: [{ id: 'other-shore', name: 'The Other Shore' }],
  },
  // No place at all, but a page of the book for what comes up only in a trap (`fish/potLuck.ts`).
  {
    id: 'pot-luck',
    name: 'Pot Luck',
    levels: null,
    baseXp: 24,
    habitats: POT_LUCK_WATERS,
  },
  // Nor is this: the page of what skims along the surface, and only a diving bird brings up (`bird.ts`).
  {
    id: 'off-the-top',
    name: 'Off the Top',
    levels: null,
    baseXp: 24,
    habitats: OFF_THE_TOP_WATERS,
  },
  // The small places between the big islands share a page by region, as one
  // page for each would drown the book. Each has a water or more in it.
  {
    id: 'near-isles',
    name: 'The Near Isles',
    levels: null,
    baseXp: 19,
    habitats: [
      { id: 'drizzle-water', name: 'Drizzle Water' },
      { id: 'kettle', name: 'The Kettle' },
      { id: 'rolling-boil', name: 'The Rolling Boil' },
      { id: 'lamplit-water', name: 'Lamplit Water' },
      { id: 'hollow', name: 'The Hollow' },
      { id: 'closed-hand', name: 'The Closed Hand' },
      { id: 'cloak-pool', name: 'The Cloakroom', baseXp: 20 },
      { id: 'old-whispers', name: 'Among Old Whispers', baseXp: 21 },
      { id: 'drip-tray', name: 'The Drip Tray', baseXp: 14 },
    ],
  },
  {
    id: 'midway-isles',
    name: 'The Midway Isles',
    levels: null,
    baseXp: 24,
    habitats: [
      { id: 'windfall-stream', name: 'Windfall Stream' },
      { id: 'wild-stream', name: 'The Stream Gone Wild', baseXp: 32 },
      { id: 'under-the-legs', name: 'Under the Legs' },
      { id: 'lamplit-pools', name: 'Lamplit Pools' },
      { id: 'arch-water', name: 'Under the Arches' },
      { id: 'humming-water', name: 'Humming Water' },
      { id: 'stirred-water', name: 'Stirred Water' },
      { id: 'shell-pond', name: 'The Shell Pond' },
      { id: 'between-neighbours', name: 'Between the Neighbours' },
      { id: 'cap-shade', name: 'Cap Shade' },
      { id: 'half-light', name: 'The Half-Light' },
      { id: 'toad-light', name: 'Down by the Light' },
      { id: 'marmalade', name: 'The Marmalade', baseXp: 21 },
      { id: 'brim-water', name: 'Up to the Brim', baseXp: 26 },
      { id: 'ledge-water', name: 'Between the Ledges', baseXp: 26 },
      { id: 'old-water', name: 'The Old Water', baseXp: 26 },
      { id: 'snap-hole', name: 'The Hole in the Floor', baseXp: 26 },
    ],
  },
  {
    id: 'far-isles',
    name: 'The Far Isles',
    levels: null,
    baseXp: 28,
    habitats: [
      { id: 'still-hour', name: 'The Still Hour' },
      { id: 'level-water', name: 'Level Water' },
      { id: 'raft-shade', name: 'Under the Rafts' },
      { id: 'blossom-pond', name: 'The Blossom Pond' },
      { id: 'midsummer-pool', name: 'Midsummer Pool' },
      { id: 'leaffall-tarn', name: 'Leaffall Tarn' },
      { id: 'ice-hole', name: 'The Ice Hole' },
      { id: 'odd-day', name: 'The Odd Day' },
      { id: 'skyglass', name: 'The Skyglass' },
      { id: 'dart-shadow', name: 'A Quick Shadow' },
      { id: 'leaf-shadow', name: 'A Broad Shadow' },
      { id: 'kite-shadow', name: 'A Wide Shadow' },
      { id: 'lamplit-hold', name: 'The Lamplit Hold' },
      { id: 'dark-hold', name: 'The Dark Hold' },
      { id: 'first-thaw', name: 'The First Thaw', baseXp: 32 },
      { id: 'black-pool', name: 'The Black Pool', baseXp: 32 },
      { id: 'under-lights', name: 'Under the Lights', baseXp: 32 },
      { id: 'dull-pool', name: 'The Ringing Pool', baseXp: 30 },
      { id: 'pool-by-violet', name: 'By Violet Light', baseXp: 30 },
      { id: 'pool-by-amber', name: 'By Amber Light', baseXp: 30 },
      { id: 'pool-by-green', name: 'By Green Light', baseXp: 30 },
      { id: 'running-sand', name: 'Running Sand' },
      { id: 'neck-pool', name: 'The Blue in the Neck' },
      { id: 'last-minute', name: 'The Last Minute', baseXp: 30 },
    ],
  },
  {
    id: 'ember-isles',
    name: 'The Ember Isles',
    levels: null,
    baseXp: 32,
    habitats: [
      { id: 'quench', name: 'The Quench' },
      { id: 'red-cracks', name: 'The Red Cracks', liquid: 'lava' },
      { id: 'the-grin', name: 'The Grin', liquid: 'lava' },
      { id: 'breath-dew', name: 'The Dew' },
      { id: 'banked-fire', name: 'The Banked Fire', liquid: 'lava' },
      { id: 'risen-fire', name: 'The Risen Fire', liquid: 'lava' },
      { id: 'heart-fire', name: 'Under the Heart', liquid: 'lava' },
      { id: 'glass-roots', name: 'The Glass Roots' },
      { id: 'strike-bowl', name: 'The Strike Bowl' },
      { id: 'bed-pool', name: 'The Bed Pool' },
      { id: 'sootpoppy-pool', name: 'At a Sootpoppy' },
      { id: 'wickbell-pool', name: 'At a Wickbell' },
      { id: 'cinderposy-pool', name: 'At a Cinderposy' },
      { id: 'kindlecrown-pool', name: 'At a Kindlecrown' },
      { id: 'low-cloud', name: 'Low on the Cloud' },
      { id: 'open-air', name: 'Over the Cloud' },
      { id: 'high-air', name: 'High over the Cloud' },
    ],
  },
  // The last small places, for levels 150 and on (`latePlaces.ts`). What is behind the doors of the
  // Toll Rock is other areas' water.
  {
    id: 'late-isles',
    name: 'The Late Isles',
    levels: null,
    baseXp: 60,
    habitats: [
      { id: 'hush-water', name: 'Hush Water', baseXp: 52 },
      { id: 'dead-quiet', name: 'Dead Quiet', baseXp: 52 },
      { id: 'moon-none', name: 'No Moon' },
      { id: 'moon-sliver', name: 'The First Sliver' },
      { id: 'moon-half', name: 'The Half Moon' },
      { id: 'moon-swelling', name: 'The Swelling Moon' },
      { id: 'moon-full', name: 'The Full Moon' },
      { id: 'moon-shrinking', name: 'The Shrinking Moon' },
      { id: 'moon-late-half', name: 'The Other Half' },
      { id: 'moon-rind', name: 'The Rind' },
      { id: 'toe-water', name: 'By the Toe' },
      { id: 'toe-stirred', name: 'After a Tickle' },
    ],
  },
  // The jungle island. No band of levels: the river takes any rod from the first day on.
  {
    id: 'swelter',
    name: 'Swelter',
    levels: null,
    baseXp: 36,
    habitats: [
      { id: 'steeped-river', name: 'The Steeped River' },
      { id: 'risen-river', name: 'The River, Risen' },
      { id: 'pad-shade', name: 'Under the Pads' },
      { id: 'basin', name: 'The Basin' },
      { id: 'basin-amber', name: 'The Basin, Amber' },
      { id: 'basin-mint', name: 'The Basin, Mint' },
      { id: 'basin-rose', name: 'The Basin, Rose' },
      { id: 'basin-milk', name: 'The Basin, Milk' },
      { id: 'basin-plum', name: 'The Basin, Plum' },
      { id: 'basin-ink', name: 'The Basin, Ink' },
      { id: 'sulk-pool', name: 'The Pool in the Huff' },
      { id: 'cistern', name: 'The Cistern' },
      { id: 'cistern-downpour', name: 'The Cistern, in Pours' },
      { id: 'cistern-steam', name: 'The Cistern, Steaming' },
      { id: 'cistern-dew', name: 'The Cistern, in Dew' },
      { id: 'cistern-dry', name: 'The Cistern, Dry' },
    ],
  },
  // The island where the last light of the old world lies. For any level from a hundred and forty up.
  {
    id: 'old-daylight',
    name: 'Old Daylight',
    levels: null,
    baseXp: 34,
    habitats: [
      { id: 'rim-bay', name: 'The Grey Bay' },
      { id: 'rim-pools', name: 'The Grey Pools' },
      { id: 'fern-pools', name: 'Fern Deep' },
      { id: 'daylight-lake', name: 'Daylight, by the Bank' },
      { id: 'daylight-deep', name: 'Daylight, the Deep' },
      { id: 'tar-pans', name: 'The Pans' },
      { id: 'ring-hollows', name: 'The Hollows, Filled' },
    ],
  },
  // The isles that hang on lines from the clouds, and the sea they drip on.
  {
    id: 'the-dangles',
    name: 'The Dangles',
    levels: null,
    baseXp: 42,
    habitats: [
      { id: 'dripping-sea', name: 'The Dripping Sea' },
      { id: 'first-pond', name: "First Bite's Pond" },
      { id: 'wet-pond', name: 'The Wet Pond' },
      { id: 'askew-pond', name: 'The Leaning Pond' },
      { id: 'sunny-pond', name: 'The Sunny Pond' },
      { id: 'met-waters', name: 'Where Two Waters Meet' },
      { id: 'long-fall', name: 'Down Through Three' },
      { id: 'loose-cloud', name: 'Straight into the Cloud' },
    ],
  },
  // The town of wrecks. It goes with one's rod: the Dregs are for the first one, and the Drop,
  // the bilges and the tavern's window come with tasks 5.67.2 to 5.67.5.
  {
    id: 'lashings',
    name: 'Lashings',
    levels: null,
    baseXp: 22,
    habitats: [{ id: 'dregs', name: 'The Dregs' }],
  },
  // Out of the window of the tavern that hangs over Lashings (`insides/lashInsides.ts`), on a very long line.
  {
    id: 'unpaid-bill',
    name: 'The Unpaid Bill',
    levels: null,
    baseXp: 30,
    habitats: [{ id: 'long-drop', name: 'The Long Drop' }],
  },
  // No place either, but the page of the great fish that come by in the hunts (`hunts.ts`). The XP
  // of each is its hunt's own; what one earns in an aquarium goes by this.
  {
    id: 'great-fish',
    name: 'Great Fish',
    levels: null,
    baseXp: 24,
    habitats: GREAT_WATERS,
  },
  // The caves under the old islands (`insides/caveInsides.ts`), one page for all of them, as one root
  // grows through all. Each lies under an island of its own, and gives the XP of that.
  {
    id: 'one-root',
    name: 'One Root',
    levels: null,
    baseXp: 26,
    habitats: [
      { id: 'first-water', name: 'The First Water', takes: 'driftwood-rod', baseXp: 19 },
      { id: 'dull-light', name: 'The Dull Pool', baseXp: 26 },
      { id: 'rose-light', name: 'By Rose Light', baseXp: 26 },
      { id: 'gold-light', name: 'By Gold Light', baseXp: 26 },
      { id: 'green-light', name: 'By Green Light', baseXp: 26 },
      { id: 'blue-light', name: 'By Blue Light', baseXp: 26 },
      { id: 'peat-heart', name: 'The Heart of the Peat', baseXp: 28 },
      { id: 'left-spring', name: 'His Left Side', baseXp: 32 },
      { id: 'right-spring', name: 'His Right Side', baseXp: 32 },
      { id: 'larder-melt', name: 'The Larder Melt', baseXp: 34 },
      // Turnturtle: about her as she lies, and the well that is there while she is right way up.
      { id: 'turtle-lee', name: 'The Lee of the Hill', baseXp: 26 },
      { id: 'fish-well', name: 'The Fish Well', baseXp: 32 },
    ],
  },
  // The page of the fish that are on their way: in another water every day of the week (`travellers.ts`).
  {
    id: 'wayfarers',
    name: 'The Wayfarers',
    levels: null,
    baseXp: 24,
    habitats: TRAVEL_WATERS,
  },
  // The page of the fish of all festivals, which bite at home while theirs lasts (`festivals.ts`).
  {
    id: 'high-days',
    name: 'High Days',
    levels: null,
    baseXp: 19,
    habitats: FESTIVAL_WATERS,
  },
];
