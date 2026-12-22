import * as THREE from 'three/webgpu';
import type { Making } from './build';
import { bodySection, FIN_INSET, type Point, skinAt } from './shape';
import { between } from './surface';
import type { Dressed } from './variant';

/**
 * The parts of a fish that stick out to its sides, and those only a few have:
 * fans, spines and lobes in place of plain fins, a ray's wings, an octopus's
 * arms, a horn, and spines all over.
 */

const FAN_PIECES = 6;
const SIDE_RAYS = 7;
/** The share of a side fin its edge's own colour takes. */
const EDGE = 0.24;
/** A place on the body where fins grow: how far along it, and how far down its side, 0 the middle and 1 the bottom. */
const PECTORAL = { along: 0.29, down: 0.15 };
const PELVIC = { along: 0.42, down: 0.85 };

/** Points along a circle's edge, for a fin that opens like a fan. `turn` 0 is straight back and 90 straight down. */
function spoke(root: Point, size: number, turn: number, out: number): Point {
  const angle = (turn * Math.PI) / 180;
  return [root[0] + out * size, root[1] - Math.sin(angle) * size, root[2] - Math.cos(angle) * size];
}

export function addSideFins(making: Making): void {
  const { design, surface, zAt, colors, paint } = making;
  const { length } = design;
  const { fin, side: skin } = colors;
  const style = design.sideFins?.shape ?? 'blade';
  const edge = design.sideFins?.edge === undefined ? fin : paint(design.sideFins.edge);

  if (style === 'blade') {
    if (design.pelvic > 0) {
      const size = design.pelvic * length;
      const front = bodySection(design, 0.4).bottom;
      const rear = bodySection(design, 0.5).bottom;
      surface.fan(
        [
          [0, -front * (1 - FIN_INSET), zAt(0.4)],
          [0, -front - size * 0.7, zAt(0.4) - size * 0.9],
          [0, -rear * (1 - FIN_INSET), zAt(0.5)],
        ],
        fin,
      );
    }
    if (design.pectoral > 0) {
      const size = design.pectoral * length;
      const section = bodySection(design, 0.3);
      const y = -section.bottom * 0.15;
      // They lie almost flat against the side, so they show from the side.
      for (const sign of [1, -1]) {
        const x = sign * section.halfWidth * 1.03;
        surface.fan(
          [
            [x, y, zAt(0.27)],
            [x + sign * size * 0.3, y - size * 0.45, zAt(0.3) - size],
            [x, y - size * 0.4, zAt(0.31)],
          ],
          fin,
        );
      }
    }
    return;
  }

  for (const [size, { along, down }, from, to] of [
    [design.pectoral * length, PECTORAL, -50, 60],
    [design.pelvic * length, PELVIC, 15, 100],
  ] as const) {
    if (size <= 0) continue;
    const section = bodySection(design, along);
    const y = -section.bottom * down;
    const wide = section.halfWidth * Math.sqrt(Math.max(0.1, 1 - down * down));
    for (const sign of [1, -1]) {
      const root: Point = [sign * wide * 0.96, y, zAt(along)];
      if (style === 'rays') {
        // A burst of separate spines, joined by skin only near the body.
        let last: Point | undefined;
        for (let k = 0; k < SIDE_RAYS; k++) {
          const turn = from + ((to - from) * k) / (SIDE_RAYS - 1);
          const tip = spoke(root, size, turn, sign * 0.42);
          const neck = between(root, tip, 1 - EDGE);
          const across = (at: Point, half: number): [Point, Point] => {
            const angle = (turn * Math.PI) / 180;
            const [dy, dz] = [Math.cos(angle) * half, -Math.sin(angle) * half];
            return [
              [at[0], at[1] + dy, at[2] + dz],
              [at[0], at[1] - dy, at[2] - dz],
            ];
          };
          const [rootA, rootB] = across(root, length * 0.018);
          const [neckA, neckB] = across(neck, length * 0.013);
          surface.quad(rootA, neckA, neckB, rootB, k % 2 === 0 ? fin : skin);
          surface.triangle(neckA, tip, neckB, edge);
          const web = between(root, tip, 0.42);
          if (last) surface.triangle(root, last, web, skin);
          last = web;
        }
        continue;
      }
      // A round fan; a lobed fin is one on a fleshy stalk.
      const stalked = style === 'lobed';
      const middle = (from + to) / 2 + (stalked ? 12 : 0);
      const start = stalked ? spoke(root, size * 0.5, middle, sign * 0.3) : root;
      if (stalked) {
        const half = size * 0.13;
        const top: Point = [root[0], root[1] + half, root[2]];
        const bottom: Point = [root[0], root[1] - half, root[2]];
        surface.quad(
          top,
          [start[0], start[1] + half * 0.9, start[2]],
          [start[0], start[1] - half * 0.9, start[2]],
          bottom,
          skin,
        );
      }
      const radius = stalked ? size * 0.55 : size;
      const [open, shut] = stalked ? [middle - 75, middle + 75] : [from, to];
      const out = sign * (stalked ? 0.3 : 0.38);
      let last: [Point, Point] | undefined;
      for (let k = 0; k <= FAN_PIECES; k++) {
        const turn = open + ((shut - open) * k) / FAN_PIECES;
        // Longest in the middle, so that the fan is round and not a slice.
        const long = radius * (0.82 + 0.18 * Math.sin((Math.PI * k) / FAN_PIECES));
        const tip = spoke(start, long, turn, out);
        const neck = between(start, tip, 1 - EDGE);
        if (last) {
          surface.triangle(start, last[0], neck, k % 2 === 0 ? fin : skin.clone().lerp(fin, 0.75));
          surface.quad(last[0], last[1], tip, neck, edge);
        }
        last = [neck, tip];
      }
    }
  }
}

