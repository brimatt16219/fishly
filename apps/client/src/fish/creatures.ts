import type { ExtraPart } from '@fishly/content';
import type * as THREE from 'three/webgpu';
import type { Making } from './build';
import { add, addLimb, type Joint } from './limb';
import { bodySection, FIN_INSET, type Point } from './shape';
import { between } from './surface';

/**
 * What animals that are not fish are made with: legs, claws, shells, paddles,
 * tentacles and the rest. Each is laid onto a body by the numbers in its
 * `ExtraPart`, so a crab, a turtle or a jellyfish is data as much as a sprat.
 */

type Part<Name extends ExtraPart['part']> = Extract<ExtraPart, { part: Name }>;
type Builder<Name extends ExtraPart['part']> = (making: Making, part: Part<Name>) => void;

const SIDES = [1, -1] as const;
const radians = (degrees: number): number => (degrees * Math.PI) / 180;

/** Joints along a line that starts at `root`, each piece turned from the last. */
function curl(
  root: Point,
  long: number,
  pieces: number,
  wayAt: (s: number) => Point,
  wideAt: (s: number) => number,
): Joint[] {
  const joints: Joint[] = [{ at: root, wide: wideAt(0) }];
  let at = root;
  for (let k = 1; k <= pieces; k++) {
    at = add(at, wayAt((k - 0.5) / pieces), long / pieces);
    joints.push({ at, wide: wideAt(k / pieces) });
  }
  return joints;
}

const HAMMER_PIECES = 6;
const SAW_TEETH = 7;
const WHORL_PIECES = 12;

const bill: Builder<'bill'> = ({ design, surface, zAt, colors, paint }, part) => {
  const { length } = design;
  const long = part.length * length;
  const color = paint(part.color);
  const head = bodySection(design, 0.06);
  const root: Point = [0, 0, zAt(0.03)];
  if (part.shape === 'hammer') {
    // A flat bar across the snout, swept back a little towards its ends.
    const front = bodySection(design, 0.1);
    const joints = Array.from({ length: HAMMER_PIECES + 1 }, (_, k): Joint => {
      const out = (k / HAMMER_PIECES) * 2 - 1;
      return {
        at: [out * long, front.top * 0.1, zAt(0.05) - Math.abs(out) * long * 0.22],
        wide: long * (0.3 - 0.07 * Math.abs(out)),
        thick: Math.max(front.top * 0.5, long * 0.09),
      };
    });
    addLimb(surface, joints, color, { across: [0, 0, 1], sides: 6 });
    return;
  }
  if (part.shape === 'whorl') {
    // The lower jaw ends in a curl of teeth, the oldest and smallest inmost.
    const middle: Point = [0, -head.bottom - long * 0.35, zAt(0.05)];
    const joints = Array.from({ length: WHORL_PIECES + 1 }, (_, k): Joint => {
      const s = k / WHORL_PIECES;
      const angle = 2.6 - s * 8.4;
      const far = long * (0.12 + 0.62 * s);
      return {
        at: [0, middle[1] + Math.sin(angle) * far, middle[2] + Math.cos(angle) * far],
        wide: long * (0.06 + 0.13 * s),
        thick: long * 0.1,
      };
    });
    const last = joints.at(-1);
    // Runs on into the jaw.
    if (last) joints.push({ ...last, at: [0, -head.bottom * 0.5, zAt(0.2)] });
    addLimb(surface, joints, (k) => (k % 2 === 0 ? color : colors.belly), { across: [0, 1, 0] });
    return;
  }
  const saw = part.shape === 'saw';
  const wide = saw ? 0.11 : 0.055;
  const joints = Array.from({ length: 5 }, (_, k): Joint => {
    const s = k / 4;
    return {
      at: add(root, [0, long * 0.06 * s, long * s]),
      wide: long * wide * (saw ? 1 - 0.35 * s : 1 - 0.95 * s),
      thick: long * 0.05 * (1 - 0.8 * s),
    };
  });
  addLimb(surface, joints, color, { across: [1, 0, 0] });
  if (!saw) return;
  for (let k = 0; k < SAW_TEETH; k++) {
    const s = (k + 1) / (SAW_TEETH + 0.6);
    const half = long * 0.035;
    for (const side of SIDES) {
      const foot = add(root, [
        side * long * wide * (1 - 0.35 * s) * 0.9,
        long * 0.06 * s,
        long * s,
      ]);
      surface.fan(
        [add(foot, [0, 0, half]), add(foot, [side * long * 0.1, 0, 0]), add(foot, [0, 0, -half])],
        colors.belly,
      );
    }
  }
};

