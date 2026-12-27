import type { AreaId, BrushRules } from '@fishly/content';

/**
 * The bones of Brushwork Cove: which are found, how they lie on the table, and what they come
 * to at night. All of it is the room's, and the same for everybody in it.
 */
type Spot = { x: number; z: number };

export interface BrushState {
  /** For each slot of the table: whether the bone of each animal has been found. */
  found: boolean[][];
  /** For each slot: whose bone lies there. */
  laid: number[];
  /** For each square: strokes so far, and until when it is empty. */
  squares: { strokes: number; until: number }[];
}

/** As a day begins: only the scholar's own bones, laid as he has them. */
export function brushAtRest({ first, kinds, squares }: BrushRules): BrushState {
  return {
    found: first.map((kind) => Array.from({ length: kinds }, (_, i) => i === kind)),
    laid: [...first],
    squares: squares.map(() => ({ strokes: 0, until: 0 })),
  };
}

const nearest = (all: readonly Spot[], spot: Spot, reach: number): number | undefined => {
  let best: number | undefined;
  let least = reach;
  all.forEach(({ x, z }, i) => {
    const away = Math.hypot(x - spot.x, z - spot.z);
    if (away > least) return;
    best = i;
    least = away;
  });
  return best;
};

export const squareAt = ({ squares, reach }: BrushRules, spot: Spot, slack = 0) =>
  nearest(squares, spot, reach + slack);
export const slotAt = ({ slots, at }: BrushRules, spot: Spot, slack = 0) =>
  nearest(slots, spot, at + slack);

/** Whether what lies there swims, from dusk to dawn. */
export function beastSwims({ swims }: BrushRules, hour: number): boolean {
  const now = ((hour % 24) + 24) % 24;
  return (now >= swims.from && now < swims.to) || now + 24 < swims.to;
}

export type Stroke = { isFree: false } | { isFree: true; bone?: { slot: number; kind: number } };

/** One stroke in a square, or nothing while it is empty. `roll`, from 0 up to 1, picks the bone. The state is changed. */
export function stroke(
  rules: BrushRules,
  state: BrushState,
  square: number,
  now: number,
  roll: number,
): Stroke | undefined {
  const one = state.squares[square];
  if (!one || now < one.until) return undefined;
  one.strokes += 1;
  if (one.strokes < rules.strokes) return { isFree: false };
  one.strokes = 0;
  one.until = now + rules.rests;
  const left = state.found.flatMap((kinds, slot) =>
    kinds.flatMap((isFound, kind) => (isFound ? [] : [{ slot, kind }])),
  );
  const bone = left[Math.floor(roll * left.length)];
  if (!bone) return { isFree: true };
  const kinds = state.found[bone.slot];
  if (kinds) kinds[bone.kind] = true;
  return { isFree: true, bone };
}

/** Puts the next bone that is found in a slot. False if there is no other. The state is changed. */
export function layNext({ kinds }: BrushRules, state: BrushState, slot: number): boolean {
  const found = state.found[slot];
  const lies = state.laid[slot];
  if (!found || lies === undefined) return false;
  for (let i = 1; i < kinds; i++) {
    const kind = (lies + i) % kinds;
    if (!found[kind]) continue;
    state.laid[slot] = kind;
    return true;
  }
  return false;
}

/** Whether every bone is of the same animal. */
export const isRight = (laid: readonly number[]): boolean => laid.every((kind) => kind === laid[0]);

export function beastName({ names }: BrushRules, laid: readonly number[]): string {
  const [head = 0, body = 0, legs = 0] = laid;
  return `the ${names.legs[legs]} ${names.heads[head]}${names.bodies[body]}`;
}

/** The water of the cove while an animal swims in it, or none. */
export function brushWater<W extends { area: AreaId; habitat: string }>(
  rules: BrushRules,
  water: W,
  beast: readonly number[] | undefined,
): W {
  if (!beast || water.area !== rules.area || water.habitat !== rules.quiet) return water;
  return { ...water, habitat: isRight(beast) ? rules.right : rules.wrong };
}

/** Where the animal is on its round, and which way it looks. */
export function beastAt({ way }: BrushRules, now: number): Spot & { turn: number } {
  const share = (now / way.seconds) * Math.PI * 2;
  return {
    x: way.x + way.wide * Math.sin(share),
    z: way.z + way.long * Math.cos(share),
    turn: Math.atan2(way.wide * Math.cos(share), -way.long * Math.sin(share)),
  };
}
