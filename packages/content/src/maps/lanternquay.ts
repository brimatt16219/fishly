/**
 * Lanternquay as a place: what stands where (`lanternquayLayout.ts`), the
 * shape of the land, its walls and waters (`lanternquay.json`, which Blender
 * also reads to build the ground), and how much room each model takes up
 * (`footprints.json`, written by `pnpm models`).
 */

import { LOW_BOATS } from '../boats.ts';
import { FESTIVALS } from '../festivals.ts';
import { GUILDS } from '../guilds.ts';
import { FAR_LIGHT_AT } from '../halfMade.ts';
import { HIGHLORN_SPANS } from '../places/highlorn/shape.ts';
import { HIGH_BRIDGE, LOW_BRIDGE } from '../places/rosewater/shape.ts';
import { PUZZLES } from '../quests.ts';
import { SEA } from '../sea.ts';
import { SEA_MARKS_RULES } from '../seaMarks.ts';
import { TOWNSFOLK } from '../townsfolk.ts';
import type { Corner, Footprints, IslandMap } from '../types.ts';
import footprintsData from './footprints.json' with { type: 'json' };
import { ISLET_BLOCKING, ISLETS } from './islets.ts';
import shape from './lanternquay.json' with { type: 'json' };
import { ARCHES } from './lanternquayIsland.ts';
import { AFLOAT, BUILDINGS, LAMPS, NATURE, PROPS, WALKWAYS } from './lanternquayLayout.ts';
import { QUAY_BLOCKING } from './quayThings.ts';
import { placements, type Row } from './rows.ts';

