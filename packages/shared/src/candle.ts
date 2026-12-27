import type { AreaId, BoatGate, CandleLampId, CandleRules, GateSide } from '@fishly/content';
import { type Pose, toSea } from './sail.ts';

/**
 * Candlemouth (`packages/content/src/candlemouth.ts`): boats that go from hall to hall, and
 * the lamps on them that call one fish or another. The page asks; the room decides which
 * boat goes through, which lamp burns and which of the stubs are lit.
 */

/** Seconds of dark while a boat goes through from one hall to the next. */
export const THROUGH_SECONDS = 0.8;
/** A bow that points this much of the way through a gate goes through it. */
const HEADS = 0.35;

export type CandleRequest =
  | { type: 'hang'; lamp: CandleLampId }
  | { type: 'buy'; lamp: CandleLampId }
  /** Holds a light to the nearest stub. */
  | { type: 'light' }
  /** Presses their seal into the wall. */
  | { type: 'seal' };

export type CandleProblem = 'away' | 'trading' | 'coins' | 'owned' | 'none' | 'fishing' | 'lit';

export type CandleMessage =
  /** The lamps a player has, and the one that hangs from their boat. */
  | { type: 'lamps'; owned: CandleLampId[]; hung: CandleLampId }
  /** Which stubs burn; and, with all of them lit, for how many seconds more. */
  | { type: 'wicks'; lit: boolean[]; all?: number }
  | { type: 'dimmed' }
  /** The names in the wall, the newest first. */
  | { type: 'seals'; names: string[]; mine?: true }
  /** The boat they are aboard has gone through, one way or the other. */
  | { type: 'through'; gate: string }
  | { type: 'stopped'; why: 'long' | 'broad' | 'shut'; gate: string }
  | { type: 'bought'; lamp: CandleLampId }
  | { type: 'refused'; problem: CandleProblem };

const isLamp = ({ lamps }: Pick<CandleRules, 'lamps'>, id: unknown): id is CandleLampId =>
  lamps.some((lamp) => lamp.id === id);

/** A request from a browser, or nothing if it is not one. */
export function readCandleRequest(
  rules: Pick<CandleRules, 'lamps'>,
  value: unknown,
): CandleRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, lamp } = value as Record<string, unknown>;
  if (type === 'light' || type === 'seal') return { type };
  if ((type === 'hang' || type === 'buy') && isLamp(rules, lamp)) return { type, lamp };
  return undefined;
}

// ------------------------------------------------------------------ gates

interface Hull {
  length: number;
  beam: number;
}

/** What keeps a boat out, if anything does. */
export function tooLarge(
  { fits }: Pick<CandleRules, 'fits'>,
  { length, beam }: Hull,
): 'long' | 'broad' | undefined {
  if (length > fits.length) return 'long';
  return beam > fits.beam ? 'broad' : undefined;
}

const headingOf = ({ way }: GateSide) => {
  const turn = (way / 180) * Math.PI;
  return { x: Math.sin(turn), z: Math.cos(turn) };
};

/** A gate that a boat is at, and which end of it. */
export interface AtGate {
  gate: BoatGate;
  from: 'a' | 'b';
}

/** The gate that a boat has put its bow into, if it has. */
export function boatGateAt(
  { gates, gate: { reach } }: Pick<CandleRules, 'gates' | 'gate'>,
  { length }: Pick<Hull, 'length'>,
  at: Pose,
): AtGate | undefined {
  const bow = toSea(at, 0, length / 2);
  for (const gate of gates) {
    for (const from of ['a', 'b'] as const) {
      const side = gate[from];
      if (Math.hypot(bow.x - side.x, bow.z - side.z) > reach) continue;
      const heads = headingOf(side);
      if (Math.sin(at.facing) * heads.x + Math.cos(at.facing) * heads.z > HEADS) {
        return { gate, from };
      }
    }
  }
  return undefined;
}

/** Where a boat lies that has just come out of one end of a gate: whole, with its bow into the hall. */
export function comesOut(
  { gate: { clear } }: Pick<CandleRules, 'gate'>,
  { length }: Pick<Hull, 'length'>,
  side: GateSide,
): Pose {
  const heads = headingOf(side);
  const back = length / 2 + clear;
  return {
    x: side.x - heads.x * back,
    z: side.z - heads.z * back,
    facing: Math.atan2(-heads.x, -heads.z),
  };
}

