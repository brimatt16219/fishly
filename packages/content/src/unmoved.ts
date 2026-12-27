import { LAWN } from './maps/rows.ts';
import { UNMOVED_AT, UNMOVED_COURT, UNMOVED_GATES, UNMOVED_SHAPE } from './places/theUnmoved.ts';
import type { AreaId, Corner } from './types.ts';

/** A hedge between two cells of the garden, in the sea's metres: 5 m long, along x or z. */
export interface GardenHedge {
  x: number;
  z: number;
  along: 'x' | 'z';
}

/** How the garden stands on one kind of night: which hedges are open, and where everybody goes. */
export interface GardenPlan {
  /** Numbers in `gates`. */
  gates: readonly number[];
  /** Which hedge of the court opens once the lantern is before it, as a number in `gates`. */
  court: number;
  /** The way of the lantern, corner by corner, from the plinth of the one with the snuffer to the court. */
  route: readonly Corner[];
  /** The way of each of the other ten, from their plinth to where they stand that night. */
  walks: readonly (readonly Corner[])[];
}

/**
 * The garden of the Unmoved. The room keeps how far each statue has come and says so to
 * whoever is near; how they walk and who sees them is one rule for the room and for every
 * page (`packages/shared/src/unmoved.ts`).
 */
export interface UnmovedRules {
  place: string;
  x: number;
  y: number;
  z: number;
  /** Nothing moves while nobody is within this of its middle. */
  radius: number;
  /** The hours of the night there. */
  from: number;
  until: number;
  area: AreaId;
  habitat: string;
  /** How far a player sees them, how far to either side in radians, and how near one always does. */
  sees: { reach: number; aside: number; near: number };
  /** Metres a second of the one with the lantern, the one with the snuffer and the rest, while unseen. */
  pace: { lantern: number; snuffer: number; others: number; back: number };
  /** She walks only with somebody this near. */
  company: number;
  /** So near him her light goes out; then he stands so far behind her again. */
  snuffs: number;
  behind: number;
  /** Seconds that it stays dark, at the least. */
  dark: number;
  /** Metres of her way between two places that she does not go back behind. */
  rest: number;
  hedges: readonly GardenHedge[];
  gates: readonly (GardenHedge & { id: string })[];
  /** What is open by day, by the numbers in `gates`. */
  day: readonly number[];
  /** Where each of the twelve stands by day: she, he, and the ten. */
  plinths: readonly { x: number; z: number }[];
  plans: readonly GardenPlan[];
  court: readonly Corner[];
  /** Where whoever is still in the court at dawn is set down. */
  out: { x: number; z: number };
  words: {
    night: string;
    walks: string;
    alone: string;
    dark: string;
    rest: string;
    opens: string;
    late: string;
    dawn: string;
    carried: string;
    aside: string;
  };
}

const inSea = ([x = 0, z = 0]: readonly number[]): Corner => [UNMOVED_AT.x + x, UNMOVED_AT.z + z];
const { origin, cell: CELL, columns, rows, day, plans, gates } = UNMOVED_SHAPE;
const [X0 = 0, Z0 = 0] = origin;
const middle = ([c = 0, r = 0]: readonly number[]): Corner => [X0 + c * CELL, Z0 + r * CELL];
const FRONT = rows - 2;

/** Whether one walks from a cell to the one beside it, with so many hedges open. */
function joins(a: readonly number[], b: readonly number[], open: readonly number[]): boolean {
  const [ax, az] = middle(a);
  const [bx, bz] = middle(b);
  const [x, z] = [(ax + bx) / 2, (az + bz) / 2];
  const at = (one: { x: number; z: number }) => one.x === x && one.z === z;
  if (UNMOVED_SHAPE.hedges.some(at)) return false;
  const gate = gates.findIndex(at);
  return gate < 0 || open.includes(gate);
}

/** The cells that nobody walks through: the canal, and the court but for the lantern. */
const isShut = ([c = 0, r = 0]: readonly number[]) => c >= 2 && c <= 4 && (r === 0 || r === FRONT);