const flippers: Builder<'flippers'> = ({ design, surface, zAt, paint }, part) => {
  const long = part.length * design.length;
  const wide = part.width * design.length;
  const color = paint(part.color);
  const { halfWidth, bottom } = bodySection(design, part.at);
  for (const side of SIDES) {
    const root: Point = [side * halfWidth * 0.75, -bottom * 0.35, zAt(part.at)];
    // Out and back, and drooping, so that it shows from above and from the side.
    const joints = curl(
      root,
      long,
      5,
      (s) => [side * (0.8 - 0.35 * s), -0.42, -0.25 - 0.75 * s],
      (s) => wide * (0.32 + 0.24 * Math.sin(Math.PI * Math.min(1, s * 1.25)) - 0.22 * s),
    ).map((joint, k) => ({ ...joint, thick: wide * 0.13 * (1 - k * 0.15) }));
    addLimb(surface, joints, color, { across: [0, 0.25, 1] });
  }
};

const legs: Builder<'legs'> = ({ design, surface, zAt, colors, paint }, part) => {
  const long = part.length * design.length;
  const color = paint(part.color);
  for (let pair = 0; pair < part.pairs; pair++) {
    const share = part.pairs === 1 ? 0.5 : pair / (part.pairs - 1);
    const t = part.from + (part.to - part.from) * share;
    const { halfWidth, bottom } = bodySection(design, t);
    // The front legs reach forward and the back ones back.
    const splay = (0.5 - share) * 1.1;
    for (const side of SIDES) {
      if (part.stumpy) {
        const root: Point = [side * halfWidth * 0.7, -bottom * 0.45, zAt(t)];
        const knee = add(root, [side * long * 0.45, -long * 0.18, splay * long * 0.3]);
        const foot = add(knee, [side * long * 0.12, -long * 0.5, long * 0.02]);
        const toes = add(foot, [side * long * 0.06, -long * 0.02, long * 0.3]);
        addLimb(
          surface,
          [
            { at: root, wide: long * 0.17 },
            { at: knee, wide: long * 0.13 },
            { at: foot, wide: long * 0.1 },
            { at: toes, wide: long * 0.13, thick: long * 0.05 },
          ],
          color,
          { across: [0, 0.2, 1] },
        );
        continue;
      }
      const root: Point = [side * halfWidth * 0.8, -bottom * 0.2, zAt(t)];
      const thick = long * 0.075;
      const knee = add(root, [side * long * 0.42, long * 0.2, splay * long * 0.4]);
      const shin = add(knee, [side * long * 0.24, -long * 0.3, splay * long * 0.25]);
      const foot = add(shin, [side * long * 0.03, -long * 0.32, splay * long * 0.1]);
      addLimb(
        surface,
        [
          { at: root, wide: thick },
          { at: knee, wide: thick * 1.1 },
          { at: shin, wide: thick * 0.85 },
          { at: foot, wide: thick * 0.15 },
        ],
        (piece) => (piece === 2 ? colors.back : color),
      );
    }
  }
};