export { PEGS } from '../insides/cloakroom.ts';
export { BRIGHT_POOL } from '../insides/fleetingInsides.ts';
export { CRYSTALS, POINTS } from '../insides/geode.ts';
export { STOVE } from '../insides/restOfWinter.ts';
export { BELLOWS, CHEST, inChest } from '../places/bellows.ts';
export { BRUSHWORK_AT, BRUSHWORK_COVE } from '../places/brushworkCove.ts';
export { BURNISHAW_AT, LEVEL as BURNISHAW_LEVEL } from '../places/burnishaw/at.ts';
export { COGS, ENGINE_HALL, JETS, STACKS, STRINGS, VALVE } from '../places/burnishaw/dress.ts';
export { BEDS_GROUND, CINDERBLOOM_AT, OWN_BED_AT } from '../places/cinderbloomBeds.ts';
export { COPPERWOOD_AT, COPPERWOOD_PLACE } from '../places/copperwood.ts';
export { EVENING_AT } from '../places/crookgable/at.ts';
export { DUSK_SPOTS, DUSKQUILL_AT, onDuskquill } from '../places/duskquill/at.ts';
export { SHAPE as DUSK_SHAPE } from '../places/duskquill/shape.ts';
export {
  EBB_AT,
  EBB_BELL,
  EBB_DIAL,
  EBB_HEIGHTS,
  EBB_HOUSES,
  EBB_LAMPS,
  EBB_PIT,
  EBB_STREET,
  EBB_TUB_Y,
  EBB_TUBS,
} from '../places/ebbStreet.ts';
export { GLASSWRACK_AT, KILN_AT, WRACK_GROUND } from '../places/glasswrack.ts';
export { GLOWERING_AT, onGlowering } from '../places/glowering/at.ts';
export { SHAPE as GLOWERING_SHAPE } from '../places/glowering/shape.ts';
export { GRACEFALL_AT, LEVEL as GRACEFALL_LEVEL } from '../places/gracefall/at.ts';
export { SHAPE as GRACEFALL_SHAPE } from '../places/gracefall/shape.ts';
export { HALF_AT, HALF_SPOTS } from '../places/halfMadeIsland.ts';
export { HIGHLORN_AT, LEVEL as HIGHLORN_LEVEL } from '../places/highlorn/at.ts';
export { SHAPE as HIGHLORN_SHAPE, TARN_WATER } from '../places/highlorn/shape.ts';
export { LAMP_HEIGHT } from '../places/hollowkeel/light.ts';
export { BLUFF, BLUFF_CLOUD, BLUFF_TOP, KITEHOOK_AT } from '../places/kitehookBluff.ts';
export { LODESTONE_AT, LODESTONE_ROCK } from '../places/lodestoneRock.ts';
export { LONG_LEGS } from '../places/longLegs.ts';
export { LEVEL as LONGWHILE_LEVEL, LONGWHILE_AT } from '../places/longwhile/at.ts';
export { LONGWHILE_CLOCKS } from '../places/longwhile/clocks.ts';
export { SHAPE as LONGWHILE_SHAPE } from '../places/longwhile/shape.ts';
export { HOLD } from '../places/lowHold.ts';
export { MOON_PAN } from '../places/moonBasin.ts';
export { MOTHWICK_POOLS, MOTHWICK_WOOD } from '../places/mothwickWood.ts';
export * as NODAWAY_SPOTS from '../places/nodaway/at.ts';
export { SHAPE as NODAWAY_SHAPE, STARS as NODAWAY_STARS } from '../places/nodaway/shape.ts';
export { FINGERS, PALM } from '../places/openPalm.ts';
export { WOOD_AT, WOOD_MOUNDS } from '../places/overnightWood.ts';
export { BASIN, VANE } from '../places/quarterholm.ts';
export {
  onRock,
  SEVEN_ALONE,
  SEVEN_NETS,
  SEVEN_PLANKS,
  SEVEN_QUEST,
  SEVEN_RAFT,
  SEVEN_ROCKS,
} from '../places/sevenAlone.ts';
export { FORTS_AT, KETTLE } from '../places/simmerdown/at.ts';
export { FLATS, FLATS_PAN } from '../places/skyglassFlats.ts';
export { CUT, CUT_AT, inCut, SLAGWATER_CUT } from '../places/slagwaterCut.ts';
export { KEEPSTONE, LOWERING_AT, SNAP_HUT, THE_LOWERING } from '../places/theLowering.ts';
export {
  THE_UNMOVED,
  UNMOVED_AT,
  UNMOVED_CANAL,
  UNMOVED_LAST,
  UNMOVED_POOL,
} from '../places/theUnmoved.ts';
export { UPBEAT_AT, UPBEAT_SHAPE, UPBEAT_UP } from '../places/theUpbeat.ts';
export { FLINT_SPOTS, onThunderhearth, THUNDERHEARTH_AT } from '../places/thunderhearth/at.ts';
export { SHAPE as FLINT_SHAPE } from '../places/thunderhearth/shape.ts';
export {
  CAP_REST,
  STEM_DOOR,
  TOAD_CAPS,
  TOADSTOOLS,
  TOADSTOOLS_AT,
  WIDOW_AT,
} from '../places/toadstools.ts';
export { GANGWAY, HULL, KEEL, TURNTURTLE, TURNTURTLE_AT } from '../places/turnturtle.ts';
export { LEVEL_BASIN, SCALES } from '../places/weighhouse.ts';
export { ORCHARD_TREES, STREAM_COURSE, WINDFALL_ORCHARD } from '../places/windfallOrchard.ts';
export { CORAL_STEPS, type Fall, stepAt } from './coralSteps.ts';
export { edgeWalls, sideWalls } from './edges.ts';
export { ANVILS, CRADLE, EMBERJAW_CALDERA, JAW, turned } from './emberjawCaldera.ts';
export { HIGH_MOSS, MOSS, MOSS_LAMPS, onMoss } from './highMoss.ts';
export { type RoomSide, WALL_WAYS } from './insideRooms.ts';
export { ISLETS, type Islet, type Pool } from './islets.ts';
export { HULL_AFT, HULL_DECK, KIT, KIT_BLOCKING, kitDoor, kitShip } from './kits.ts';
export { AQUARIUM, BOAT_DOCK, ISLAND_PATHS, STAIRS } from './lanternquayIsland.ts';
export * from './lanternquayLayout.ts';
export { KETTLE_DOOR, MISTMERE_FEN, OLD_HOUSES, type OldHouse, TOWER } from './mistmereFen.ts';
export { onQuay, QUAY_PLACES, QUAY_SPAWN } from './quayPlaces.ts';
export { placements } from './rows.ts';

