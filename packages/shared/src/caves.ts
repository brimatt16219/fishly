import {
  type BoatPiece,
  type CaveRules,
  LENT_COLOURS,
  type LendingCoral,
  type LentColour,
  type WarmThing,
} from '@fishly/content';

/**
 * The caves under the old islands. The room decides all that is done in them by
 * the rules here, and the page only shows it.
 */

/** The record that keeps what a player has done in the caves, among their quests: `count` is how many pieces are free. */
export const CAVES_RECORD = 'caves';

/** What a player has done in the caves. */
export interface CaveDeeds {
  /** The pieces of the boat they have freed, by id. */
  freed: readonly string[];
  /** The doors that have seen a rod of theirs. */
  opened: readonly string[];
  /** Fish landed on a first rod, no more than are needed. */
  tugs: number;
  /** The lent colours they have landed a fish by. */
  hues: readonly LentColour[];
  /** The corners of the Cuttings where they have untied the rope. */
  knots: readonly string[];
  /** The warm things they carry for the Ice Larder, and those that have been held to the ice. */
  warm: readonly string[];
  thawed: readonly string[];
  /** The rod is out of the ice, and theirs. */
  rod: boolean;
  /** Turnturtle has all five pieces of theirs, and when they last turned her over, in milliseconds since 1970, or 0. */
  mended: boolean;
  turnedAt: number;
}

export const NO_DEEDS: CaveDeeds = {
  freed: [],
  opened: [],
  tugs: 0,
  hues: [],
  knots: [],
  warm: [],
  thawed: [],
  rod: false,
  mended: false,
  turnedAt: 0,
};

const OPENED = 'opened:';
const TUGS = 'tugs:';
const HUE = 'hue:';
const KNOT = 'knot:';
const WARM = 'warm:';
const THAWED = 'thawed:';
const ROD = 'rod';
const MENDED = 'mended';
const TURNED = 'turned:';

/** The deeds out of a saved record. Whatever is not known any more is dropped. */
export function readCaveDeeds(
  rules: CaveRules,
  record: { found: readonly string[] } | undefined,
): CaveDeeds {
  const found = record?.found ?? [];
  const after = (start: string): string[] =>
    found.flatMap((one) => (one.startsWith(start) ? one.slice(start.length) : []));
  const tugs = Number(after(TUGS)[0] ?? 0);
  const turnedAt = Number(after(TURNED)[0] ?? 0);
  return {
    freed: rules.pieces.flatMap(({ id }) => (found.includes(id) ? id : [])),
    opened: after(OPENED).filter((door) => rules.doors.some((one) => one.door === door)),
    tugs: Number.isInteger(tugs) ? Math.max(0, Math.min(tugs, rules.first.tugs)) : 0,
    hues: rules.lent.corals.flatMap(({ id }) => (after(HUE).includes(id) ? id : [])),
    knots: rules.cuttings.knots.flatMap(({ id }) => (after(KNOT).includes(id) ? id : [])),
    warm: rules.larder.things.flatMap(({ id }) => (after(WARM).includes(id) ? id : [])),
    thawed: rules.larder.things.flatMap(({ id }) => (after(THAWED).includes(id) ? id : [])),
    rod: found.includes(ROD),
    mended: found.includes(MENDED),
    turnedAt: Number.isInteger(turnedAt) ? Math.max(0, turnedAt) : 0,
  };
}

export const writeCaveDeeds = ({
  freed,
  opened,
  tugs,
  hues,
  knots,
  warm,
  thawed,
  rod,
  mended,
  turnedAt,
}: CaveDeeds): string[] => [
  ...freed,
  ...opened.map((door) => `${OPENED}${door}`),
  `${TUGS}${tugs}`,
  ...hues.map((hue) => `${HUE}${hue}`),
  ...knots.map((knot) => `${KNOT}${knot}`),
  ...warm.map((thing) => `${WARM}${thing}`),
  ...thawed.map((thing) => `${THAWED}${thing}`),
  ...(rod ? [ROD] : []),
  ...(mended ? [MENDED] : []),
  ...(turnedAt > 0 ? [`${TURNED}${turnedAt}`] : []),
];

export const pieceOf = ({ pieces }: CaveRules, id: string): BoatPiece | undefined =>
  pieces.find((piece) => piece.id === id);

