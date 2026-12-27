import type { AreaId, Behaviour, Corner } from './types.ts';

/**
 * The shape of the great bosses' data. A boss is woken by a meter everyone on
 * the server fills, and fought by everyone together: by turns they reel
 * against it on a bar like a fish's, and step out of the places it strikes.
 */

/**
 * What an attack on the reel bar does.
 *
 * - whirl: over it the bar shrinks.
 * - beam: a bar over it as it burns loses grip.
 * - hands: they close in from both ends and hold a bar that touches them.
 * - rime: over it the bar moves slowly.
 * - tine: a point stands up out of the track, and the bar cannot pass until it
 *   has leant on it long enough to break it.
 * - beat: the whole track lights up for a moment, and whoever holds the button
 *   down just then loses grip.
 * - gust: it blows the bar towards one end for as long as it lasts.
 * - charge: a wide patch that fills up, and a bar still over it as it goes off
 *   loses grip.
 * - echo: for as long as it lasts the bar is pushed again by what the player
 *   pressed two seconds before. Whoever presses calmly hears little of it.
 * - hush: everything goes slowly for a while, and each new press is heard and
 *   loses a little grip. Whoever presses seldom and long is let be.
 */
export const LINE_ATTACKS = [
  'whirl',
  'beam',
  'hands',
  'rime',
  'tine',
  'beat',
  'gust',
  'charge',
  'echo',
  'hush',
] as const;
export type LineAttackKind = (typeof LINE_ATTACKS)[number];

/**
 * The shape of a place that is struck. On a ring all but a circle are fixed to
 * the middle of the basin, so that the picture and the rule cannot part.
 *
 * - circle: a round, anywhere on the ring.
 * - lane: straight out from the basin and across the ring.
 * - lunge: the same, wider: the boss itself comes down on it.
 * - band: the inner or the outer half of one side of the ring.
 * - grasp: the whole ring but for some rounds of light, which are safe.
 * - tail: the way in, from the ring to the gate.
 *
 * On ice a lane begins where the boss is, and there are two more:
 *
 * - burst: a great round, where it comes up itself.
 * - plate: a whole plate of the floor, which then goes under.
 *
 * At sea they strike boats, and a circle whoever stands on the wall:
 *
 * - bolt: a round on the water that lightning comes down on.
 * - point: a round that a towed boat would be drawn over, where a splinter of
 *   the crown comes up.
 * - foam: a wave across all of the water. It knocks over whatever does not have
 *   its bow into it.
 *
 * In the Nave, where a circle strikes only those who take part, there is one more:
 *
 * - toll: a ring of sound that runs out over the floor from the bell. Whoever stands
 *   behind a pier as it goes by does not hear it.
 *
 * At the Bedside, where a circle again strikes only those who take part:
 *
 * - hush: an eye opens, and whoever walks before it has closed again is seen.
 */
export const RING_MARKS = ['circle', 'lane', 'lunge', 'band', 'grasp', 'tail'] as const;
export const ICE_MARKS = ['circle', 'burst', 'lane', 'lunge', 'plate'] as const;
export const SEA_MARKS = ['circle', 'bolt', 'point', 'foam'] as const;
export const NAVE_MARKS = ['circle', 'toll'] as const;
export const BED_MARKS = ['circle', 'hush'] as const;
export type RingMark = (typeof RING_MARKS)[number];
export type IceMark = (typeof ICE_MARKS)[number];
export type SeaMark = (typeof SEA_MARKS)[number];
export type NaveMark = (typeof NAVE_MARKS)[number];
export type BedMark = (typeof BED_MARKS)[number];
export type MarkKind = RingMark | IceMark | SeaMark | NaveMark | BedMark;

