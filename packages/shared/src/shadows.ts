import type { ShadowKind, ShadowKindId, ShadowRules } from '@fishly/content';

/**
 * The shadows of Skyglass Flats: fish that are seen before the cast. The room
 * keeps where each is and tells the pages near; what is here is what both have
 * to agree on, which is who a bobber tempts and who it frightens.
 *
 * A shadow is a kind of outline and nothing more. No fish has been chosen for
 * it, so there is none to be told: the room rolls one, by the rod, bait and luck
 * of whoever the shadow has turned to, once their bobber is on the water.
 */

/** Where a shadow is and which way it points: 0 is to +z, and a quarter turn to +x. */
export interface ShadowAt {
  x: number;
  z: number;
  heading: number;
}

/**
 * What a shadow does: swims about, flees, hangs still, or comes to a bobber,
 * which it does for one cast alone.
 */
export const SHADOW_DOES = ['swims', 'flees', 'comes'] as const;
export type ShadowDoes = (typeof SHADOW_DOES)[number];

/**
 * One shadow as a page hears of it: where it is, where it is going, and in how
 * many seconds it is there. All of it is what is drawn.
 */
export interface ShadowMove {
  id: number;
  kind: ShadowKindId;
  does: ShadowDoes;
  x: number;
  z: number;
  toX: number;
  toZ: number;
  takes: number;
}

/** Room to browser, for players at the flats. `all`: forget every other. */
export interface ShadowsMessage {
  type: 'shadows';
  all?: true;
  moves: ShadowMove[];
  /** Taken, or fled over the edge. */
  gone: number[];
}

export type Tempt = 'takes' | 'flees' | 'nothing';

/** What a bobber that lands at a spot does to one shadow. */
export function temptedBy(kind: ShadowKind, at: ShadowAt, x: number, z: number): Tempt {
  const dx = x - at.x;
  const dz = z - at.z;
  const away = Math.hypot(dx, dz);
  if (away <= kind.spooked) return 'flees';
  if (away > kind.sees) return 'nothing';
  const ahead = (dx * Math.sin(at.heading) + dz * Math.cos(at.heading)) / away;
  return ahead >= Math.cos((kind.half * Math.PI) / 180) ? 'takes' : 'nothing';
}

/** The kind of a shadow by its id. */
export function shadowKind(rules: ShadowRules, id: ShadowKindId): ShadowKind {
  const kind = rules.kinds.find((one) => one.id === id);
  if (!kind) throw new Error(`No shadow of the kind ${id}`);
  return kind;
}

/** What a landing bobber does: the shadow that takes it, the nearest if several would, and those it frightens. */
export function castAmong<T extends { kind: ShadowKindId; at: ShadowAt }>(
  rules: ShadowRules,
  shadows: Iterable<T>,
  x: number,
  z: number,
): { takes?: T; flee: T[] } {
  const flee: T[] = [];
  let takes: T | undefined;
  let nearest = Number.POSITIVE_INFINITY;
  for (const shadow of shadows) {
    const does = temptedBy(shadowKind(rules, shadow.kind), shadow.at, x, z);
    if (does === 'flees') flee.push(shadow);
    if (does !== 'takes') continue;
    const away = Math.hypot(x - shadow.at.x, z - shadow.at.z);
    if (away < nearest) {
      nearest = away;
      takes = shadow;
    }
  }
  return { ...(takes && { takes }), flee };
}

/** Where to aim to have a shadow: this far before its nose, in the middle of what it sees. */
export function aheadOf(kind: ShadowKind, at: ShadowAt): { x: number; z: number } {
  const far = (kind.spooked + kind.sees) / 2;
  return { x: at.x + Math.sin(at.heading) * far, z: at.z + Math.cos(at.heading) * far };
}

/** What somebody moving at a speed, this far off, does to a shadow: sends it off, keeps it away, or nothing. */
export function frightens(
  rules: ShadowRules,
  kind: ShadowKind,
  away: number,
  speed: number,
): 'bolts' | 'shies' | undefined {
  if (speed >= rules.running && away <= kind.bolts) return 'bolts';
  if (speed > STILL && away <= kind.wary) return 'shies';
  return undefined;
}

/** Slower than this, in metres a second, somebody stands still. */
const STILL = 0.25;