const claws: Builder<'claws'> = ({ design, surface, zAt, colors, paint }, part) => {
  const long = part.length * design.length;
  const big = part.size * design.length;
  const color = paint(part.color);
  const { halfWidth, bottom } = bodySection(design, part.at);
  for (const side of SIDES) {
    // One is larger than the other, as they often are.
    const size = big * (side > 0 ? 1 : 0.82);
    const root: Point = [side * halfWidth * 0.75, -bottom * 0.1, zAt(part.at)];
    const elbow = add(root, [side * long * 0.5, long * 0.02, long * 0.35]);
    const wrist = add(elbow, [-side * long * 0.08, long * 0.12, long * 0.5]);
    const thick = big * 0.14;
    addLimb(
      surface,
      [
        { at: root, wide: thick },
        { at: elbow, wide: thick * 1.2 },
        { at: wrist, wide: thick },
      ],
      colors.side,
    );
    const palm = add(wrist, [0, size * 0.06, size * 0.42]);
    const across: Point = [side * 0.55, 1, 0];
    addLimb(
      surface,
      [
        { at: wrist, wide: thick, thick },
        { at: between(wrist, palm, 0.55), wide: size * 0.32, thick: size * 0.2 },
        { at: palm, wide: size * 0.34, thick: size * 0.19 },
      ],
      color,
      { across, sides: 6 },
    );
    // Two fingers that curve towards each other, dark at their tips.
    for (const finger of SIDES) {
      const off = (share: number): Point => [side * 0.55 * share * size, share * size, 0];
      const foot = add(palm, off(finger * 0.19));
      addLimb(
        surface,
        [
          { at: foot, wide: size * 0.14, thick: size * 0.12 },
          {
            at: add(add(palm, off(finger * 0.27)), [0, 0, size * 0.26]),
            wide: size * 0.1,
            thick: size * 0.09,
          },
          { at: add(add(palm, off(finger * 0.06)), [0, 0, size * 0.52]), wide: 0 },
        ],
        (piece) => (piece === 1 ? colors.belly : color),
        { across },
      );
    }
  }
};

/** Which way each kind of feeler sets out, for its right side. */
const FEELER_START: Readonly<Record<Part<'feelers'>['way'], Point>> = {
  forward: [0.32, 0.18, 0.93],
  back: [0.5, 0.45, -0.74],
  up: [0.3, 0.95, 0.1],
  down: [0.16, -0.95, 0.25],
  out: [0.95, 0.1, 0.3],
};

const feelers: Builder<'feelers'> = ({ design, surface, zAt, paint }, part) => {
  const long = part.length * design.length;
  const thick = part.thick * design.length;
  const color = paint(part.color);
  const { top, bottom, halfWidth } = bodySection(design, part.at);
  const start = FEELER_START[part.way];
  for (let pair = 0; pair < part.pairs; pair++) {
    // Each pair sets out a little wider than the last, and is a little shorter.
    const spread = pair * 0.38;
    for (const side of SIDES) {
      const root: Point = [
        side * halfWidth * 0.7 * Math.sqrt(Math.max(0.05, 1 - part.up * part.up)),
        part.up > 0 ? top * part.up * 0.92 : bottom * part.up * 0.92,
        zAt(part.at) - pair * thick * 1.2,
      ];
      const joints = curl(
        root,
        long * (1 - pair * 0.16),
        6,
        (s) => {
          // It bends in the plane of the body's side: forward and down for more.
          const bend = radians((part.bend ?? 0) * s);
          const [x, y, z] = start;
          return [
            side * (x + spread),
            y * Math.cos(bend) - z * Math.sin(bend),
            z * Math.cos(bend) + y * Math.sin(bend),
          ];
        },
        (s) => thick * (1 - 0.8 * s),
      );
      addLimb(surface, joints, color);
    }
  }
};

const GILL_FRONDS = 3;

const gills: Builder<'gills'> = ({ design, surface, zAt, colors, paint }, part) => {
  const long = part.length * design.length;
  const color = paint(part.color);
  const { top, halfWidth } = bodySection(design, part.at);
  for (const side of SIDES) {
    for (let k = 0; k < GILL_FRONDS; k++) {
      const up = radians(72 - k * 38);
      const root: Point = [
        side * halfWidth * 0.8 * Math.cos(up * 0.6),
        top * 0.8 * Math.sin(up),
        zAt(part.at + k * 0.012),
      ];
      const way: Point = [side * Math.cos(up) * 0.8, Math.sin(up), -0.55];
      const stem = curl(
        root,
        long,
        4,
        () => way,
        (s) => long * 0.07 * (1 - 0.6 * s),
      );
      addLimb(surface, stem, colors.side);
      // Feathered along both edges.
      stem.slice(1).forEach(({ at }, piece) => {
        const size = long * (0.3 - piece * 0.04);
        for (const edge of SIDES) {
          surface.fan(
            [
              add(at, way, -long * 0.13),
              add(at, [0, edge * size * 0.35, edge * size - size * 0.3]),
              add(at, way, long * 0.05),
            ],
            color,
          );
        }
      });
    }
  }
};