const WING_LONG = 14;
const WING_OUT = 14;
/** Where each wing joins the body, along it, and where its tip lies. */
const WING = { from: 0.12, to: 0.86, tip: 0.66 };
/** The dots on each wing: how far out and along each lies, and how big it is, in shares of the wing. */
const WING_DOTS = [
  [0.2, 0.42, 0.1],
  [0.4, 0.66, 0.085],
  [0.52, 0.36, 0.06],
  [0.68, 0.64, 0.05],
] as const;
/** Sides of a dot, and how large the middle of a ringed one is. */
const DOT_SIDES = 8;
const INSIDE_RING = 0.56;

/** A ray's wings: broad, pointed and thin, painted above and pale below. */
export function addWings({ design, surface, zAt, colors, paint }: Making, dressed: Dressed): void {
  const span = design.pectoral * design.length;
  /** A place on a wing, `u` from the body to the tip and `v` from its front to its back. */
  const at = (sign: number, face: number, u: number, v: number): Point => {
    // Swept back: the front edge bows forward and the back edge cuts in.
    const front = WING.from + (WING.tip - WING.from) * u ** 1.45;
    const back = WING.to - (WING.to - WING.tip) * u ** 0.62;
    const along = front + (back - front) * v;
    const { halfWidth, top } = bodySection(design, Math.min(0.9, Math.max(0.1, along)));
    const thick = top * 0.55 * (1 - u) * Math.sin(Math.PI * Math.min(0.96, Math.max(0.04, v)));
    // The wings rise a little towards their tips.
    return [
      sign * (halfWidth * 0.5 + (span - halfWidth * 0.5) * u),
      face * thick + span * 0.1 * u * u,
      zAt(along),
    ];
  };
  for (const sign of [1, -1]) {
    for (let i = 0; i < WING_OUT; i++) {
      for (let j = 0; j < WING_LONG; j++) {
        const [u0, u1] = [i / WING_OUT, (i + 1) / WING_OUT];
        const [v0, v1] = [j / WING_LONG, (j + 1) / WING_LONG];
        for (const face of [1, -1]) {
          // Pale along the front edge.
          const color = face < 0 ? colors.belly : j === 0 ? colors.side : colors.back;
          surface.quad(
            at(sign, face, u0, v0),
            at(sign, face, u1, v0),
            at(sign, face, u1, v1),
            at(sign, face, u0, v1),
            color,
            [0, face, 0],
          );
        }
      }
    }
    if (design.pattern.kind !== 'dots') continue;
    const middle = new THREE.Color(dressed.mark);
    const ring = design.pattern.ring === undefined ? undefined : paint(design.pattern.ring);
    for (const [out, along, size] of WING_DOTS) {
      const [x, y, z] = at(sign, 1, out, along);
      const lift = design.length * 0.012;
      const dot = (share: number, over: number, color: THREE.Color): void => {
        const corners = Array.from({ length: DOT_SIDES }, (_, i): Point => {
          const angle = (i / DOT_SIDES) * Math.PI * 2;
          const far = size * share * design.length;
          return [x + Math.cos(angle) * far, y + over, z + Math.sin(angle) * far];
        });
        surface.fan(corners, color);
      };
      if (ring) dot(1, lift, ring);
      dot(ring ? INSIDE_RING : 1, lift * 1.6, middle);
    }
  }
}