/**
 * Models that stand in a player's way, and how much of the box each covers
 * at body height counts: a rock or a bush is round, so the corners of its box
 * are open, and a pine's low branches are no wall. Small things underfoot, such as buckets, flowers and paving,
 * block nothing.
 */
export const BLOCKING: Readonly<Record<string, number>> = {
  'tackle-shop': 1,
  hut: 1,
  'house-tall': 1,
  'quay-red-tree': 0.5,
  'house-narrow': 1,
  cottage: 1,
  warehouse: 1,
  'aquarium-hall': 1,
  harbourmaster: 1,
  'market-stall': 1,
  'notice-board': 1,
  'heaviest-board': 1,
  workbench: 1,
  'stone-wall': 1,
  shack: 1,
  lighthouse: 0.85,
  well: 1,
  'fish-stall': 1,
  'yard-post': 0.3,
  'yard-forge': 0.95,
  'yard-anvil': 1,
  'yard-tub': 1,
  'yard-timber': 1,
  'yard-rods': 1,
  'yard-tools': 1,
  'yard-trestle': 0.9,
  'net-rack': 1,
  crate: 1,
  barrel: 1,
  'fish-crate': 1,
  anchor: 1,
  bench: 1,
  fence: 1,
  'log-pile': 1,
  stump: 1,
  'crab-trap': 1,
  'dock-post': 1,
  rowboat: 1,
  signpost: 0.5,
  'lantern-post': 0.5,
  rock: 0.8,
  boulder: 0.8,
  bush: 0.5,
  'tree-round': 1,
  'tree-pine': 0.2,
  'guild-desk': 1,
  boutique: 1,
  'spare-blanket': 1,
  'district-lamp': 0.6,
  'flower-tub': 0.9,
  'garden-bed': 1,
  hedge: 1,
  'shop-hats': 0.9,
  'boat-frame': 0.9,
  'goods-heap': 0.9,
  ...Object.fromEntries(GUILDS.boards.map(({ id }) => [`guild-statue-${id}`, 1])),
  ...QUAY_BLOCKING,
  ...ISLET_BLOCKING,
  ...Object.fromEntries(PUZZLES.map(({ model }) => [`${model}-base`, 0.9])),
  // Townsfolk are narrower than their boxes, which take in their tools.
  ...Object.fromEntries(TOWNSFOLK.people.map(({ id, model }) => [`townsfolk-${model ?? id}`, 0.7])),
};

/** Where the townsfolk stand, on every island, as models in the way: but for those who go elsewhere for some players. */
export const TOWNSFOLK_PLACED = placements(
  TOWNSFOLK.people
    .filter(({ later, comes, travels, called }) => !later && !comes && !travels && !called)
    .map(({ id, model, x, y, z, turn }) => [`townsfolk-${model ?? id}`, x, y, z, turn] as const),
);

/** The two posts of every arch: what is between them is open, so its box says nothing. */
const ARCH_POSTS = placements(
  ARCHES.flatMap(([, x, y, z, turn = 0]) =>
    [-2.3, 2.3].map((side): Row => {
      const angle = (turn * Math.PI) / 180;
      return ['dock-post', x + side * Math.cos(angle), y, z - side * Math.sin(angle)];
    }),
  ),
);

/** What the pieces of puzzles stand on, on every island. */
const PUZZLES_PLACED = placements(
  PUZZLES.flatMap(({ model, pieces }) =>
    pieces.map(({ x, y, z }) => [`${model}-base`, x, y, z] as const),
  ),
);

type Outline = readonly Corner[];

