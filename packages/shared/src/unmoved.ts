import type { AreaId, Corner, GardenHedge, GardenPlan, UnmovedRules } from '@fishly/content';
import { inside } from './walk.ts';

/**
 * The garden of the Unmoved: twelve statues that walk at night while nobody looks at them.
 * The room steps this and says how it stands; each page steps it too in between, with the
 * same players, so that a statue stands still on the page the moment somebody turns round.
 */

/** Somebody in the garden, and which way they face, in radians from +z towards +x. */
export interface Looker {
  x: number;
  z: number;
  facing: number;
}

export interface GardenState {
  /** Which of the plans it is, for the night that it is or the last that it was. */
  plan: number;
  isNight: boolean;
  /** How far along her way the one with the lantern has come, in metres, and he with the snuffer. */
  lantern: number;
  snuffer: number;
  /** How far she never goes back behind again. */
  rest: number;
  /** Seconds that it is dark yet: her light is out, and they go back. */
  dark: number;
  /** She has come to the court, and it is open until morning. */
  isOpen: boolean;
  /** How far each of the ten has come on the way to where they stand tonight. */
  others: number[];
}

/** What came of a step, for whoever has to be told. */
export type GardenEvent = 'night' | 'dawn' | 'walks' | 'dark' | 'rest' | 'opens';

export const isGardenNight = ({ from, until }: UnmovedRules, hour: number): boolean =>
  hour >= from || hour < until;

/** How long a way is, in metres. */
export function wayLength(way: readonly Corner[]): number {
  let sum = 0;
  for (let i = 1; i < way.length; i++) sum += Math.hypot(...apart(way[i - 1], way[i]));
  return sum;
}
const apart = (a: Corner = [0, 0], b: Corner = [0, 0]): [number, number] => [
  b[0] - a[0],
  b[1] - a[1],
];

/** Where one is after so many metres of a way, and which way they walk there. */
export function alongWay(way: readonly Corner[], metres: number): Looker {
  let left = Math.max(0, metres);
  let facing = 0;
  for (let i = 1; i < way.length; i++) {
    const [dx, dz] = apart(way[i - 1], way[i]);
    const long = Math.hypot(dx, dz);
    if (long === 0) continue;
    facing = Math.atan2(dx, dz);
    const [x, z] = way[i - 1] ?? [0, 0];
    if (left <= long) return { x: x + (dx * left) / long, z: z + (dz * left) / long, facing };
    left -= long;
  }
  const [x, z] = way.at(-1) ?? [0, 0];
  return { x, z, facing };
}

const planOf = (rules: UnmovedRules, plan: number): GardenPlan | undefined => rules.plans[plan];
/** From where she sets out: beside her own plinth, one corner into the way that starts at his. */
const startOf = (route: readonly Corner[]): number => wayLength(route.slice(0, 2));

/** The garden by day, before any night. */
export function newGarden(rules: UnmovedRules, plan = 0): GardenState {
  const from = startOf(planOf(rules, plan)?.route ?? []);
  return {
    plan,
    isNight: false,
    lantern: from,
    snuffer: 0,
    rest: from,
    dark: 0,
    isOpen: false,
    others: rules.plinths.slice(2).map(() => 0),
  };
}

/** The hedges that stand open, by the ids of their ways. */
export function gardenWays(rules: UnmovedRules, state: GardenState): string[] {
  const plan = planOf(rules, state.plan);
  const open = state.isNight && plan ? plan.gates : rules.day;
  const court = state.isNight && state.isOpen && plan ? [plan.court] : [];
  return [...open, ...court].flatMap((i) => rules.gates[i]?.id ?? []);
}

const LONG = 2.5;
const THICK = 0.42;
/** Whether a look from one spot to another goes through a hedge. */
function hides(
  { x, z, along }: GardenHedge,
  a: { x: number; z: number },
  b: { x: number; z: number },
) {
  const [w, d] = along === 'x' ? [LONG, THICK] : [THICK, LONG];
  // The part of the line that lies within the hedge's two bands, x first.
  let from = 0;
  let to = 1;
  for (const [start, end, low, high] of [
    [a.x, b.x, x - w, x + w],
    [a.z, b.z, z - d, z + d],
  ] as const) {
    const way = end - start;
    if (Math.abs(way) < 1e-9) {
      if (start < low || start > high) return false;
      continue;
    }
    const [s, t] = [(low - start) / way, (high - start) / way];
    from = Math.max(from, Math.min(s, t));
    to = Math.min(to, Math.max(s, t));
  }
  return from <= to;
}

/** Whether somebody sees a spot: near enough, before them, and with no hedge between. */
export function seesSpot(
  rules: UnmovedRules,
  shut: readonly GardenHedge[],
  by: Looker,
  spot: { x: number; z: number },
): boolean {
  const { reach, aside, near } = rules.sees;
  const [dx, dz] = [spot.x - by.x, spot.z - by.z];
  const away = Math.hypot(dx, dz);
  if (away > reach) return false;
  if (away > near) {
    const turn = Math.atan2(dx, dz) - by.facing;
    if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) > aside) return false;
  }
  return !shut.some((hedge) => hides(hedge, by, spot));
}

/** All that stands in the way of a look now. */
export function shutHedges(rules: UnmovedRules, state: GardenState): GardenHedge[] {
  const open = gardenWays(rules, state);
  return [...rules.hedges, ...rules.gates.filter(({ id }) => !open.includes(id))];
}

