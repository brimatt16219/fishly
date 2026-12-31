import { type SchemaType, schema, t } from '@colyseus/schema';
import type { Season, Weather } from '@fishly/content';
import type { LineSight } from '@fishly/shared';
import { BossState } from './BossState.ts';
import { HuntState } from './HuntState.ts';

/**
 * What every player in the room sees alike. Colyseus sends changes to each
 * browser several times a second. Nothing secret goes in here: no fish is
 * named, and the bite shows only the tell the fisher is shown too.
 */
export const PlayerState = schema(
  {
    /** A made-up name until there are accounts. */
    name: t.string().default(''),
    /** The id of the title worn under the name, or empty. The room checks it was earned. */
    title: t.string().default(''),
    /** Their guild's tag and crest (`crestText`), or empty. */
    tag: t.string().default(''),
    crest: t.string().default(''),
    /** The look as JSON, checked by `readLook` before it is stored. */
    look: t.string().default(''),
    /** The id of the rod in their hand. */
    rod: t.string().default(''),
    /** The enchant on that rod whose sparks show, by id, or empty. */
    glow: t.string().default(''),
    /** Whether that rod is worn gilded, for its three jobs. */
    gilt: t.boolean().default(false),
    /** The flower on that rod, by id, if it is the one that takes them. Else empty. */
    head: t.string().default(''),
    /** The id of the bobber on their line. */
    bobber: t.string().default(''),
    /** The boat they are aboard, by its owner's id, or empty. Aboard, the place below is the boat's own. */
    aboard: t.string().default(''),
    /** The aquarium hall they are in, by its key, `grotto` down at the altar, `hold` in the Low Hold, or empty. Those in different ones do not meet. */
    inside: t.string().default(''),
    /** In the Low Hold: whether their lamp is out. */
    dark: t.boolean().default(false),
    /** The gear against cold, storm or depth they have on over their clothes, by its id, or empty. */
    suit: t.string().default(''),
    /** How cold, storm or depth has hold of them, as `ailing` writes it, or 0. */
    ails: t.uint8().default(0),
    x: t.float32().default(0),
    z: t.float32().default(0),
    facing: t.float32().default(0),
    line: t.string<LineSight>().default('stowed'),
    /** What they are doing: empty, an emote's id, 'sit' on the ground, or 'sit:' and a seat's id. */
    pose: t.string().default(''),
    /** Counts emotes, so that waving twice is seen twice. */
    poses: t.uint16().default(0),
    /** Counts casts, so a new cast shows even when the line was already out. */
    casts: t.uint16().default(0),
    /** Where their bobber lies: in the sea, or on the ground of whatever carries them along. */
    bobberX: t.float32().default(0),
    bobberZ: t.float32().default(0),
    /**
     * For a bait that hangs from a kite: 1 to 101 for how much of the string is out, and 0 for a bobber.
     * More by 101 for one's own kite, not a lent one.
     */
    kite: t.uint8().default(0),
    /** The net over their stern, by its id, or empty; and whether it is in the water behind them. */
    net: t.string().default(''),
    towing: t.boolean().default(false),
    /** The plumage of the diving bird that is with them, by its id, or empty. */
    bird: t.string().default(''),
    /** The animal that goes along with them, and those that lie about on their boat, as `petText` writes them, or empty. */
    pet: t.string().default(''),
    pets: t.string().default(''),
    /** The second rod they have propped up at the water (`readProp`), or empty. */
    propped: t.string().default(''),
    /** The colour a coral of the Borrowed Light has lent their bobber, or empty. */
    lent: t.string().default(''),
    /** Who sits on their shoulder besides: the Purser of Lashings, by his id, or empty. */
    rider: t.string().default(''),
    /** On the lamplighter's round, with a flame on a pole in place of the rod. */
    flame: t.boolean().default(false),
    /** At a bite: the splash size, 1 to 3, and how the bobber moves. */
    splash: t.uint8().default(0),
    motion: t.string().default(''),
  },
  'PlayerState',
);
export type PlayerState = SchemaType<typeof PlayerState>;

/** A boat on the water. */
export const BoatState = schema(
  {
    /** Its id in the game data. */
    kind: t.string().default(''),
    x: t.float32().default(0),
    z: t.float32().default(0),
    facing: t.float32().default(0),
    /** Somebody aboard has a spirit lantern, which hangs at the bow. */
    lantern: t.boolean().default(false),
    /** Its owner's Crest Flag: empty for none, 'plain' for somebody in no guild, or their guild's crest. */
    flag: t.string().default(''),
    /** Its owner has the lamp from under the eighth bench of Turnturtle, which hangs over the stern. */
    homeLamp: t.boolean().default(false),
    /** The lamp of Candlemouth that hangs from it, by its id. */
    lamp: t.string().default(''),
    /** The mist lets it through, for that lantern or because it was called inside. */
    letIn: t.boolean().default(false),
    /** Tied up beside the Dawdler or Raftmarket (`hitchCode`), or 0. It goes where that goes. */
    hitch: t.uint8().default(0),
    /** The coat of a fish that its sails or its pennant wear, or empty. */
    sail: t.string().default(''),
    /** Grows by one, and round again, each time it does what it alone does (`boatActs.ts`). */
    acts: t.uint8().default(0),
    /** Whom its owner takes along for a quest (`Rides.ts`): a townsperson's id, or nobody. */
    rider: t.string().default(''),
  },
  'BoatState',
);
export type BoatState = SchemaType<typeof BoatState>;