/** The reel bar of a boss fight. The page moves it by these the moment the player presses. */
export interface BossLineRules {
  stepsPerSecond: number;
  bar: {
    width: number;
    perControl: number;
    widest: number;
    push: number;
    drift: number;
    topSpeed: number;
    bounce: number;
  };
  /**
   * How firmly the player holds on: it fills while the mark is inside the bar
   * and drains while it is not. At nothing the line snaps.
   */
  grip: { start: number; fillSeconds: number; drainSeconds: number; graceSeconds: number };
  /** Over a whirlpool the bar shrinks to this share of itself, and grows again outside it. */
  whirl: { least: number; shrinkSeconds: number; growSeconds: number };
  /** A bar over a beam as it burns loses this much grip. */
  beam: { cost: number };
  /** A bar that touches the hands is held still, and then let be for a while. */
  hands: { heldSeconds: number; restSeconds: number };
  /** In rime the bar's fastest is this share of what it is. */
  rime?: { slow: number };
  /** Seconds the bar has to lean on a tine until it breaks. */
  tine?: { leanSeconds: number };
  /** Grip lost by whoever holds on through a beat. */
  beat?: { cost: number };
  /** How hard a gust blows the bar along, beside `push`, and the grip a charge takes. */
  gust?: { push: number };
  charge?: { cost: number };
  /** Seconds until an echo comes back, and how hard it pushes, beside `push`. */
  echo?: { after: number; push: number };
  /** In a hush the bar has this share of its speed and of its push, and each new press costs grip. */
  hush?: { slow: number; cost: number };
  /** With a boss that sings, notes to press and hold come in place of the bar and its mark. */
  song?: SongRules;
  /** Seconds after a line has snapped before the next can be thrown. */
  recastSeconds: number;
}

/** What a song in place of the bar forgives, and what a mistake costs. */
export interface SongRules {
  /** Steps before and after a note in which a press counts as it: more with Control, up to a most. */
  window: { steps: number; perControl: number; widest: number };
  /** Grip lost by a press at no note, by a press at an echo, and by a note that went by. */
  costs: { stray: number; echo: number; missed: number };
}

/** A line of a boss's song, in whole eighths. */
export interface SongPhrase {
  id: string;
  /** All of it, with the rest at its end. */
  eighths: number;
  /**
   * `[when, how long to hold, how high]`, and the Calm of a rod from which the note falls
   * away. With nothing to hold it is only struck. How high is from 0 to 6.
   */
  notes: readonly (readonly [number, number, number, number?])[];
  /** Every note before this eighth comes back as an echo that many eighths later, to be let pass. */
  echo?: number;
}

/** One of its faces: a mask, or what is under them. */
export interface BossPhase {
  id: string;
  name: string;
  /** A few words as it turns to the front, over the fight. */
  says: string;
}

/** What one player gets, all at once. */
export interface BossPrize {
  coins: number;
  xp: number;
  /** Pieces of its masks, which its rod is made of. */
  shards: number;
  /** Fish that will come up in its own coat, one after another, from the next one landed. */
  coated: number;
}

/** What every great boss has, whatever it is fought on. */
interface BossBase {
  id: string;
  name: string;
  /** What it is called in full, such as "Ithmere, the Three-Masked". */
  title: string;
  area: AreaId;
  /** Lines of its page in the book: before it is beaten, and after. */
  book: { unmet: string; met: readonly string[] };
  /** What the whole server is told as it wakes, goes or is beaten. */
  news: { called: string; way: string; sank: string; beaten: string };
  /** The coat only it gives, if it gives one, and the part of the pouch that is a piece of it. */
  coat?: string;
  shard: { id: string; names: string };
  /** Its rod, and how many shards the recipe for it asks. */
  rod: { id: string; shards: number };
  /** A fish on the page of the great ones that comes up with every win. */
  fish?: string;
  phases: readonly BossPhase[];
  flames: number;
  seconds: {
    /** From the call until it rises, and how soon if everybody on the server is there already. */
    called: number;
    ready: number;
    /** It comes up, and nothing strikes yet. */
    entrance: number;
    /** All it stays, from its entrance. */
    stays: number;
    /** With nobody left there for this long it goes. */
    alone: number;
    /** A knocked-out player lies this long. */
    down: number;
    /** Between the breaking of one phase and the next turn. */
    shatter: number;
    /** After it is beaten, until all is still. */
    end: number;
    /** Its warmth stays this long after a fight, where cold would take whoever came without a coat. */
    warm?: number;
  };
  line: BossLineRules;
  /** The visible meter. `lost` is where it starts after a fight that ran out of time. */
  stir: { lost: number; gifts: number; giftRestSeconds: number };
  prizes: {
    won: BossPrize;
    lost: BossPrize;
    /** Hits or fewer for its trophy, and what the book calls that. */
    unhurt: number;
    trophy: string;
  };
}

/** For each kind of mark: how far it reaches (metres), and the seconds it shows before it lands. */
export type MarkSizes<K extends MarkKind> = Readonly<Record<K, { size: number; warning: number }>>;