// ------------------------------------------------------------------ lamps

/** What a player has of the lamps, kept as a quest without an end. */
export const CANDLE_LAMPS_RECORD = 'candle-lamps';

export interface OwnLamps {
  /** Goes up with every change, so that an old one is never written over a new one. */
  count: number;
  hung: CandleLampId;
  /** Those that they bought. */
  owned: readonly CandleLampId[];
}

export function readLamps(
  rules: Pick<CandleRules, 'lamps'>,
  count: number,
  [hung, ...found]: readonly string[],
): OwnLamps {
  const owned = found.filter((id) => isLamp(rules, id)) as CandleLampId[];
  const first = rules.lamps[0]?.id ?? 'tallow';
  return { count, hung: owned.find((id) => id === hung) ?? first, owned };
}
export const lampsFound = ({ hung, owned }: OwnLamps): string[] => [hung, ...owned];

/** Whether a lamp is theirs to hang: the one that costs nothing is everybody's. */
export const hasLamp = (
  { lamps }: Pick<CandleRules, 'lamps'>,
  { owned }: Pick<OwnLamps, 'owned'>,
  id: CandleLampId,
): boolean => owned.includes(id) || lamps.find((lamp) => lamp.id === id)?.price === 0;

/** What a hall's water is by a lamp. The first lamp leaves it as it is, and so does any other water. */
export function lampWater<W extends { area: AreaId; habitat: string }>(
  { area, halls, lamps }: Pick<CandleRules, 'area' | 'halls' | 'lamps'>,
  water: W,
  lamp: CandleLampId,
): W {
  if (water.area !== area || lamp === lamps[0]?.id) return water;
  if (!halls.some(({ habitat }) => habitat === water.habitat)) return water;
  return { ...water, habitat: `${water.habitat}-${lamp}` };
}

// ------------------------------------------------------------------ stubs and cells

/** The nearest of some spots within reach, by its place among them. */
export function nearestOf(
  spots: readonly { x: number; z: number }[],
  reach: number,
  x: number,
  z: number,
  but: (i: number) => boolean = () => false,
): number | undefined {
  const [nearest] = spots
    .map((spot, i) => ({ i, away: Math.hypot(spot.x - x, spot.z - z) }))
    .filter(({ i, away }) => away <= reach && !but(i))
    .sort((a, b) => a.away - b.away);
  return nearest?.i;
}

/**
 * The stubs of the second hall. Each burns out by itself after a while; once the last of
 * them is lit they all burn on together, and then all go out.
 */
export class Wicks {
  /** Until when each burns, in seconds. */
  private until: number[];
  private allUntil = Number.NEGATIVE_INFINITY;
  private readonly rules: Pick<CandleRules['wicks'], 'burns' | 'lasts'>;

  constructor(rules: Pick<CandleRules['wicks'], 'burns' | 'lasts' | 'spots'>) {
    this.rules = rules;
    this.until = rules.spots.map(() => Number.NEGATIVE_INFINITY);
  }

  lit(now: number): boolean[] {
    return this.until.map((until) => until > now);
  }

  /** Seconds that all of them go on burning, or 0. */
  allFor(now: number): number {
    return Math.max(0, this.allUntil - now);
  }

  /** Lights one. Says whether that was the last of them, or nothing if it burns already. */
  light(which: number, now: number): 'one' | 'last' | undefined {
    const until = this.until[which];
    if (until === undefined || until > now) return undefined;
    this.until[which] = now + this.rules.burns;
    if (!this.lit(now).every(Boolean)) return 'one';
    this.allUntil = now + this.rules.lasts;
    this.until = this.until.map(() => this.allUntil);
    return 'last';
  }
}

/** Which of the cells of the Comb is warm at an hour of the day. They take turns, and not in a row. */
export function warmCell(
  { spots, hours }: Pick<CandleRules['cells'], 'spots' | 'hours'>,
  hour: number,
): number {
  const turn = Math.floor((((hour % 24) + 24) % 24) / hours);
  // By twos, and one more after every third: 0 2 4, 1 3 5.
  return (turn * 2 + Math.floor(turn / 3)) % spots.length;
}