/** The shortest way from one cell to another with these hedges open. */
function wayThrough(
  from: readonly number[],
  to: readonly number[],
  open: readonly number[],
): number[][] {
  const key = ([c = 0, r = 0]: readonly number[]) => r * columns + c;
  const before = new Map<number, number[] | undefined>([[key(from), undefined]]);
  const queue: number[][] = [[...from]];
  for (let here = queue.shift(); here; here = queue.shift()) {
    if (key(here) === key(to)) break;
    const [c = 0, r = 0] = here;
    for (const next of [
      [c + 1, r],
      [c - 1, r],
      [c, r + 1],
      [c, r - 1],
    ]) {
      const [nc = 0, nr = 0] = next;
      if (nc < 0 || nr < 0 || nc >= columns || nr >= rows) continue;
      if (isShut(next) || before.has(key(next)) || !joins(here, next, open)) continue;
      before.set(key(next), here);
      queue.push(next);
    }
  }
  const way: number[][] = [];
  for (let at: number[] | undefined = [...to]; at; at = before.get(key(at))) way.unshift(at);
  return way;
}

const cellOf = ([x = 0, z = 0]: readonly number[]): number[] => [
  Math.round((x - X0) / CELL),
  Math.round((z - Z0) / CELL),
];

const PLANS: readonly GardenPlan[] = plans.slice(1).map((plan) => {
  const { route = [], stands = [], aside = [], court = 0 } = plan;
  const last = route.at(-1) ?? [0, 0];
  const [cx = 0] = middle(last);
  return {
    gates: plan.gates,
    court: gates.length + court,
    route: [
      inSea(day[1] ?? []),
      ...route.map((one) => inSea(middle(one))),
      inSea([cx, UNMOVED_SHAPE.court.z[1] ?? 0]),
      inSea([cx, (UNMOVED_SHAPE.court.z[1] ?? 0) - 0.9]),
    ],
    walks: stands.map((stand, i) => {
      const home = day[i + 2] ?? [];
      const [x = 0, z = 0] = middle(stand);
      const [ax = 0, az = 0] = aside[i] ?? [];
      return [
        inSea(home),
        ...wayThrough(cellOf(home), stand, plan.gates).map((one) => inSea(middle(one))),
        inSea([x + ax, z + az]),
      ];
    }),
  };
});

const hedge = (one: { x: number; z: number; along: string }): GardenHedge => ({
  x: UNMOVED_AT.x + one.x,
  z: UNMOVED_AT.z + one.z,
  along: one.along === 'x' ? 'x' : 'z',
});

export const UNMOVED: UnmovedRules = {
  place: 'the-unmoved',
  ...UNMOVED_AT,
  y: LAWN,
  radius: 34,
  from: 21,
  until: 5,
  area: 'far-isles',
  habitat: 'lantern-pool',
  sees: { reach: 10, aside: 1, near: 0.6 },
  pace: { lantern: 1.1, snuffer: 1.5, others: 1.4, back: 5 },
  company: 6,
  snuffs: 0.9,
  behind: 5,
  dark: 3,
  rest: 12,
  hedges: UNMOVED_SHAPE.hedges.map(hedge),
  gates: UNMOVED_GATES.map((one) => ({ ...hedge(one), id: one.id })),
  day: plans[0]?.gates ?? [],
  plinths: day.map(([x = 0, z = 0]) => ({ x: UNMOVED_AT.x + x, z: UNMOVED_AT.z + z })),
  plans: PLANS,
  court: UNMOVED_COURT.map(inSea),
  out: { x: UNMOVED_AT.x, z: UNMOVED_AT.z + 11.4 },
  words: {
    night:
      'The hedges rustle, all of them at once. Behind you, something of stone has shifted its weight.',
    walks:
      'She walks while nobody looks at her. Stay near, and turn your back. He follows with the snuffer: him you should watch.',
    alone: 'The lantern waits. She does not walk alone in the dark, and quite right.',
    dark: 'A small brass click. The snuffer has reached the lantern, and she goes back to where she last rested.',
    rest: 'She has set the lantern down for a moment, and taken it up again. From here on she goes back no farther.',
    opens: 'The hedge draws aside for the lantern. Behind it lies water that was not there today.',
    late: 'It will soon be five. The statues are thinking of their plinths, and the court of its hedge.',
    dawn: 'Morning. Twelve statues on twelve plinths, and not one of them out of breath.',
    carried: 'The hedge shuts, and hands you out through itself, a little ruffled.',
    aside: 'The hedge closes just there. It asks you to step aside, and does it for you.',
  },
};