/** A shoal: busy water where fish bite sooner. Where it is, and nothing of how long it stays. */
export const ShoalState = schema(
  { x: t.float32().default(0), z: t.float32().default(0), radius: t.float32().default(0) },
  'ShoalState',
);
export type ShoalState = SchemaType<typeof ShoalState>;

/** A trap in the water, which all see as its buoy. */
export const BuoyState = schema(
  {
    kind: t.string().default(''),
    x: t.float32().default(0),
    z: t.float32().default(0),
    /** There is a fish in it. */
    has: t.boolean().default(false),
  },
  'BuoyState',
);
export type BuoyState = SchemaType<typeof BuoyState>;
/** The light that drifts about Mistmere Fen, where it lies now. Fish bite sooner round it. */
export const LightState = schema(
  {
    x: t.float32().default(0),
    z: t.float32().default(0),
    /** Where that is in words, such as "by the ringing stage". */
    words: t.string().default(''),
  },
  'LightState',
);
export type LightState = SchemaType<typeof LightState>;

export const IslandState = schema(
  {
    players: t.map(PlayerState),
    /** Every boat out, by its owner's id. */
    boats: t.map(BoatState),
    /** The shoals about now. A new one always has a new id. */
    shoals: t.map(ShoalState),
    /** The buoys of the traps of everybody here, by their player's id, a space and the trap's place. */
    buoys: t.map(BuoyState),
    /** The drifting light while it lies somewhere, or none. A new one always has a new id. */
    lights: t.map(LightState),
    /** Whether the lamp of the Snuffed Light burns. Which way its beam points follows from the hour. */
    beam: t.boolean().default(false),
    /** Which of the old lamps of Lanternquay burn, as bits: `lamps.ts` in the game data has them in order. */
    lamps: t.uint16().default(0),
    /** Which night it is, or comes next, for Undersold: it is counted on at noon. */
    night: t.uint32().default(0),
    /** Which corners of the Cuttings have a lamp left on them, as bits: `caves.ts` in the game data has them in order. */
    hooks: t.uint16().default(0),
    /** By how many quarters the seasons of Longwhile have gone on, while its lever holds them (`longwhile.ts`). */
    shift: t.uint8().default(0),
    /** How many strokes of the lullaby have been struck since the giant of Emberjaw began to stir, and whether he has sighed. */
    lullaby: t.uint8().default(0),
    sighs: t.boolean().default(false),
    /** How full of oil the lantern of Frostspire Reach is, from 0 to 1, and seconds it still burns. */
    oil: t.float32().default(0),
    lantern: t.uint16().default(0),
    /** The hour of the game day, 0 to 24. Written once a second; browsers run the clock between. */
    hour: t.float32().default(9),
    /** Development tools: a stopped clock, and a clock running fast. */
    paused: t.boolean().default(false),
    speed: t.float32().default(1),
    /** The weather over the whole island, until the next dawn or dusk. */
    weather: t.string<Weather>().default('clear'),
    /** The weathers forecast, soonest first. Never says that a rare one is coming. */
    forecast: t.array('string'),
    season: t.string<Season>().default('spring'),
    /** Seconds the Dawdler is into its round, written now and then; pages walk it on between. */
    dawdler: t.float32().default(0),
    /** The real time in whole seconds, by which the stray weathers go, written now and then; pages count on between. */
    strays: t.uint32().default(0),
    /** Seconds into the clock of the travelling whales (`pod.ts`). */
    pod: t.float32().default(0),
    /** Which stay at a berth Raftmarket is on, and seconds until it casts off, written now and then. */
    raft: t.uint32().default(0),
    raftLeft: t.uint16().default(0),
    /** Seconds the Swallow is into her round, written now and then, and what is in her pool: a place among `seas` and one more, or 0. */
    swallow: t.float32().default(0),
    mouthful: t.uint8().default(0),
    /** Seconds the Lantern Drift is along its way, written now and then, or -1 by day. */
    drift: t.float32().default(-1),
    /** Whole minutes of real time until the season turns. */
    seasonMinutes: t.uint16().default(0),
    /** Who stands on each guild statue since the last month was closed, as `StatueView`, or empty. */
    statues: t.array('string'),
    /** The great boss of Mistmere Fen: its meter, and the fight while there is one. */
    boss: t.ref(BossState),
    /** And Orrowen, under the lake of Frostspire Reach. */
    hart: t.ref(BossState),
    /** And the Weatherback, off the Stormcrown Isles. */
    ray: t.ref(BossState),
    /** And Clamorne, in the Nave of the Sunken Choir. */
    crab: t.ref(BossState),
    still: t.ref(BossState),
    /** The great fish about now, or on their way. A new one always has a new id. */
    hunts: t.map(HuntState),
  },
  'IslandState',
);
export type IslandState = SchemaType<typeof IslandState>;