/** A boss in a basin, faced from a ring round it. */
export interface RingBoss extends BossBase {
  ground: 'ring';
  arena: {
    /** The middle of the basin, in the sea. */
    x: number;
    z: number;
    /** The eight sides of the ring are this far from the middle, inside and out. */
    inner: number;
    outer: number;
    /** How high it stands over the water. */
    y: number;
    /** The way in runs from the ring this far from the middle, straight along `angle`, and is this wide. */
    way: { angle: number; until: number; width: number };
    /** The middle of the ring's sides has a well each, this far from the middle of the basin. */
    wells: number;
    /** The corners have a lamp each; a round of light by one has its middle this far out. */
    lamps: number;
    /** The way that is open while it is awake, by its id in the island's map. */
    gate: string;
  };
  marks: MarkSizes<RingMark>;
}

/** A boss under a frozen floor, which it breaks from below. */
export interface IceBoss extends BossBase {
  ground: 'ice';
  arena: {
    /** The middle of the floor, in the sea, how high it lies, and how far it reaches. */
    x: number;
    z: number;
    y: number;
    radius: number;
    /**
     * The plates it breaks into, by a spot in each, as metres from the middle: a
     * place belongs to the plate whose spot is nearest. The first is the middle
     * one, where the boss stands up at last.
     */
    plates: readonly Corner[];
    /** Where somebody who was knocked out wakes, in the sea: by the braziers on the bank. */
    wakes: readonly Corner[];
    /** Metres from the middle within which all of the floor is told of. */
    told: number;
  };
  marks: MarkSizes<IceMark>;
  /** A hole that a player saws to get a line down to it. */
  hole: {
    ahead: number;
    seconds: number;
    apart: number;
    radius: number;
    /** How far from a hole a player may stand, and how far from it the boss's light may lie. */
    reach: number;
    holds: number;
    /** Open at once: so many, and one more for each player more. */
    most: number;
    /** What is said to whoever throws with no way down. */
    none: string;
  };
  /** The trees that its antlers leave standing. */
  trees: {
    /** At once: so many for one player, and one more for every so many more. */
    most: number;
    each: number;
    /** How thick one is, and how far round it no hole stays open. */
    trunk: number;
    chills: number;
  };
  /** Seconds that it has its eyes on somebody before it charges at them. */
  eyes: number;
  /** Seconds a plate stays under, and the most of them at once, as a share of all. */
  thaw: { under: number; most: number };
}

/**
 * A boss that swims round and round on open water and tows whoever has a line
 * on it. It is fought from boats, and from a wall that its way goes past.
 */
export interface SeaBoss extends BossBase {
  ground: 'sea';
  arena: {
    /** The middle of its way, in the sea, and how high the water is. */
    x: number;
    z: number;
    y: number;
    /** Its way is an oval that reaches this far to either side of that, along x and along z. */
    wide: number;
    deep: number;
    /** Metres round its way that still belong to the fight. */
    round: number;
    /** How far the flat water reaches that goes with it. */
    calm: number;
    /** The wall whoever has no boat fights from, how high it stands, and where one of them wakes. */
    wall: readonly Corner[];
    wallY: number;
    wakes: readonly Corner[];
    /** Metres from the middle within which all of it is told of. */
    told: number;
  };
  marks: MarkSizes<SeaMark>;
  /** How it tows. The middle part is what `towed` in packages/shared works by. */
  tow: {
    /** Metres from which a line thrown from a boat takes hold, and more than which one comes off. */
    reach: number;
    parts: number;
    /** Where lines take hold, in metres from its middle, its nose at +z. More boats than these lie farther back. */
    hooks: readonly { x: number; z: number }[];
    swing: { line: number; lean: number; leans: number };
    /** Metres a second: as it comes, waiting for whoever has no line on, with everybody on, and while it is loose. */
    speeds: { comes: number; waits: number; tows: number; loose: number };
    /** Seconds between two rows of splinters in its way. */
    points: number;
  };
  /** How fast a wave goes, how far it comes from, and how far off it a bow may point: as it is, and with the bell rung in time. */
  foam: { speed: number; span: number; within: number; rung: number };
  /** On the wall: forks that catch a bolt if somebody holds them up in time, and the bell. */
  forks: { at: readonly Corner[]; reach: number; each: number };
  bell: { x: number; z: number; reach: number; before: number };
}