/** How much is still to be done before the root lets go of a piece. At nothing it may be taken. */
export function heldBy(rules: CaveRules, piece: string, deeds: CaveDeeds): number {
  if (piece === rules.first.piece) return rules.first.tugs - deeds.tugs;
  if (piece === rules.lent.piece) return rules.lent.corals.length - deeds.hues.length;
  if (piece === rules.cuttings.piece) return rules.cuttings.knots.length - deeds.knots.length;
  if (piece === rules.larder.piece) return iceLeft(rules, deeds);
  return Number.POSITIVE_INFINITY;
}

/** How many hands' breadths of ice are still about the rod in the larder. */
export const iceLeft = ({ larder }: CaveRules, { thawed }: CaveDeeds): number =>
  larder.things.length - thawed.length;

/** The next warm thing a player has with them that has not been held to the ice. */
export const nextWarm = (
  { larder }: CaveRules,
  { warm, thawed }: CaveDeeds,
): WarmThing | undefined =>
  larder.things.find(({ id }) => warm.includes(id) && !thawed.includes(id));

/** Whether a player may turn Turnturtle over again: she is whole for them, and it was not today. `day` is one of the game's, in milliseconds. */
export const mayTurn = ({ mended, turnedAt }: CaveDeeds, now: number, day: number): boolean =>
  mended && (now >= turnedAt + day || now < turnedAt);

/** Whether a player has all her pieces. */
export const hasAllPieces = ({ pieces }: CaveRules, { freed }: CaveDeeds): boolean =>
  pieces.every(({ id }) => freed.includes(id));

export const coralOf = ({ lent }: CaveRules, id: string | undefined): LendingCoral | undefined =>
  lent.corals.find((coral) => coral.id === id);

/** Which water the pool of the Borrowed Light is to somebody, by the colour they have borrowed. Any other stays what it is. */
export function lentWater<W extends { area: string; habitat: string }>(
  rules: CaveRules,
  water: W,
  colour: LentColour | undefined,
): W {
  if (water.area !== rules.area || water.habitat !== rules.lent.habitat) return water;
  const coral = coralOf(rules, colour);
  return coral ? { ...water, habitat: coral.habitat } : water;
}

/** Whether a lamp burns on a hook of the Cuttings, out of the bits that the room shows of them. */
export const hangs = (bits: number, hook: number): boolean => ((bits >> hook) & 1) === 1;

/** How many lamps burn there. */
export const lampsLeft = ({ cuttings }: CaveRules, bits: number): number =>
  cuttings.hooks.filter((_, i) => hangs(bits, i)).length;

/** What the wait for a bite in the heart of the Cuttings is multiplied by: less for every lamp. */
export function cuttingsWait(rules: CaveRules, bits: number): number {
  const { wait, hooks } = rules.cuttings;
  return wait.dark + (wait.lit - wait.dark) * (lampsLeft(rules, bits) / hooks.length);
}

/** What the two pools of the Springs do at an hour. */
export interface Springs {
  /** Which of the two is full, or filling: the first or the second. */
  full: 0 | 1;
  /** `groans`: he is about to turn over. `turns`: the one sinks and the other fills. */
  state: 'still' | 'groans' | 'turns';
  /** How high each stands, from 0 to 1. */
  heights: readonly [number, number];
  /** Hours until he begins to turn over again. */
  left: number;
}

/** How the pools stand by the hour of the day alone, so that the room and every page agree. */
export function springsAt({ springs }: CaveRules, hour: number): Springs {
  const { every, turns, warns } = springs;
  const both = every * 2;
  const now = ((hour % both) + both) % both;
  const full = now < every ? 0 : 1;
  const since = now - full * every;
  const share = Math.min(1, since / turns);
  const left = every - since;
  return {
    full,
    state: since < turns ? 'turns' : left <= warns ? 'groans' : 'still',
    heights: full === 0 ? [share, 1 - share] : [1 - share, share],
    left,
  };
}

/**
 * Whether a cast into one of the springs finds it sunk. While he turns over
 * each counts as long as it is more than half full, so there is always one to
 * fish in. The room allows `slack` hours, for a page a moment behind.
 */
