import { CALDERA_CHARMS } from './calderaGear.ts';
import { FEN_CHARMS, FEN_OPEN } from './fenGear.ts';
import { FROST_CHARMS } from './frostGear.ts';
import type { Charm } from './types.ts';

/**
 * Charms: small bonuses worn while fishing, in the places `LEVELS.charmSlots`
 * opens. All are earned. More come with bosses and guilds in milestone 3.
 */
export const CHARMS: readonly Charm[] = [
  {
    id: 'harbour-knot',
    name: 'Harbour Knot',
    description: 'Tied by everyone who knows the fish of the bay.',
    // The 12 fish the page had when players set out to earn it, though it holds 17 now.
    earn: { by: 'page', area: 'lanternquay', share: 0.7 },
    stats: { lure: 6 },
  },
  {
    id: 'worn-cork',
    name: 'Worn Cork',
    description: 'Shaped to your thumb by a few hundred fish.',
    earn: { by: 'catches', catches: 300 },
    stats: { control: 4 },
  },
  {
    id: 'moth-jar',
    name: 'Moth Jar',
    description: 'Shake it gently. It only wakes when the sun is down.',
    earn: { by: 'rarity', rarity: 'epic' },
    stats: { luck: 15 },
    time: ['dusk', 'night'],
  },
  {
    id: 'smooth-stone',
    name: 'Smooth Stone',
    description: 'For steady hands, from someone who has been patient.',
    earn: { by: 'mastery', tier: 3, species: 3 },
    stats: { calm: 6 },
  },
  {
    id: 'bait-tin',
    name: 'Bait Tin',
    description: 'A tight lid. Sometimes the hook comes back with the bait still on.',
    earn: { by: 'giant', species: 4 },
    keepsBait: 0.25,
  },
  {
    id: 'bright-scale',
    name: 'Bright Scale',
    description: 'It changes colour when you are not looking.',
    earn: { by: 'shiny', species: 1 },
    coats: 1.2,
  },
  {
    id: 'salt-compass',
    name: 'Salt Compass',
    description: 'It does not point north. It points at fish, but only out at sea.',
    earn: { by: 'page', area: 'open-sea' },
    stats: { lure: 12 },
    area: 'open-sea',
  },
  {
    id: 'keepers-pebble',
    name: "Keeper's Pebble",
    description: 'A crumb of the stair. It is warm, and only on the island it came from.',
    earn: { by: 'page', area: 'coral-steps' },
    stats: { luck: 20 },
    area: 'coral-steps',
  },
  {
    id: 'thimble-bell',
    name: 'Thimble Bell',
    description: "The bell-wright's sample, the size of a thimble. It hums when you are near home.",
    earn: { by: 'page', area: 'mistmere-fen' },
    stats: { lure: 6, luck: 14 },
    area: 'mistmere-fen',
  },
  ...CALDERA_CHARMS,
  ...FROST_CHARMS,
  {
    id: 'owl-feather',
    name: 'Owl Feather',
    description: 'Left on a sill in thanks. The dark is quieter with it on.',
    earn: { by: 'quest', quest: 'the-old-watchers' },
    stats: { control: 3, calm: 6 },
    time: ['night'],
  },
  // Made at the workbench (`recipes.ts`).
  {
    id: 'brass-thimble',
    name: 'Brass Thimble',
    description: 'For the first tug, which is always the rudest.',
    earn: { by: 'made' },
    gives: { reel: { start: 0.05 } },
  },
  {
    id: 'pocket-barometer',
    name: 'Pocket Barometer',
    description: 'It taps you on the hip when the weather turns.',
    earn: { by: 'made' },
    gives: { when: { weather: ['rain', 'fog', 'wind', 'storm'], stats: { lure: 10 } } },
  },
  {
    id: 'dream-feather',
    name: 'Dream Feather',
    description: 'Wave it once over the water and the fish forgets what it was doing.',
    earn: { by: 'made' },
    gives: { nap: 1.5 },
  },
  {
    id: 'amber-bead',
    name: 'Amber Bead',
    description: 'The thing inside it blinks when a god is near.',
    earn: { by: 'made' },
    gives: { blessed: 1.5 },
  },
  ...(FEN_OPEN ? FEN_CHARMS : []),
];