/**
 * A boss that walks about in a hall whose water goes and comes with it. Of the two halls
 * of the Nave it takes the one that the song has left dry, so that whoever fishes in the
 * other goes on fishing. Spots are `[out, along]` in metres: out from the middle of the
 * aisle towards that hall, whichever it is, and along the Nave.
 */
export interface NaveBoss extends BossBase {
  ground: 'nave';
  arena: {
    /** The middle of the Nave, in the sea, and how high the floor of its halls and its aisle lie. */
    x: number;
    z: number;
    y: number;
    aisleY: number;
    /** The room it is in. */
    room: string;
    /** The hall lies between the first two; what belongs to the fight, between `from` and `wide`. */
    aisle: number;
    bank: number;
    from: number;
    wide: number;
    deep: number;
    /** The feet of the steps down to the floor. */
    steps: readonly Corner[];
    /** Stout pieces of stone that sound does not go round, and that a rope can be tied to. */
    piers: readonly Corner[];
    /** Where it lies while it is on the line. */
    pool: Corner;
    /** Where somebody who was knocked out wakes, in the sea. */
    wakes: readonly Corner[];
    /** Metres from the middle within which all of it is told of. */
    told: number;
  };
  marks: MarkSizes<NaveMark>;
  /** How fast a ring of sound runs, and how wide and how long the quiet is behind a pier. */
  toll: { speed: number; quiet: { wide: number; long: number } };
  /** How it walks up and down the hall: so far to either side, so fast, and when it has somewhere to be. */
  walk: { along: number; speed: number; hurries: number };
  /** The ropes it drags, and how many have to be tied: with one player, with two or three, and with more. */
  ropes: {
    /** Where their ends lie, from its middle. */
    ends: readonly Corner[];
    needs: readonly [number, number, number];
    /** How near one takes hold of one, how near a pier it is tied, and from how far off it slips away. */
    reach: number;
    ties: number;
    slips: number;
  };
  /** Seconds that the water takes, and how full a hall is, from 0 to 1, when it lifts whoever stands in it. */
  water: { takes: number; lifts: number; knee: number };
  /** Muffled: where it sits, and where each voice is answered, from the one of one stroke on. Neither goes by the side. */
  voices: { seat: Corner; staves: readonly Corner[]; reach: number; seconds: number };
  /** Out of its bell: where the old one lies, where the new one comes down, and the pier its rope is at. */
  bare: {
    old: Corner;
    ring: Corner;
    pier: number;
    reach: number;
    /** Nobody may be so near it or the ring, or it runs; and how fast it creeps, and runs. */
    shy: number;
    creeps: number;
    runs: number;
  };
}

/**
 * A fish on the line of somebody who has fallen asleep over it, landed for him by everybody
 * at his bedside, and quietly. It hangs at one of the marks of his line and comes up through
 * them; at last it lies beside the bed, and its hook is taken out. Spots are metres from the
 * middle of the room.
 */
export interface BedBoss extends BossBase {
  ground: 'bed';
  arena: {
    /** The middle of the Bedside, in the sea, and how high its floor lies. */
    x: number;
    z: number;
    y: number;
    /** The room it is in. */
    room: string;
    /** What belongs to the fight: so far to either side, and between these two along the bed. */
    wide: number;
    from: number;
    to: number;
    /** The water it lies in, and where it lies while it is on the line. */
    pool: readonly Corner[];
    lies: Corner;
    /** Where somebody who was knocked out wakes, in the sea. */
    wakes: readonly Corner[];
    /** Metres from the middle within which all of it is told of. */
    told: number;
  };
  marks: MarkSizes<BedMark>;
  /** How long he breathes in, in each phase, and out, and for how long his eye is open. */
  breath: { in: readonly number[]; out: number; looks: number };
  /** The marks a line runs down past, seconds from one to the next, and where it hangs: before and after the half of each phase. */
  depths: {
    marks: readonly { name: string; metres: number }[];
    runs: number;
    at: readonly (readonly [number, number])[];
  };
  /**
   * The great line, which goes round the pool: where hands get hold of it and from how far,
   * how many breaths all of them need, and what one pull of everybody counts for more.
   */
  haul: { grips: readonly Corner[]; reach: number; breaths: number; together: number };
  /**
   * How near he is to waking, from 0 to 1: what goes off it in a second, and what a pull out
   * of time, somebody struck and a snapped line put on it. In a crowd each is heard the less,
   * and once he has half woken, the line gives so much again.
   */
  quiet: {
    calms: number;
    wrong: number;
    struck: number;
    snap: number;
    crowd: number;
    gives: number;
  };
  /** Its hook: where it lies at last, from how far a hand gets to it, how many it takes of those there, and for how long. */
  hook: { at: Corner; reach: number; share: number; most: number; seconds: number };
}