const DOME_ROUND = 8;
const DOME_LONG = 7;
const SPIRAL_PIECES = 26;
const TURRET_TURNS = 7;
const FAN_RIBS = 9;
const FAN_RINGS = 4;

const shell: Builder<'shell'> = ({ design, surface, zAt, paint }, part) => {
  const { length } = design;
  const color = paint(part.color);
  const mark = paint(part.mark);
  const size = part.size * length;
  const here = bodySection(design, part.at);
  if (part.shape === 'dome') {
    // Plates over the back, with a rim that comes down past the body's middle.
    const height = here.top * 1.18;
    const at = (u: number, round: number): Point => {
      const angle = -100 + 200 * round;
      const thin = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) ** 0.7;
      const [across, up] = [Math.sin(radians(angle)), Math.cos(radians(angle))];
      return [
        across * thin * size * part.width * 0.5,
        up * thin * height,
        zAt(part.at) + size * (0.5 - u),
      ];
    };
    for (let i = 0; i < DOME_LONG; i++) {
      for (let j = 0; j < DOME_ROUND; j++) {
        const [u0, u1] = [i / DOME_LONG, (i + 1) / DOME_LONG];
        const [r0, r1] = [j / DOME_ROUND, (j + 1) / DOME_ROUND];
        const rim = j === 0 || j === DOME_ROUND - 1;
        const plate = rim ? i % 2 === 0 : (i + (j >> 1)) % 2 === 0;
        surface.quad(at(u0, r0), at(u1, r0), at(u1, r1), at(u0, r1), plate ? mark : color, [
          (r0 + r1 - 1) * 2,
          1,
          0,
        ]);
      }
    }
    return;
  }
  if (part.shape === 'spiral') {
    // Grows round and round from its middle, and opens forward over the body.
    const middle: Point = [0, here.top * 0.4 + size * 0.3, zAt(part.at)];
    const joints = Array.from({ length: SPIRAL_PIECES + 1 }, (_, k): Joint => {
      const s = k / SPIRAL_PIECES;
      const far = size * 0.06 * Math.exp(2.05 * s);
      const angle = -0.75 - (1 - s) * Math.PI * 3.6;
      return {
        at: [0, middle[1] + Math.sin(angle) * far, middle[2] + Math.cos(angle) * far],
        wide: far * 0.62,
        thick: far * part.width,
      };
    });
    addLimb(surface, joints, (k) => (k > SPIRAL_PIECES * 0.35 && k % 3 === 0 ? mark : color), {
      across: [0, 1, 0],
      sides: 6,
    });
    return;
  }
  if (part.shape === 'turret') {
    // Whorl upon whorl, each narrower, leaning back from the head.
    const root: Point = [0, here.top * 0.35, zAt(part.at)];
    const way: Point = [0, 0.62, -0.78];
    const joints: Joint[] = [];
    for (let k = 0; k < TURRET_TURNS; k++) {
      const from = 1 - (1 - k / TURRET_TURNS) ** 1.25;
      const to = 1 - (1 - (k + 1) / TURRET_TURNS) ** 1.25;
      const wide = size * part.width * (1 - k / TURRET_TURNS);
      joints.push({ at: add(root, way, size * from), wide: wide * 0.82 });
      joints.push({ at: add(root, way, size * (from + (to - from) * 0.55)), wide });
    }
    joints.push({ at: add(root, way, size), wide: 0 });
    addLimb(surface, joints, (k) => (k % 2 === 0 ? mark : color), { sides: 8 });
    return;
  }
  // Two ribbed fans, hinged behind and a little open in front.
  const hinge: Point = [0, -size * 0.34, zAt(part.at)];
  for (const side of SIDES) {
    const at = (rib: number, ring: number): Point => {
      const angle = radians(-78 + (156 * rib) / FAN_RIBS);
      const far = ring / FAN_RINGS;
      const scallop = rib % 2 === 0 ? 1 : 0.94;
      const reach = size * far * scallop * (0.86 + 0.14 * Math.cos(angle));
      return [
        side * size * part.width * (Math.sin(Math.PI * far * 0.86) * 0.8 + far * 0.22),
        hinge[1] + Math.cos(angle) * reach,
        hinge[2] + Math.sin(angle) * reach * 0.94,
      ];
    };
    for (let rib = 0; rib < FAN_RIBS; rib++) {
      for (let ring = 0; ring < FAN_RINGS; ring++) {
        const paintOf = rib % 2 === 0 ? color : mark;
        surface.quad(
          at(rib, ring),
          at(rib + 1, ring),
          at(rib + 1, ring + 1),
          at(rib, ring + 1),
          paintOf,
          [side, 0, 0],
        );
      }
    }
    // The two ears by the hinge.
    surface.fan(
      [
        add(hinge, [side * size * part.width * 0.1, size * 0.16, size * 0.24]),
        add(hinge, [side * size * part.width * 0.1, -size * 0.06, size * 0.22]),
        add(hinge, [side * size * part.width * 0.1, -size * 0.06, -size * 0.22]),
        add(hinge, [side * size * part.width * 0.1, size * 0.16, -size * 0.24]),
      ],
      mark,
    );
  }
};

