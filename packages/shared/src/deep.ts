import type { AreaId, DeepRules, DepthMark, Lip } from '@fishly/content';
import { inside } from './walk.ts';

/**
 * A line that is let down as deep as one likes, over an edge of the Godsdeep
 * (task 5.27). How long the button is held says how many marks it runs past;
 * at the last one that this edge reaches it stays. The page lets the line down
 * by this while the button is held; the room is told the share of the gauge
 * with the cast, in place of how hard it was thrown, and says whose water that
 * is. Which way one faces makes no matter: down is down.
 */

/** An edge that somebody stands at, and where their line goes in. */
export interface AtLip {
  lip: Lip;
  x: number;
  z: number;
}

interface Edge {
  x: number;
  z: number;
  /** Square to that side. */
  nx: number;
  nz: number;
  far: number;
}

/** The nearest spot on a closed outline to a place. */
function nearestOn(outline: Lip['outline'], x: number, z: number): Edge | undefined {
  let best: Edge | undefined;
  for (const [i, [ax, az]] of outline.entries()) {
    const [bx, bz] = outline[(i + 1) % outline.length] ?? [ax, az];
    const [dx, dz] = [bx - ax, bz - az];
    const long = Math.hypot(dx, dz);
    if (long === 0) continue;
    const along = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (long * long)));
    const spot = { x: ax + dx * along, z: az + dz * along };
    const far = Math.hypot(x - spot.x, z - spot.z);
    if (!best || far < best.far) best = { ...spot, nx: -dz / long, nz: dx / long, far };
  }
  return best;
}

/** The edge that somebody stands at who is ashore here, if any. */
export function lipAt({ line }: DeepRules, x: number, z: number): AtLip | undefined {
  for (const lip of line.lips) {
    if (inside(lip.outline, x, z)) continue;
    const edge = nearestOn(lip.outline, x, z);
    if (!edge || edge.far > line.reach) continue;
    // Straight on from where they stand; hard by the edge or a corner, square to the side.
    const ways: (readonly [number, number])[] = [
      [edge.nx, edge.nz],
      [-edge.nx, -edge.nz],
    ];
    if (edge.far > 0.01) ways.unshift([(edge.x - x) / edge.far, (edge.z - z) / edge.far]);
    for (const [ux, uz] of ways) {
      const spot = { x: edge.x + ux * line.over, z: edge.z + uz * line.over };
      if (inside(lip.outline, spot.x, spot.z)) return { lip, ...spot };
    }
  }
  return undefined;
}

/** Whether a line in this spot was let down over an edge. */
export const isUnderLip = ({ line }: DeepRules, x: number, z: number): boolean =>
  line.lips.some(({ outline }) => inside(outline, x, z));

const share = (out: number): number => (Number.isFinite(out) ? Math.min(1, Math.max(0, out)) : 0);

/** The marks that a line reaches from an edge, from the highest down. */
export const marksOf = ({ line }: DeepRules, { first, last }: Lip): readonly DepthMark[] =>
  line.marks.slice(first, last + 1);

/** The share of the gauge that has run down after holding for so long. It stays at the end. */
export const letDown = (rules: DeepRules, lip: Lip, seconds: number): number =>
  share(seconds / (rules.line.runs * marksOf(rules, lip).length));

/** How many marks below the first of its edge a line stops: each has the same share of the gauge. */
export function marksBelow(rules: DeepRules, lip: Lip, out: number): number {
  const many = marksOf(rules, lip).length;
  return Math.min(many - 1, Math.floor(share(out) * many));
}

/** Metres of line that are out, for the gauge alone. */
export function metresOut(rules: DeepRules, lip: Lip, out: number): number {
  const marks = marksOf(rules, lip);
  const into = share(out) * marks.length;
  const index = Math.min(marks.length - 1, Math.floor(into));
  const to = marks[index]?.metres ?? 0;
  const from = rules.line.marks[lip.first + index - 1]?.metres ?? 0;
  return Math.round(from + (to - from) * (into - index));
}

/** What depth costs a line: times the wait, and what is taken from the start of the catch. */
export interface Deepness {
  wait: number;
  longer: number;
}

export const depthCosts = ({ line }: DeepRules, below: number): Deepness => ({
  wait: 1 + line.slower * below,
  longer: line.longer * below,
});

/** The same with gear that leaves only a share of it. */
export const eased = ({ wait, longer }: Deepness, plumb: number): Deepness => ({
  wait: 1 + (wait - 1) * plumb,
  longer: longer * plumb,
});

/** The water that a line let down so far hangs in. Any other water stays what it is. */
export function deepWater<W extends { area: AreaId; habitat: string }>(
  rules: DeepRules,
  water: W,
  lip: Lip,
  out: number,
): W {
  const mark = marksOf(rules, lip)[marksBelow(rules, lip, out)];
  return mark && water.area === rules.area ? { ...water, habitat: mark.habitat } : water;
}

/** Where the light in the Ink is at an hour of the game: it goes round its spots by the world's clock. */
export function answerAt({ answer }: DeepRules, hour: number): { x: number; z: number } {
  const turn = Math.floor((((hour % 24) + 24) % 24) / answer.stays) % answer.spots.length;
  return answer.spots[turn] ?? { x: 0, z: 0 };
}

/** Whether a line that comes down here lies beside it. */
export function isAnswered(rules: DeepRules, x: number, z: number, hour: number): boolean {
  const light = answerAt(rules, hour);
  return Math.hypot(light.x - x, light.z - z) <= rules.answer.within;
}