export function isSunk(rules: CaveRules, habitat: string, hour: number, slack = 0): boolean {
  const pool = rules.springs.waters.indexOf(habitat);
  if (pool < 0) return false;
  const stands = (at: number): boolean => (springsAt(rules, at).heights[pool as 0 | 1] ?? 0) >= 0.5;
  return !(stands(hour) || stands(hour - slack) || stands(hour + slack));
}

/** From the browser: pull at a piece of the boat, touch a coral that lends its light, leave a lamp on a hook or untie the rope. */
export type CaveRequest =
  | { type: 'pull'; piece: string }
  | { type: 'touch'; coral: LentColour }
  | { type: 'hang'; hook: number }
  | { type: 'untie'; knot: string }
  /** Begins to haul the chain on the rudder iron, or lets go of it. */
  | { type: 'haul'; on: boolean }
  /** Takes a warm thing where it is to be had. */
  | { type: 'warm'; thing: string }
  /** Holds the next warm thing to the ice, or takes it away again. */
  | { type: 'thaw'; on: boolean }
  /** Takes the rod, once there is no more ice about it. */
  | { type: 'rod' }
  /** Sets the five pieces into Turnturtle. */
  | { type: 'mend' }
  /** Takes hold of one of her oars, or lets go. */
  | { type: 'oar'; on: boolean };

export function readCaveRequest(value: unknown): CaveRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, piece, coral, hook, knot, on, thing } = value as Record<string, unknown>;
  if (type === 'pull' && typeof piece === 'string' && piece.length <= 40) return { type, piece };
  const lent = LENT_COLOURS.find((one) => one === coral);
  if (type === 'touch' && lent) return { type, coral: lent };
  if (type === 'hang' && Number.isInteger(hook) && (hook as number) >= 0 && (hook as number) < 16) {
    return { type, hook: hook as number };
  }
  if ((type === 'haul' || type === 'thaw' || type === 'oar') && typeof on === 'boolean') {
    return { type, on };
  }
  if (type === 'warm' && typeof thing === 'string' && thing.length <= 40) return { type, thing };
  if (type === 'rod' || type === 'mend') return { type };
  if (type === 'untie' && typeof knot === 'string' && knot.length <= 40) return { type, knot };
  return undefined;
}

/**
 * `held`: the root has not let go yet. `free`: they have it already. `lit`: a lamp burns there. `deep`: water
 * stands over it. `unasked`: they have not seen what it is for. `nothing`: they have nothing warm with them.
 * `ice`: there is ice about it still. `pieces`: some of the boat is missing. `up`: she is up, or on her way.
 */
export type CaveProblem =
  | 'away'
  | 'busy'
  | 'trading'
  | 'held'
  | 'free'
  | 'lit'
  | 'deep'
  | 'unasked'
  | 'nothing'
  | 'ice'
  | 'pieces'
  | 'up';

/** From the room, to one player. */
export type CaveMessage =
  /** All they have done, on joining and after every change. */
  | ({ type: 'deeds' } & CaveDeeds)
  /** A door has seen a rod of theirs for the first time, by the rod's id. */
  | { type: 'shown'; door: string; rod: string }
  /** The colour their bobber has now and for how many seconds, or none any more. */
  | { type: 'lent'; colour?: LentColour; seconds: number }
  /** How far the chain is in, in seconds of hauling, out of how many, and how many hands are on it. None: it was let go. */
  | { type: 'haul'; done: number; of: number; hands: number }
  | { type: 'freed'; piece: string; coins: number; xp: number }
  /** They have taken a warm thing. */
  | { type: 'took'; thing: string }
  /** What they hold to the ice, for how many of how many seconds of one alone, and how many stand by it. None: it is let be. */
  | { type: 'thaw'; thing: string; done: number; of: number; hands: number }
  /** The rod in the ice is theirs. */
  | { type: 'rod'; rod: string; xp: number }
  | { type: 'mended' }
  /** How far her oars are pulled, in seconds of one pair of hands, how many pull, and whether one of them may turn her. No hands: it was let go. */
  | { type: 'oars'; done: number; of: number; hands: number; able: boolean }
  /** Turnturtle was pulled over so many seconds ago, by somebody. Also told on joining while it matters. */
  | { type: 'turned'; ago: number; by: string }
  /** She is as she always was: only development tools say it. */
  | { type: 'unturned' }
  | { type: 'refused'; problem: CaveProblem };