/** Where all twelve stand: she, he, and the ten. */
export function gardenStands(rules: UnmovedRules, state: GardenState): Looker[] {
  const plan = planOf(rules, state.plan);
  if (!plan) return [];
  return [
    alongWay(plan.route, state.lantern),
    alongWay(plan.route, state.snuffer),
    ...plan.walks.map((way, i) => alongWay(way, state.others[i] ?? 0)),
  ];
}

/** Which of the twelve somebody looks at now. */
export function seenNow(
  rules: UnmovedRules,
  state: GardenState,
  lookers: readonly Looker[],
): boolean[] {
  const shut = shutHedges(rules, state);
  return gardenStands(rules, state).map((spot) =>
    lookers.some((one) => seesSpot(rules, shut, one, spot)),
  );
}

/** One night begins: by this plan, with everybody on their plinths. */
export const nightFalls = (rules: UnmovedRules, plan: number): GardenState => ({
  ...newGarden(rules, plan),
  isNight: true,
});

/**
 * So many seconds of the garden, with these players in it. `lookers` are all that are in
 * it; with none, nothing moves. Changes nothing of what it is given.
 */
export function stepGarden(
  rules: UnmovedRules,
  before: GardenState,
  lookers: readonly Looker[],
  seconds: number,
): { state: GardenState; events: GardenEvent[] } {
  const plan = planOf(rules, before.plan);
  if (!plan || lookers.length === 0) return { state: before, events: [] };
  const events: GardenEvent[] = [];
  const state: GardenState = { ...before, others: [...before.others] };
  const seen = seenNow(rules, before, lookers);
  const { pace } = rules;

  plan.walks.forEach((way, i) => {
    if (seen[i + 2]) return;
    const at = state.others[i] ?? 0;
    const by = pace.others * seconds;
    state.others[i] = state.isNight ? Math.min(wayLength(way), at + by) : Math.max(0, at - by);
  });

  const start = startOf(plan.route);
  if (!state.isNight) {
    // Home again, each when nobody looks.
    if (!seen[0]) state.lantern = Math.max(start, state.lantern - pace.others * seconds);
    if (!seen[1]) state.snuffer = Math.max(0, state.snuffer - pace.others * seconds);
    return { state, events };
  }
  if (state.isOpen) return { state, events };

  if (state.dark > 0) {
    // In the dark nobody sees them, so they go whether one looks or not.
    const back = pace.back * seconds;
    state.lantern = Math.max(state.rest, state.lantern - back);
    const his = Math.max(0, state.rest - rules.behind);
    state.snuffer = Math.max(his, state.snuffer - back);
    const isBack = state.lantern === state.rest && state.snuffer === his;
    state.dark = isBack ? Math.max(0, state.dark - seconds) : Math.max(0.01, state.dark - seconds);
    return { state, events };
  }

  const she = alongWay(plan.route, state.lantern);
  const isAlone = lookers.every(({ x, z }) => Math.hypot(x - she.x, z - she.z) > rules.company);
  if (isAlone) return { state, events };
  const goal = wayLength(plan.route);
  if (!seen[0]) {
    if (state.lantern === start) events.push('walks');
    state.lantern = Math.min(goal, state.lantern + pace.lantern * seconds);
  }
  if (!seen[1]) state.snuffer += pace.snuffer * seconds;
  if (state.lantern >= goal) {
    state.isOpen = true;
    state.snuffer = Math.min(state.snuffer, goal - rules.snuffs);
    events.push('opens');
    return { state, events };
  }
  if (state.snuffer >= state.lantern - rules.snuffs) {
    state.snuffer = state.lantern - rules.snuffs;
    state.dark = rules.dark;
    events.push('dark');
    return { state, events };
  }
  if (state.lantern >= state.rest + rules.rest) {
    state.rest += rules.rest;
    events.push('rest');
  }
  return { state, events };
}

/** The pool in the court, which is there only while the court is open. Any other water stays as it is. */
export function gardenWater<W extends { area: AreaId; habitat: string }>(
  rules: UnmovedRules,
  water: W,
  isOpen: boolean,
): W | undefined {
  const isIts = water.area === rules.area && water.habitat === rules.habitat;
  return isIts && !isOpen ? undefined : water;
}

/**
 * Where somebody is set down whom a hedge has shut in or shut upon: out of the court into
 * the front of the garden, or a step aside, into the middle of the walk they are in.
 */
export function gardenAside(
  rules: UnmovedRules,
  state: GardenState,
  spot: { x: number; z: number },
): { x: number; z: number; from: 'court' | 'hedge' } | undefined {
  const isShut = !(state.isNight && state.isOpen);
  if (isShut && inside(rules.court, spot.x, spot.z)) return { ...rules.out, from: 'court' };
  const open = gardenWays(rules, state);
  for (const { id, x, z, along } of rules.gates) {
    if (open.includes(id)) continue;
    const [dx, dz] = [spot.x - x, spot.z - z];
    const [w, d] = along === 'x' ? [LONG, THICK] : [THICK, LONG];
    // Nobody walks as near to a shut hedge as this.
    if (Math.abs(dx) > w + 0.1 || Math.abs(dz) > d + 0.1) continue;
    return along === 'x'
      ? { x, z: z + (dz < 0 ? -LONG : LONG), from: 'hedge' }
      : { x: x + (dx < 0 ? -LONG : LONG), z, from: 'hedge' };
  }
  return undefined;
}