/** How big a dot is and how far apart they are along the body, as shares of its length. */
const DOT = { size: 0.027, every: 0.095, from: 0.27, to: 0.88 };
/** Where dots lie round the body, in degrees from the top, and the row of skin each is on. */
const DOT_RINGS = [
  { row: 0, degrees: 24 },
  { row: 1, degrees: 58 },
  { row: 3, degrees: 100 },
  { row: 3, degrees: 126 },
  { row: 4, degrees: 156 },
] as const;

/** Even dots laid on the skin, each ring's between those of the next. */
export function addDots({ design, surface }: Making, dressed: Dressed): void {
  if (design.sideFins?.shape === 'wings') return;
  const [first, last] = design.pattern.rows ?? [0, 3];
  const color = new THREE.Color(dressed.mark);
  DOT_RINGS.filter(({ row }) => row >= first && row <= last).forEach(({ degrees }, ring) => {
    const middle = (degrees * Math.PI) / 180;
    for (let t = DOT.from + (ring % 2) * DOT.every * 0.5; t < DOT.to; t += DOT.every) {
      const { top, bottom } = bodySection(design, t);
      const tall = degrees < 90 ? top : bottom;
      // They shrink with the body, but never so far as to be lost.
      const size = DOT.size * Math.min(1, 0.55 + (tall / (design.length * design.depth)) * 0.9);
      for (const sign of [1, -1]) {
        const corners = Array.from({ length: DOT_SIDES }, (_, i): Point => {
          const way = (i / DOT_SIDES) * Math.PI * 2;
          const angle = middle + (Math.sin(way) * size * design.length) / Math.max(tall, 0.001);
          const [x, y, z] = skinAt(design, t + Math.cos(way) * size, angle);
          return [sign * (x * 1.03 + design.length * 0.004), y * 1.02, z];
        });
        surface.fan(corners, color);
      }
    }
  });
}

const ARMS = 8;
const ARM_PIECES = 14;