const SKIRT_PIECES = 16;
const SKIRT_WAVES = 3.5;

const skirt: Builder<'skirt'> = ({ design, surface, zAt, colors, paint }, part) => {
  const wide = part.width * design.length;
  const color = paint(part.color);
  for (const side of SIDES) {
    let last: [Point, Point] | undefined;
    for (let k = 0; k <= SKIRT_PIECES; k++) {
      const s = k / SKIRT_PIECES;
      const t = part.from + (part.to - part.from) * s;
      const { halfWidth, bottom } = bodySection(design, t);
      const reach = wide * Math.min(1, s * 5, (1 - s) * 5);
      const wave = Math.sin(s * Math.PI * 2 * SKIRT_WAVES);
      const root: Point = [side * halfWidth * 0.9, -bottom * 0.2, zAt(t)];
      const hem: Point = [
        root[0] + side * reach * 0.85,
        root[1] - reach * 0.3 + wave * reach * 0.38,
        root[2],
      ];
      if (last) surface.quad(last[0], last[1], hem, root, k % 2 === 0 ? color : colors.fin);
      last = [root, hem];
    }
  }
};

const TENTACLE_PIECES = 9;

const tentacles: Builder<'tentacles'> = ({ design, surface, zAt, paint }, part) => {
  const long = part.length * design.length;
  const thick = part.thick * design.length;
  const color = paint(part.color);
  for (let k = 0; k < part.count; k++) {
    // No two hang alike, but the same species always looks the same.
    const uneven = ((k * 5) % 7) / 7;
    const reach = long * (0.72 + 0.28 * uneven);
    const phase = k * 1.7;
    const share = (k + 0.5) / part.count;
    let root: Point;
    let way: Point;
    let aside: Point;
    if (part.from === 'end') {
      const rim = bodySection(design, 0.97);
      const round = share * Math.PI * 2;
      root = [Math.sin(round) * rim.halfWidth * 0.8, Math.cos(round) * rim.top * 0.8, zAt(0.97)];
      way = [Math.sin(round) * 0.12, Math.cos(round) * 0.12, -1];
      aside = [Math.cos(round), 1, 0];
    } else {
      const t = 0.12 + 0.8 * share;
      const { bottom, halfWidth } = bodySection(design, t);
      root = [(k % 2 === 0 ? 1 : -1) * halfWidth * 0.35, -bottom * 0.8, zAt(t)];
      way = [0, -1, -0.12];
      aside = [0.5, 0, 1];
    }
    const joints = curl(
      root,
      reach,
      TENTACLE_PIECES,
      (s) => add(way, aside, 0.42 * Math.sin(s * 7 + phase)),
      (s) => thick * (1 - 0.7 * s),
    );
    addLimb(surface, joints, color, { sides: 3, glows: part.glows ?? false });
  }
};

