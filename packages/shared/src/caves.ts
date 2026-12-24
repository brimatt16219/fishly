import {
  type BoatPiece,
  type CaveRules,
  LENT_COLOURS,
  type LendingCoral,
  type LentColour,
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
}

export const NO_DEEDS: CaveDeeds = { freed: [], opened: [], tugs: 0, hues: [], knots: [] };

const OPENED = 'opened:';
const TUGS = 'tugs:';
const HUE = 'hue:';
const KNOT = 'knot:';

/** The deeds out of a saved record. Whatever is not known any more is dropped. */
export function readCaveDeeds(
  rules: CaveRules,
  record: { found: readonly string[] } | undefined,
): CaveDeeds {
  const found = record?.found ?? [];
  const after = (start: string): string[] =>
    found.flatMap((one) => (one.startsWith(start) ? one.slice(start.length) : []));
  const tugs = Number(after(TUGS)[0] ?? 0);
  return {
    freed: rules.pieces.flatMap(({ id }) => (found.includes(id) ? id : [])),
    opened: after(OPENED).filter((door) => rules.doors.some((one) => one.door === door)),
    tugs: Number.isInteger(tugs) ? Math.max(0, Math.min(tugs, rules.first.tugs)) : 0,
    hues: rules.lent.corals.flatMap(({ id }) => (after(HUE).includes(id) ? id : [])),
    knots: rules.cuttings.knots.flatMap(({ id }) => (after(KNOT).includes(id) ? id : [])),
  };
}

export const writeCaveDeeds = ({ freed, opened, tugs, hues, knots }: CaveDeeds): string[] => [
  ...freed,
  ...opened.map((door) => `${OPENED}${door}`),
  `${TUGS}${tugs}`,
  ...hues.map((hue) => `${HUE}${hue}`),
  ...knots.map((knot) => `${KNOT}${knot}`),
];

export const pieceOf = ({ pieces }: CaveRules, id: string): BoatPiece | undefined =>
  pieces.find((piece) => piece.id === id);

/** How much is still to be done before the root lets go of a piece. At nothing it may be taken. */
export function heldBy(rules: CaveRules, piece: string, deeds: CaveDeeds): number {
  if (piece === rules.first.piece) return rules.first.tugs - deeds.tugs;
  if (piece === rules.lent.piece) return rules.lent.corals.length - deeds.hues.length;
  if (piece === rules.cuttings.piece) return rules.cuttings.knots.length - deeds.knots.length;
  return Number.POSITIVE_INFINITY;
}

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

/** From the browser: pull at a piece of the boat, touch a coral that lends its light, leave a lamp on a hook or untie the rope. */
export type CaveRequest =
  | { type: 'pull'; piece: string }
  | { type: 'touch'; coral: LentColour }
  | { type: 'hang'; hook: number }
  | { type: 'untie'; knot: string };

export function readCaveRequest(value: unknown): CaveRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, piece, coral, hook, knot } = value as Record<string, unknown>;
  if (type === 'pull' && typeof piece === 'string' && piece.length <= 40) return { type, piece };
  const lent = LENT_COLOURS.find((one) => one === coral);
  if (type === 'touch' && lent) return { type, coral: lent };
  if (type === 'hang' && Number.isInteger(hook) && (hook as number) >= 0 && (hook as number) < 16) {
    return { type, hook: hook as number };
  }
  if (type === 'untie' && typeof knot === 'string' && knot.length <= 40) return { type, knot };
  return undefined;
}

/** `held`: the root has not let go yet. `free`: they have it already. `lit`: a lamp burns there. */
export type CaveProblem = 'away' | 'busy' | 'trading' | 'held' | 'free' | 'lit';

/** From the room, to one player. */
export type CaveMessage =
  /** All they have done, on joining and after every change. */
  | ({ type: 'deeds' } & CaveDeeds)
  /** A door has seen a rod of theirs for the first time, by the rod's id. */
  | { type: 'shown'; door: string; rod: string }
  /** The colour their bobber has now and for how many seconds, or none any more. */
  | { type: 'lent'; colour?: LentColour; seconds: number }
  | { type: 'freed'; piece: string; coins: number; xp: number }
  | { type: 'refused'; problem: CaveProblem };