export type Boss = RingBoss | IceBoss | SeaBoss | NaveBoss | BedBoss;

// ---------------------------------------------------------------- secret

/** How it strikes while it is loose: waves of marks, by name. `boss.ts` in packages/shared knows how each is laid out. */
export const WAVES = ['wells', 'feet', 'fan', 'star', 'march', 'reach', 'grasp'] as const;
/** The same for one under the ice: `iceGround.ts` in packages/shared lays them, in the order they are written here for each phase. */
export const ICE_WAVES = ['stamp', 'grow', 'furrow', 'charge', 'floes', 'sweep'] as const;
/** And for one at sea (`seaGround.ts`), in the order they are written here as well. */
export const SEA_WAVES = ['bolts', 'walk', 'foam', 'twice'] as const;
/** And for one in a hall (`naveGround.ts`), in the order they are written here as well. */
export const NAVE_WAVES = ['toll', 'peal', 'knock', 'voices'] as const;
/** And for one at a bedside (`bedGround.ts`), one for each breath, in the order they are written here as well. */
export const BED_WAVES = ['pat', 'walk', 'hush', 'feels', 'calm'] as const;
export type RingWave = (typeof WAVES)[number];
export type IceWave = (typeof ICE_WAVES)[number];
export type SeaWave = (typeof SEA_WAVES)[number];
export type NaveWave = (typeof NAVE_WAVES)[number];
export type BedWave = (typeof BED_WAVES)[number];
export type WaveKind = RingWave | IceWave | SeaWave | NaveWave | BedWave;

/** How one of its faces fights. */
export interface BossPhaseSecret {
  /** How the mark on the bar moves, as a fish's does. */
  tempo: number;
  behaviours: readonly Behaviour[];
  /** Seconds of one player's pulling that break it, and the share of that for somebody alone. */
  pullSeconds: number;
  /** What it does on the bar, and the seconds between one and the next. */
  attacks: readonly LineAttackKind[];
  gap: { least: number; most: number };
  /** With a boss that sings: its lines, drawn one after another with `gap` between, and the steps an eighth takes. */
  song?: { eighth: number; phrases: readonly SongPhrase[] };
  /** What it does on foot, and how many waves of it before the lunge. */
  waves: readonly WaveKind[];
  count: number;
  /** Seconds from one wave to the next, and two kinds of wave at a time or one. */
  every: number;
  together: number;
  /** It begins loose, and not on the line: there is something new to be seen on the floor. */
  loose?: true;
  /** What breaking one of its trees costs it, as a share of this phase. */
  tree?: number;
  /** And what a bolt that somebody catches with a fork costs it. */
  fork?: number;
  /** What it costs it in all to have every rope tied, every voice answered, a new bell put over it, or all of its line pulled in. */
  deed?: number;
  /** Seconds it lies hooked if nothing of that was done. */
  slack?: number;
}

export interface BossSecret {
  phases: readonly BossPhaseSecret[];
  /** A player alone needs this share of the pulling; each one more adds this much of one's. */
  alone: number;
  eachMore: number;
  /** Seconds it lies hooked before it breaks loose, if its strength holds. */
  hookedSeconds: number;
  /** The first strike after it breaks loose, and how long it lies dazed after the lunge. */
  firstStrike: number;
  dazed: number;
  /** What a player must have done to be counted as having helped: seconds of pulling, or on the ring. */
  helped: { pulling: number; there: number };
  /** Catches in its waters that wake it: for one player fishing there, and for each one more. */
  stir: {
    catches: number;
    eachMore: number;
    countedSeconds: number;
    /** So many squares of ice rubbed clear count as one catch, and at most one catch in so many seconds. */
    windows?: { squares: number; every: number };
    /** The share of the meter that lighting the lantern of the area fills. */
    lantern?: number;
  };
}