const STAR_PIECES = 4;

const star: Builder<'star'> = ({ design, surface, paint }, part) => {
  const long = part.length * design.length;
  const wide = part.width * design.length;
  const color = paint(part.color);
  const mark = paint(part.mark);
  const middle: Point = [0, 0, 0];
  for (let k = 0; k < part.points; k++) {
    const angle = (k / part.points) * Math.PI * 2;
    const way: Point = [0, Math.cos(angle), Math.sin(angle)];
    const joints = Array.from({ length: STAR_PIECES + 1 }, (_, i): Joint => {
      const s = i / STAR_PIECES;
      return {
        at: add(middle, way, long * s),
        wide: wide * (1 - 0.82 * s ** 1.4),
        thick: wide * 0.55 * (1 - 0.7 * s),
      };
    });
    addLimb(surface, joints, color, { across: [0, -way[2], way[1]] });
    // A line of beads down the middle of each arm, on both faces.
    for (const side of SIDES) {
      for (let i = 0; i < STAR_PIECES; i++) {
        const s = (i + 0.55) / STAR_PIECES;
        const half = wide * 0.22 * (1 - 0.55 * s);
        const at = add(middle, way, long * s);
        const over = side * (wide * 0.55 * (1 - 0.7 * s) + half * 0.35);
        const across: Point = [0, -way[2], way[1]];
        surface.fan(
          [
            add([over, at[1], at[2]], way, half),
            add([over, at[1], at[2]], across, half),
            add([over, at[1], at[2]], way, -half),
            add([over, at[1], at[2]], across, -half),
          ],
          mark,
        );
      }
    }
  }
};

const lure: Builder<'lure'> = ({ design, surface, zAt, colors, paint }, part) => {
  const long = part.length * design.length;
  const { top } = bodySection(design, part.at);
  const root: Point = [0, top * (1 - FIN_INSET), zAt(part.at)];
  // Up, then over and out in front of the mouth.
  const rod = curl(
    root,
    long,
    6,
    (s) => [0, Math.cos(s * 2.5), Math.sin(s * 2.5)],
    (s) => long * 0.035 * (1 - 0.4 * s),
  );
  addLimb(surface, rod, colors.fin);
  const tip = rod.at(-1)?.at ?? root;
  const big = Math.max(long * 0.13, design.length * 0.035);
  addLimb(
    surface,
    [
      { at: add(tip, [0, big, 0]), wide: big * 0.3 },
      { at: add(tip, [0, big * 0.3, 0]), wide: big },
      { at: add(tip, [0, -big * 0.6, 0]), wide: big * 0.9 },
      { at: add(tip, [0, -big * 1.3, 0]), wide: big * 0.2 },
    ],
    paint(part.color),
    { sides: 6, glows: true },
  );
};

const BUILDERS: { [Name in ExtraPart['part']]: Builder<Name> } = {
  bill,
  flippers,
  legs,
  claws,
  feelers,
  gills,
  shell,
  skirt,
  tentacles,
  star,
  lure,
};

export function addExtras(making: Making): void {
  for (const part of making.design.parts ?? []) {
    (BUILDERS[part.part] as Builder<typeof part.part>)(making, part as never);
  }
}

/** The stalks under raised eyes, from the head to where each eye sits. */
export function addEyeStalks(
  { design, surface }: Making,
  eyes: readonly Point[],
  color: THREE.Color,
): void {
  const stalk = (design.eyesAt?.stalk ?? 0) * design.length;
  if (stalk <= 0) return;
  for (const eye of eyes) {
    const thick = design.length * 0.018;
    const [x, y, z] = eye;
    addLimb(
      surface,
      [
        { at: [x * 0.8, y - stalk * 1.15, z], wide: thick },
        { at: [x, y, z], wide: thick },
      ],
      color,
    );
  }
}
