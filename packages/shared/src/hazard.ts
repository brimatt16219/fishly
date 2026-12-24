import {
  HAZARD_KINDS,
  type HazardKind,
  type HazardRules,
  type HazardZone,
  type PickedGear,
  type SafeGear,
} from '@fishly/content';
import { Outlines } from './walk.ts';

/**
 * Cold, storm, depth and the Huff, all by one rule: with gear of a zone's grade the
 * zone is not there, and without it a player holds out for so many seconds
 * and is then knocked out. The room decides it. The page asks the same
 * questions only to know what to say of a zone.
 */

/** The zones of the sea, by where they lie, so that asking costs nothing anywhere else. */
export class HazardMap {
  private readonly zones: Outlines<HazardZone>;

  constructor(zones: readonly HazardZone[]) {
    this.zones = new Outlines(zones);
  }

  /** The zone at a spot. The deck of a boat is shelter from most. */
  at(x: number, z: number, afloat = false): HazardZone | undefined {
    const zone = this.zones.at(x, z);
    return zone && (!afloat || zone.afloat) ? zone : undefined;
  }
}

/** The best gear a player has against something. */
export function bestGear(
  { gear }: Pick<HazardRules, 'gear'>,
  owns: (id: string) => boolean,
  kind: HazardKind,
): SafeGear | undefined {
  return gear
    .filter(({ id, against }) => against === kind && owns(id))
    .sort((a, b) => b.grade - a.grade)[0];
}

/** Whether a zone is one to a player, by what they own. */
export function asksMore(
  rules: Pick<HazardRules, 'gear'>,
  owns: (id: string) => boolean,
  { kind, grade }: Pick<HazardZone, 'kind' | 'grade'>,
): boolean {
  return (bestGear(rules, owns, kind)?.grade ?? 0) < grade;
}

/** The cheapest gear that would do in a zone. */
export function gearFor(
  { gear }: Pick<HazardRules, 'gear'>,
  { kind, grade }: Pick<HazardZone, 'kind' | 'grade'>,
): SafeGear | undefined {
  return gear
    .filter((one) => one.against === kind && one.grade >= grade)
    .sort((a, b) => a.grade - b.grade)[0];
}

/** Whether something that is picked can be picked at an hour. Outside those hours it wilts, wherever it is. */
export function inBloom({ from, to }: Pick<PickedGear, 'from' | 'to'>, hour: number): boolean {
  return from <= to ? hour >= from && hour < to : hour >= from || hour < to;
}

/** The picked gear within reach of a spot. */
export function pickedAt(
  { gear }: Pick<HazardRules, 'gear'>,
  x: number,
  z: number,
  slack = 0,
): SafeGear | undefined {
  return gear.find(({ picked }) =>
    picked?.spots.some((spot) => Math.hypot(spot.x - x, spot.z - z) <= picked.reach + slack),
  );
}

/** How long a player has been out in something without the gear, in seconds, after some more of it or some shelter. */
export function endured(
  { holdsOut, passes }: Pick<HazardRules, 'holdsOut' | 'passes'>,
  before: number,
  seconds: number,
  isOut: boolean,
): number {
  if (isOut) return Math.min(holdsOut, before + seconds);
  return Math.max(0, before - (seconds * holdsOut) / passes);
}

/** How plainly it shows, from 1 at the line up to `steps`, or 0 once it has passed. */
export function ailStep(
  { holdsOut, steps }: Pick<HazardRules, 'holdsOut' | 'steps'>,
  seconds: number,
  isOut: boolean,
): number {
  if (!isOut && seconds <= 0) return 0;
  return Math.min(steps, 1 + Math.floor((seconds / holdsOut) * steps));
}

/** What everybody sees of it, as one small number (`PlayerState.ails`): nothing is 0. */
const APART = 8;
export const ailing = (kind: HazardKind, step: number): number =>
  step === 0 ? 0 : HAZARD_KINDS.indexOf(kind) * APART + step;
export function readAiling(value: number): { kind: HazardKind; step: number } | undefined {
  const kind = HAZARD_KINDS[Math.floor(value / APART)];
  return value % APART === 0 || !kind ? undefined : { kind, step: value % APART };
}

// ---------------------------------------------------------------- what is said

/** From the browser. */
export type HazardRequest =
  | { type: 'buy'; gear: string }
  /** Has gear worn everywhere, or with null only where it is needed. Kept for the visit: the page remembers it. */
  | { type: 'wear'; gear: string | null }
  /** Picks what grows where they stand. */
  | { type: 'pick'; gear: string };

/** `shut`: it is not to be picked at this hour. */
export type HazardProblem = 'away' | 'coins' | 'owned' | 'unknown' | 'trading' | 'shut';

/** From the room. */
export type HazardMessage =
  /** A player without the gear has come into a zone. */
  | { type: 'line'; kind: HazardKind; grade: number }
  /** They are knocked out, and wake at the nearest shrine. */
  | { type: 'out'; kind: HazardKind }
  | { type: 'bought'; gear: string }
  /** They have it until it wilts, and then it has. */
  | { type: 'picked'; gear: string }
  | { type: 'wilted'; gear: string }
  | { type: 'refused'; problem: HazardProblem };

const ID = /^[a-z0-9-]{1,40}$/;

export function readHazardRequest(value: unknown): HazardRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, gear } = value as Record<string, unknown>;
  const isId = typeof gear === 'string' && ID.test(gear);
  if ((type === 'buy' || type === 'pick') && isId) return { type, gear };
  if (type === 'wear' && (isId || gear === null)) return { type, gear: isId ? gear : null };
  return undefined;
}

/** What a player is told at the line: what it is, what they need, and where that is to be had. */
export function lineWords(
  rules: Pick<HazardRules, 'gear' | 'kinds' | 'shops'>,
  zone: Pick<HazardZone, 'kind' | 'grade'>,
  placeName: (id: string) => string | undefined,
): string {
  const gear = gearFor(rules, zone);
  const { line } = rules.kinds[zone.kind];
  if (!gear) return line;
  if (gear.picked)
    return `${line} You need ${gear.name.toLowerCase()} behind your ear: it grows ${gear.picked.where}.`;
  const shop = rules.shops.find(({ sells }) => sells.includes(gear.id));
  const where = shop && placeName(shop.place)?.replace(/^The /, 'the ');
  const price = `${gear.price.toLocaleString('en-GB')} coins`;
  const sold = where ? `, sold on ${where} for ${price}` : '';
  return `${line} You need the ${gear.name}${sold}.`;
}
