import type { AreaId, Behaviour, Corner } from './types.ts';

/**
 * The shape of the great bosses' data. A boss is woken by a meter everyone on
 * the server fills, and fought by everyone together: by turns they reel
 * against it on a bar like a fish's, and step out of the places it strikes.
 */

/** What an attack on the reel bar does. */
export const LINE_ATTACKS = ['whirl', 'beam', 'hands'] as const;
export type LineAttackKind = (typeof LINE_ATTACKS)[number];

/**
 * The shape of a place that is struck. All but a circle are fixed to the
 * middle of the basin, so that the picture and the rule cannot part.
 *
 * - circle: a round, anywhere on the ring.
 * - lane: straight out from the basin and across the ring.
 * - lunge: the same, wider: the boss itself comes down on it.
 * - band: the inner or the outer half of one side of the ring.
 * - side: one whole side of the ring.
 * - grasp: the whole ring but for some rounds of light, which are safe.
 * - tail: the way in, from the ring to the gate.
 */
export const MARK_KINDS = ['circle', 'lane', 'lunge', 'band', 'side', 'grasp', 'tail'] as const;
export type MarkKind = (typeof MARK_KINDS)[number];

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
  /** Seconds after a line has snapped before the next can be thrown. */
  recastSeconds: number;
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

export interface Boss {
  id: string;
  name: string;
  /** What it is called in full, such as "Ithmere, the Three-Masked". */
  title: string;
  area: AreaId;
  /** Lines of its page in the book: before it is beaten, and after. */
  book: { unmet: string; met: readonly string[] };
  /** What the whole server is told as it wakes, sinks or is beaten. */
  news: { called: string; mist: string; sank: string; beaten: string };
  /** The coat only it gives, and how a player keeps count of its masks' pieces. */
  coat: string;
  shard: { name: string; names: string };
  rod: { id: string; shards: number };
  phases: readonly BossPhase[];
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
    /** Where the knocked out wake, in the sea, and the way they face. */
    wakes: readonly Corner[];
    wakesFacing: number;
  };
  flames: number;
  seconds: {
    /** From the call until it rises, and how soon if everybody on the server is there already. */
    called: number;
    ready: number;
    /** It rears, and nothing strikes yet. */
    entrance: number;
    /** All it stays, from its entrance. */
    stays: number;
    /** With nobody left there for this long it sinks. */
    alone: number;
    /** A knocked-out player lies this long. */
    down: number;
    /** Between a mask's breaking and the next turn. */
    shatter: number;
    /** After it is beaten, until the water is still. */
    end: number;
  };
  /** For each kind of mark: how far it reaches (metres), and the seconds it shows before it lands. */
  marks: Record<MarkKind, { size: number; warning: number }>;
  line: BossLineRules;
  /** The visible meter. `lost` is where it starts after a fight that ran out of time. */
  stir: { lost: number; gifts: number; giftRestSeconds: number };
  prizes: {
    won: BossPrize;
    lost: BossPrize /** Hits or fewer for the gold trophy. */;
    unhurt: number;
  };
}

// ---------------------------------------------------------------- secret

/** How it strikes while it is loose: waves of marks, by name. `boss.ts` in packages/shared knows how each is laid out. */
export const WAVES = ['wells', 'feet', 'fan', 'star', 'march', 'reach', 'grasp'] as const;
export type WaveKind = (typeof WAVES)[number];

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
  /** What it does on foot, and how many waves of it before the lunge. */
  waves: readonly WaveKind[];
  count: number;
  /** Seconds from one wave to the next, and two kinds of wave at a time or one. */
  every: number;
  together: number;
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
  stir: { catches: number; eachMore: number; countedSeconds: number };
}
