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
}

export const NO_DEEDS: CaveDeeds = { freed: [], opened: [], tugs: 0, hues: [] };

const OPENED = 'opened:';
const TUGS = 'tugs:';
const HUE = 'hue:';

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
  };
}

export const writeCaveDeeds = ({ freed, opened, tugs, hues }: CaveDeeds): string[] => [
  ...freed,
  ...opened.map((door) => `${OPENED}${door}`),
  `${TUGS}${tugs}`,
  ...hues.map((hue) => `${HUE}${hue}`),
];

export const pieceOf = ({ pieces }: CaveRules, id: string): BoatPiece | undefined =>
  pieces.find((piece) => piece.id === id);

/** How much is still to be done before the root lets go of a piece. At nothing it may be taken. */
export function heldBy(rules: CaveRules, piece: string, deeds: CaveDeeds): number {
  if (piece === rules.first.piece) return rules.first.tugs - deeds.tugs;
  if (piece === rules.lent.piece) return rules.lent.corals.length - deeds.hues.length;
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

/** From the browser: pull at a piece of the boat, or touch a coral that lends its light. */
export type CaveRequest = { type: 'pull'; piece: string } | { type: 'touch'; coral: LentColour };

export function readCaveRequest(value: unknown): CaveRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, piece, coral } = value as Record<string, unknown>;
  if (type === 'pull' && typeof piece === 'string' && piece.length <= 40) return { type, piece };
  const lent = LENT_COLOURS.find((one) => one === coral);
  if (type === 'touch' && lent) return { type, coral: lent };
  return undefined;
}

/** `held`: the root has not let go yet. `free`: they have it already. */
export type CaveProblem = 'away' | 'busy' | 'trading' | 'held' | 'free';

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