/** Eight arms from the end of the body, splayed and curling, with their suckers inward. */
export function addArms({ design, surface, zAt, colors, paint }: Making, from: number): void {
  if (!design.arms) return;
  const long = design.arms.length * design.length;
  const under = paint(design.arms.under);
  const body = bodySection(design, from);
  const { curl: loose = 1 } = design.arms;
  const thick = Math.min(body.halfWidth, body.top) * 0.42;
  for (let arm = 0; arm < ARMS; arm++) {
    const round = ((arm + 0.5) / ARMS) * Math.PI * 2;
    const [sideways, up] = [Math.sin(round), Math.cos(round)];
    // Each is a little shorter or longer, and curls more or less, than the next.
    const reach = long * (0.84 + 0.16 * ((arm * 3) % 5) * 0.25);
    const curl = 3.6 + ((arm * 5) % 7) * 0.28;
    let out = Math.min(body.halfWidth, body.top) * 0.55;
    let back = 0;
    let previous: Point[] | undefined;
    for (let k = 0; k <= ARM_PIECES; k++) {
      const s = k / ARM_PIECES;
      // It leaves the body splayed, trails back, then turns outward into a curl.
      const angle = (0.95 - 1.5 * s + curl * s ** 2.4) * loose;
      if (k > 0) {
        out += (Math.sin(angle) * reach) / ARM_PIECES;
        back += (Math.cos(angle) * reach) / ARM_PIECES;
      }
      const width = thick * (1 - 0.86 * s);
      // Away from the body's middle line, square to the arm.
      const [facing, along] = [Math.cos(angle), Math.sin(angle)];
      const at = (away: number, across: number): Point => {
        const far = out + away * facing;
        return [
          sideways * far + up * across,
          up * far - sideways * across,
          zAt(from) - back + away * along,
        ];
      };
      const corners = [at(width, 0), at(0, width), at(-width, 0), at(0, -width)];
      const last = previous;
      if (last) {
        corners.forEach((corner, i) => {
          const next = (i + 1) % 4;
          const [a, b, c] = [last[i], last[next], corners[next]];
          // The two faces towards the middle carry the suckers.
          const color = i === 1 || i === 2 ? under : k % 4 === 0 ? colors.fin : colors.side;
          if (a && b && c) surface.quad(a, b, c, corner, color);
        });
      }
      previous = corners;
    }
  }
}

/** One horn, straight out in front of the forehead. */
export function addHorn({ design, surface, zAt, colors }: Making): void {
  if (!design.horn) return;
  const { at, length } = design.horn;
  const { top } = bodySection(design, at);
  const thick = design.length * 0.038;
  const root: Point = [0, top * 0.72, zAt(at)];
  const tip: Point = [0, top * 0.95, zAt(at) + length * design.length];
  const ring = ([z, dy, dx]: Point): Point => [dx * thick, root[1] + dy * thick, z];
  const corners = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ] as const;
  corners.forEach(([dx, dy], i) => {
    const [nextX, nextY] = corners[(i + 1) % 4] ?? [0, 0];
    surface.triangle(ring([root[2], dy, dx]), ring([root[2], nextY, nextX]), tip, colors.fin, [
      dx + nextX,
      dy + nextY,
      0,
    ]);
  });
}

const QUILL_ROWS = 7;
const QUILLS_ROUND = 9;

/** Spines all over, each row set between those of the next. */
export function addQuills({ design, surface, zAt, paint }: Making): void {
  if (!design.quills) return;
  const long = design.quills.length * design.length;
  const color = paint(design.quills.color);
  const half = design.length * 0.024;
  for (let row = 0; row < QUILL_ROWS; row++) {
    const t = 0.24 + (0.66 * row) / (QUILL_ROWS - 1);
    const { top, bottom, halfWidth } = bodySection(design, t);
    for (let k = 0; k < QUILLS_ROUND; k++) {
      const angle = ((k + (row % 2) * 0.5) / QUILLS_ROUND) * Math.PI * 2;
      const [across, up] = [Math.sin(angle), Math.cos(angle)];
      const height = up > 0 ? top : bottom;
      const foot: Point = [halfWidth * across * 0.96, height * up * 0.96, zAt(t)];
      // Straight out of the skin, and swept back a little.
      const tip: Point = [foot[0] + across * long, foot[1] + up * long, foot[2] - long * 0.35];
      const feet: Point[] = [
        [foot[0], foot[1], foot[2] + half],
        [foot[0] + up * half, foot[1] - across * half, foot[2] - half * 0.6],
        [foot[0] - up * half, foot[1] + across * half, foot[2] - half * 0.6],
      ];
      feet.forEach((a, i) => {
        const b = feet[(i + 1) % 3];
        if (b) surface.triangle(a, b, tip, color);
      });
    }
  }
}