export const LANTERNQUAY_MAP: IslandMap = {
  area: 'lanternquay',
  reach: 120,
  wade: shape.wade,
  openWater: shape.openWater,
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  walls: shape.walls as unknown as readonly Outline[],
  waters: shape.waters as unknown as IslandMap['waters'],
  stillWaters: shape.still as unknown as readonly Outline[],
  walkways: WALKWAYS,
  // Boats afloat and the like are in the water already, where no one walks.
  obstacles: [
    ...LAMPS,
    ...BUILDINGS,
    ...PROPS,
    ...NATURE,
    ...AFLOAT,
    ...ARCH_POSTS,
    ...TOWNSFOLK_PLACED,
    ...PUZZLES_PLACED,
  ].filter((spot) => spot.model in BLOCKING),
  afloat: [...AFLOAT, ...LAMPS.filter((spot) => spot.model === 'fishing-boat')],
  blocking: BLOCKING,
  footprints: footprintsData as unknown as Footprints,
};

/**
 * The whole sea as one map: Lanternquay and every islet, each where it stands.
 * The page and the room both walk, sail and fish by this one. The sea between
 * is the open sea's, past the water that is Lanternquay's own.
 */
export const SEA_MAP: IslandMap = {
  ...LANTERNQUAY_MAP,
  reach: SEA.reach,
  land: {
    ...LANTERNQUAY_MAP.land,
    ...Object.fromEntries(
      ISLETS.flatMap(({ id, land }) =>
        Object.entries(land).map(([name, outline]) => [`${id}:${name}`, outline]),
      ),
    ),
  },
  walls: [...LANTERNQUAY_MAP.walls, ...ISLETS.flatMap(({ walls }) => walls)],
  waters: [...LANTERNQUAY_MAP.waters, ...ISLETS.flatMap(({ waters }) => waters)],
  stillWaters: [...LANTERNQUAY_MAP.stillWaters, ...ISLETS.flatMap(({ dry = [] }) => dry)],
  ways: [
    ...ISLETS.flatMap(({ ways = [] }) => ways),
    ...FESTIVALS.map(({ id, walls }) => ({
      id: `dress ${id}`,
      walkways: [],
      walls,
      open: [{ by: 'plain', festival: id }] as const,
    })),
  ],
  pools: ISLETS.flatMap(({ pools = [] }) =>
    pools.map(
      ({
        y,
        outline,
        habitat = 'pools',
        area = 'coral-steps',
        liquid,
        drains,
        dreamt,
        below,
        slips,
      }) => ({
        habitat,
        area,
        y,
        outline,
        ...(liquid && { liquid }),
        ...(drains && { drains }),
        ...(dreamt && { dreamt }),
        ...(below && { below }),
        ...(slips && { slips }),
      }),
    ),
  ),
  basins: ISLETS.flatMap(({ basin }) => (basin ? [basin] : [])),
  // The highest first, whichever place it is on.
  terraces: ISLETS.flatMap(({ terraces = [] }) => terraces).sort((a, b) => b.y - a.y),
  beyond: {
    area: 'open-sea',
    from: SEA.waters.home,
    near: 'channels',
    deep: { habitat: 'deep', from: SEA.waters.deep, clear: SEA.waters.clear },
    places: SEA.places,
  },
  spans: {
    [HIGH_BRIDGE]: 'all',
    [LOW_BRIDGE]: LOW_BOATS,
    'burn-courtesy': LOW_BOATS,
    ...HIGHLORN_SPANS,
  },
  walkways: [...LANTERNQUAY_MAP.walkways, ...ISLETS.flatMap(({ walkways }) => walkways)],
  obstacles: [
    ...LANTERNQUAY_MAP.obstacles,
    ...ISLETS.flatMap(({ lamps, things }) => [...lamps, ...things]).filter(
      (spot) => spot.model in BLOCKING,
    ),
  ],
  afloat: [
    ...LANTERNQUAY_MAP.afloat,
    ...ISLETS.flatMap(({ afloat }) => afloat),
    ...placements(
      SEA_MARKS_RULES.marks.map(({ id, x, z, turn }) => [`mark-${id}`, x, 0, z, turn] as const),
    ),
    // Four floats and a sign keep the room for the light that everybody builds.
    ...placements([['works-site', FAR_LIGHT_AT.x, 0, FAR_LIGHT_AT.z]]),
  ],
};
