import type { WornThing } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { Making } from './build';
import { add, addLimb, type Joint, unit } from './limb';
import { bodySection, type Point, skinAt } from './shape';

/**
 * What coats put on a fish (`packages/content/src/wornTypes.ts`): hats, wrappings and the rest.
 * All of it is laid onto the straight fish by how large the body is there, as its own parts are,
 * so whatever wears it, an eel or a crab, it bends and swims along.
 */

type Thing<Name extends WornThing['thing']> = Extract<WornThing, { thing: Name }>;
type Builder<Name extends WornThing['thing']> = (on: Wearing, thing: Thing<Name>) => void;

/** A place to put a thing, with its own ways up, ahead and to the right. */
interface Frame {
  at: Point;
  up: Point;
  ahead: Point;
}

interface Wearing extends Making {
  /** How large a thing on its head is, in metres: its hat is as wide as this. */
  unit: number;
  /** On its head, or on top of one that hangs with its nose up. */
  head: Frame;
}

const RIGHT: Point = [1, 0, 0];
const UP: Point = [0, 1, 0];
const AHEAD: Point = [0, 0, 1];
const ROUND = 8;
/** Corners round a thing that lies on the skin. */
const WRAPS = 12;

const paint = (hex: number): THREE.Color => new THREE.Color(hex);

/** A point in a frame's own metres. */
const inFrame = ({ at, up, ahead }: Frame, x: number, y: number, z: number): Point =>
  add(add(add(at, RIGHT, x), up, y), ahead, z);

/** On its back at a place along it, sunk in a little. */
const onBack = ({ design, zAt }: Making, t: number): Frame => ({
  at: [0, bodySection(design, t).top * 0.93, zAt(t)],
  up: UP,
  ahead: AHEAD,
});

/** Something round, given by its radius at heights from the bottom up. */
function turned(
  { surface }: Making,
  frame: Frame,
  rings: readonly (readonly [radius: number, height: number])[],
  color: THREE.Color | ((piece: number, side: number) => THREE.Color),
  { sides = ROUND, glows = false, x = 0, z = 0 } = {},
): void {
  const joints = rings.map(([wide, y]): Joint => ({ at: inFrame(frame, x, y, z), wide }));
  addLimb(surface, joints, color, { across: RIGHT, sides, glows });
}

/** A box between two corners of a frame. `top` paints its upper side. */
function box(
  { surface }: Making,
  frame: Frame,
  [x0, y0, z0]: Point,
  [x1, y1, z1]: Point,
  color: THREE.Color,
  top = color,
  lit = 0,
): void {
  const p = (x: number, y: number, z: number): Point => inFrame(frame, x, y, z);
  const { up, ahead } = frame;
  const down: Point = add([0, 0, 0], up, -1);
  const behind: Point = add([0, 0, 0], ahead, -1);
  surface.quad(p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1), top, up, lit);
  surface.quad(p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1), color, down, lit);
  surface.quad(p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1), color, RIGHT, lit);
  surface.quad(p(x0, y0, z0), p(x0, y1, z0), p(x0, y1, z1), p(x0, y0, z1), color, [-1, 0, 0], lit);
  surface.quad(p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), color, ahead, lit);
  surface.quad(p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0), color, behind, lit);
}

/** The skin at places along it, raised by so much, with what is under it further back by `slant`. */
function raised({ design }: Making, t: number, by: number, slant = 0): Point[] {
  return Array.from({ length: WRAPS }, (_, i): Point => {
    const angle = (i / WRAPS) * Math.PI * 2;
    const at = t + slant * (0.5 - Math.cos(angle) / 2);
    const [x, y, z] = skinAt(design, at, angle);
    return [x + Math.sin(angle) * by, y + Math.cos(angle) * by, z];
  });
}

/** A sleeve over the skin through rings of points, painted by its piece and its corner. */
function sleeve(
  { surface }: Making,
  rings: readonly (readonly Point[])[],
  color: (piece: number, corner: number) => THREE.Color,
  shut = false,
): void {
  rings.forEach((ring, k) => {
    const before = rings[k - 1];
    if (!before) return;
    ring.forEach((corner, i) => {
      const next = (i + 1) % ring.length;
      const [a, b, c] = [before[i], before[next], ring[next]];
      if (!a || !b || !c) return;
      const angle = ((i + 0.5) / ring.length) * Math.PI * 2;
      const outward: Point = [Math.sin(angle), Math.cos(angle), 0];
      surface.quad(a, b, c, corner, color(k - 1, i), outward);
    });
  });
  const last = rings.at(-1);
  if (shut && last) surface.fan(last, color(rings.length - 2, 0));
}

/** One turn of something round the body, from `from` to `to` along it. */
function turn(on: Wearing, from: number, to: number, thick: number, color: number, rim: number) {
  return (slant = 0): void => {
    const [outside, edge] = [paint(color), paint(rim)];
    sleeve(
      on,
      [
        raised(on, from, -thick * 0.4, slant),
        raised(on, from, thick, slant),
        raised(on, to, thick, slant),
        raised(on, to, -thick * 0.4, slant),
      ],
      (piece) => (piece === 1 ? outside : edge),
    );
  };
}

const hat: Builder<'hat'> = (on, { shape, color, second, glows = false }) => {
  const { unit: u, head } = on;
  const [main, trim] = [paint(color), paint(second)];
  if (shape === 'straw') {
    turned(
      on,
      head,
      [
        [u * 1.05, 0],
        [u * 1.05, u * 0.1],
        [u * 0.5, u * 0.14],
      ],
      main,
    );
    turned(
      on,
      head,
      [
        [u * 0.54, u * 0.1],
        [u * 0.54, u * 0.3],
      ],
      trim,
    );
    turned(
      on,
      head,
      [
        [u * 0.5, u * 0.3],
        [u * 0.42, u * 0.62],
      ],
      main,
    );
  } else if (shape === 'crown') {
    turned(
      on,
      head,
      [
        [u * 0.5, 0],
        [u * 0.54, u * 0.34],
      ],
      main,
    );
    for (let i = 0; i < 5; i++) {
      const angle = ((i + 0.25) / 5) * Math.PI * 2;
      const [x, z] = [Math.sin(angle) * u * 0.46, Math.cos(angle) * u * 0.46];
      turned(
        on,
        head,
        [
          [u * 0.17, u * 0.3],
          [0, u * 0.78],
        ],
        main,
        { sides: 4, x, z },
      );
      turned(
        on,
        head,
        [
          [u * 0.09, u * 0.7],
          [u * 0.09, u * 0.86],
        ],
        trim,
        { sides: 4, x, z },
      );
    }
  } else if (shape === 'lid') {
    turned(
      on,
      head,
      [
        [u * 0.9, 0],
        [u * 0.92, u * 0.12],
      ],
      trim,
    );
    turned(
      on,
      head,
      [
        [u * 0.86, u * 0.12],
        [u * 0.62, u * 0.36],
        [u * 0.16, u * 0.46],
      ],
      main,
    );
    turned(
      on,
      head,
      [
        [u * 0.08, u * 0.46],
        [u * 0.16, u * 0.6],
        [u * 0.1, u * 0.72],
      ],
      trim,
    );
  } else if (shape === 'cap') {
    turned(
      on,
      head,
      [
        [u * 0.3, 0],
        [u * 0.24, u * 0.42],
      ],
      trim,
    );
    turned(
      on,
      head,
      [
        [u * 0.94, u * 0.34],
        [u * 0.9, u * 0.56],
        [u * 0.58, u * 0.88],
        [u * 0.14, u * 1.02],
      ],
      // White spots on it, no two beside each other.
      (piece, side) => (piece < 2 && (side + piece) % 3 === 0 ? trim : main),
    );
  } else {
    // A new moon that stands on its back, horns up.
    const joints = Array.from({ length: 9 }, (_, k): Joint => {
      const s = k / 4 - 1;
      const angle = s * 2.1;
      const at = inFrame(head, 0, u * (0.72 - Math.cos(angle) * 0.62), Math.sin(angle) * u * 0.66);
      return { at, wide: u * 0.22 * Math.cos((s * Math.PI) / 2.05), thick: u * 0.12 };
    });
    addLimb(on.surface, joints, (k) => (k % 2 ? main : trim), { across: UP, glows });
  }
};

const candle: Builder<'candle'> = (on, { color, second }) => {
  const u = on.unit;
  const back = onBack(on, on.design.peak * 0.9);
  const wax = paint(color);
  turned(
    on,
    back,
    [
      [u * 0.42, 0],
      [u * 0.3, u * 0.16],
    ],
    wax,
  );
  turned(
    on,
    back,
    [
      [u * 0.24, u * 0.1],
      [u * 0.22, u * 0.95],
    ],
    wax,
  );
  // A run of wax down one side.
  turned(
    on,
    back,
    [
      [u * 0.05, u * 0.4],
      [u * 0.09, u * 0.94],
    ],
    wax,
    { z: u * 0.24 },
  );
  turned(
    on,
    back,
    [
      [u * 0.05, u * 0.98],
      [u * 0.2, u * 1.22],
      [u * 0.12, u * 1.5],
      [0, u * 1.8],
    ],
    (piece) => (piece === 0 ? paint(0xfff4c8) : paint(second)),
    { sides: 6, glows: true },
  );
};

const lantern: Builder<'lantern'> = (on, { color, second }) => {
  const { unit: u, head, surface } = on;
  const iron = paint(color);
  // From the top of the head up and over, to hang before the nose.
  const corners = [
    [0, 0],
    [u * 0.9, u * 0.5],
    [u * 1.2, u * 1.35],
    [u * 0.95, u * 1.95],
  ] as const;
  addLimb(
    surface,
    corners.map(([y, z]): Joint => ({ at: inFrame(head, 0, y, z), wide: u * 0.08 })),
    iron,
  );
  const hangs: Frame = { ...head, at: inFrame(head, 0, 0, u * 1.95) };
  turned(
    on,
    hangs,
    [
      [u * 0.1, u * 0.95],
      [u * 0.34, u * 0.72],
    ].reverse() as [number, number][],
    iron,
  );
  turned(
    on,
    hangs,
    [
      [u * 0.26, u * 0.16],
      [u * 0.3, u * 0.72],
    ],
    paint(second),
    {
      sides: 6,
      glows: true,
    },
  );
  turned(
    on,
    hangs,
    [
      [u * 0.34, u * 0.04],
      [u * 0.34, u * 0.18],
    ],
    iron,
    { sides: 6 },
  );
};

const wound: Builder<'wound'> = (on, { from, to, turns, wide, color, second, slant = 0 }) => {
  const each = (to - from) / turns;
  for (let i = 0; i < turns; i++) {
    const at = from + each * (i + (1 - wide) / 2);
    turn(on, at, at + each * wide, on.unit * 0.16, i % 2 ? color : color, second)(slant);
  }
};

const scarf: Builder<'scarf'> = (on, { color, second }) => {
  const u = on.unit;
  const { surface, design, zAt } = on;
  turn(on, 0.21, 0.27, u * 0.22, color, second)();
  turn(on, 0.27, 0.34, u * 0.26, second, color)();
  // One end hangs down its side, and has a fringe.
  const { halfWidth, bottom } = bodySection(design, 0.28);
  for (const side of [1, -1]) {
    const joints = [0, 1, 2, 3].map(
      (k): Joint => ({
        at: [side * (halfWidth + u * 0.16), -bottom * 0.1 - k * u * 0.36, zAt(0.28) - k * u * 0.12],
        wide: u * 0.24,
        thick: u * 0.07,
      }),
    );
    addLimb(surface, joints, (k) => paint(k % 2 ? color : second), { across: AHEAD });
  }
};

const bow: Builder<'bow'> = (on, { at, color }) => {
  const u = on.unit;
  const frame = onBack(on, at);
  const ribbon = paint(color);
  const dark = ribbon.clone().multiplyScalar(0.72);
  box(on, frame, [-u * 0.15, 0, -u * 0.17], [u * 0.15, u * 0.36, u * 0.17], dark);
  for (const side of [1, -1]) {
    // Two loops, along the body so that they show from the side, and two ends.
    const loop = [
      [0.1, 0.18, 0.08],
      [0.55, 0.5, 0.28],
      [0.85, 0.42, 0.24],
    ] as const;
    addLimb(
      on.surface,
      loop.map(
        ([z, y, wide]): Joint => ({
          at: inFrame(frame, 0, y * u, side * z * u),
          wide: wide * u,
          thick: u * 0.16,
        }),
      ),
      ribbon,
      { across: UP },
    );
    const end = [
      [0.1, 0.1],
      [0.62, -0.06],
    ] as const;
    addLimb(
      on.surface,
      end.map(
        ([z, y]): Joint => ({
          at: inFrame(frame, side * u * 0.2, y * u, side * z * u),
          wide: u * 0.13,
          thick: u * 0.08,
        }),
      ),
      dark,
      { across: UP },
    );
  }
};

const block: Builder<'block'> = (on, { from, color, second }) => {
  const { design, zAt, unit: u } = on;
  let [top, bottom, half] = [0, 0, 0];
  for (let t = from; t <= 1; t += 0.05) {
    const here = bodySection(design, t);
    top = Math.max(top, here.top);
    bottom = Math.max(bottom, here.bottom);
    half = Math.max(half, here.halfWidth);
  }
  const behind =
    design.length * (1 + Math.min(0.3, design.arms?.length ?? design.tail.length) * 0.7);
  const [z0, z1] = [design.length / 2 - behind, zAt(from)];
  const frame: Frame = { at: [0, 0, 0], up: UP, ahead: AHEAD };
  const grows = u * 0.4;
  const [x, y0, y1] = [half + grows, -bottom - grows, top + grows];
  const [ice, light] = [paint(color), paint(second)];
  box(on, frame, [-x, y0, z0], [x, y1, z1], ice, light);
  // Cut corners of light along its upper edges, and two lumps that broke off.
  const edge = u * 0.14;
  for (const side of [1, -1]) {
    const [a, b] = side > 0 ? [x - edge, x + edge * 0.4] : [-x - edge * 0.4, -x + edge];
    box(on, frame, [a, y1 - edge, z0], [b, y1 + edge * 0.4, z1 + edge * 0.4], light);
    box(on, frame, [a, y0, z1 - edge], [b, y1, z1 + edge * 0.4], light);
  }
  box(on, frame, [-x * 0.6, y1, z0 + u * 0.3], [x * 0.5, y1 + u * 0.4, z0 + u * 1.1], ice, light);
};

const sock: Builder<'sock'> = (on, { from, color, second }) => {
  const { unit: u, design, zAt } = on;
  const [wool, stripe] = [paint(color), paint(second)];
  const steps = 6;
  const rings = [raised(on, from, 0)];
  // A turned-over cuff first, then down to where the tail begins, wide enough for it.
  for (const [t, out] of [
    [from, 0.3],
    [from + 0.1, 0.3],
    [from + 0.1, 0.14],
  ] as const) {
    rings.push(raised(on, t, u * out));
  }
  for (let k = 1; k <= steps; k++) {
    const t = from + 0.1 + ((1 - from - 0.1) * k) / steps;
    rings.push(raised(on, t, u * (0.14 + 0.16 * (k / steps))));
  }
  // The foot of it, hanging a little empty.
  const behind = zAt(1);
  const tall = rings.at(-1) ?? [];
  for (const [far, share, drop] of [
    [0.5, 1.15, 0.1],
    [1, 1, 0.3],
    [1.35, 0.5, 0.45],
  ] as const) {
    rings.push(tall.map(([x, y]): Point => [x * share, y * share - u * drop, behind - u * far]));
  }
  sleeve(on, rings, (piece) => (piece < 3 ? stripe : piece % 2 ? stripe : wool), true);
  // A darn, in the other colour, where the big toe was.
  const { halfWidth } = bodySection(design, 0.8);
  const x = halfWidth + u * 0.27;
  for (const side of [1, -1]) {
    const frame: Frame = { at: [side * x, 0, zAt(0.8)], up: UP, ahead: AHEAD };
    const size = u * 0.16;
    box(on, frame, [-size * 0.4, -size, -size], [size * 0.4, size, size], paint(0x3f6fb5));
  }
};

const bottle: Builder<'bottle'> = (on, { from, color, second, cork }) => {
  const { unit: u, design, zAt } = on;
  const [glass, light] = [paint(color), paint(second)];
  const middle = Math.max(from, design.peak);
  const { top, bottom, halfWidth } = bodySection(design, middle);
  const out = u * 0.24;
  const ring = (z: number, share: number, by = out): Point[] =>
    Array.from({ length: WRAPS }, (_, i): Point => {
      const angle = (i / WRAPS) * Math.PI * 2;
      const [across, up] = [Math.sin(angle), Math.cos(angle)];
      const tall = up > 0 ? top : bottom;
      return [across * (halfWidth + by) * share, up * (tall + by) * share, z];
    });
  const [front, end] = [zAt(from), zAt(1)];
  const rings = [
    ring(front, 0.8, 0),
    ring(front, 1.06),
    ring(front - u * 0.2, 1.06),
    ring(front - u * 0.2, 1),
    ring(end + u * 0.2, 1),
    ring(end - u * 0.3, 0.72),
    ring(end - u * 0.55, 0.3),
    ring(end - u * 1.15, 0.27),
    ring(end - u * 1.15, 0.38),
    ring(end - u * 1.4, 0.38),
  ];
  // A streak of light down the shoulder that is seen.
  sleeve(on, rings, (piece, i) => (piece < 2 || piece > 6 || i % 6 === 1 ? light : glass), true);
  sleeve(on, [ring(end - u * 1.38, 0.27), ring(end - u * 1.75, 0.3)], () => paint(cork), true);
};

const shards: Builder<'shards'> = (on, { shape, count, color, second, glows = false }) => {
  const u = on.unit;
  const [main, other] = [paint(color), paint(second)];
  for (let i = 0; i < count; i++) {
    const t = 0.24 + (0.62 * i) / Math.max(1, count - 1);
    const frame = onBack(on, t);
    // Tall and short by turns, now to one side and now to the other.
    const size = u * (i % 3 === 1 ? 1 : 0.68);
    const x = ((i % 2) * 2 - 1) * bodySection(on.design, t).halfWidth * 0.35;
    if (shape === 'cube') {
      const half = size * 0.4;
      const [bottom, top] = [-half * 0.5, half * 1.6];
      box(on, frame, [x - half, bottom, -half], [x + half, top, half], other, main, glows ? 1 : 0);
    } else {
      const leans = (i / count - 0.4) * size * 0.9;
      const joints: Joint[] = [
        { at: inFrame(frame, x, 0, 0), wide: size * 0.24 },
        { at: inFrame(frame, x * 1.6, size * 0.95, -leans), wide: size * 0.26 },
        { at: inFrame(frame, x * 1.9, size * 1.5, -leans * 1.5), wide: 0 },
      ];
      addLimb(on.surface, joints, (_, side) => (side % 2 ? main : other), { sides: 5, glows });
    }
  }
};

const posy: Builder<'posy'> = (on, { count, colors, second, glows = false }) => {
  const u = on.unit;
  for (let i = 0; i < count; i++) {
    const t = 0.2 + (0.64 * i) / Math.max(1, count - 1);
    const frame = onBack(on, t);
    const size = u * (i % 2 ? 0.42 : 0.54);
    const x = ((i % 2) * 2 - 1) * bodySection(on.design, t).halfWidth * 0.4;
    const petals = paint(colors[i % colors.length] ?? second);
    const dark = petals.clone().multiplyScalar(0.72);
    turned(
      on,
      frame,
      [
        [size * 0.14, 0],
        [size * 0.14, size * 0.6],
      ],
      paint(0x3f7a3a),
      {
        sides: 4,
        x,
      },
    );
    turned(
      on,
      frame,
      [
        [size * 0.2, size * 0.45],
        [size * 0.95, size * 0.85],
        [size * 0.4, size],
      ],
      (_, side) => (side % 2 ? petals : dark),
      { sides: 10, x, glows },
    );
    turned(
      on,
      frame,
      [
        [size * 0.36, size * 0.95],
        [size * 0.24, size * 1.25],
      ],
      paint(second),
      {
        sides: 6,
        x,
        glows,
      },
    );
  }
};

const garland: Builder<'garland'> = (on, { colors }) => {
  const { design, surface, zAt, unit: u } = on;
  const count = 12;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const t = 0.26 + (i % 2) * 0.04;
    const root = skinAt(design, t, angle);
    const out: Point = [Math.sin(angle), Math.cos(angle), 0];
    const way = unit(add(out, [0, 0, i % 2 ? 0.8 : -0.8]));
    const leaf = paint(colors[i % colors.length] ?? 0xffffff);
    addLimb(
      surface,
      [
        { at: add(root, out, -u * 0.05), wide: u * 0.1, thick: u * 0.07 },
        { at: add(root, way, u * 0.32), wide: u * 0.24, thick: u * 0.07 },
        { at: add(root, way, u * 0.66), wide: u * 0.02, thick: u * 0.03 },
      ],
      leaf,
      { across: unit([Math.cos(angle), -Math.sin(angle), 0]) },
    );
  }
  turn({ ...on, zAt }, 0.265, 0.305, u * 0.1, 0x4a6a34, 0x3a5228)();
};

const key: Builder<'key'> = (on, { color }) => {
  const u = on.unit;
  const back = onBack(on, Math.min(0.55, on.design.peak + 0.12));
  const steel = paint(color);
  const dark = steel.clone().multiplyScalar(0.7);
  turned(
    on,
    back,
    [
      [u * 0.16, 0],
      [u * 0.16, u * 0.75],
    ],
    dark,
    { sides: 6 },
  );
  // Two rings beside each other, seen from the side.
  for (const side of [1, -1]) {
    const joints = Array.from({ length: 9 }, (_, k): Joint => {
      const angle = (k / 8) * Math.PI * 2;
      const [y, z] = [Math.sin(angle) * u * 0.36, Math.cos(angle) * u * 0.36];
      return { at: inFrame(back, 0, u * 1.02 + y, side * u * 0.42 + z), wide: u * 0.13 };
    });
    addLimb(on.surface, joints, (k) => (k % 2 ? dark : steel), { across: RIGHT });
  }
};

const hung: Builder<'hung'> = (on, { shape, color, second }) => {
  const { design, zAt, unit: u } = on;
  const t = 0.24;
  const frame: Frame = { at: [0, -bodySection(design, t).bottom, zAt(t)], up: UP, ahead: AHEAD };
  const [main, other] = [paint(color), paint(second)];
  // A strap round the neck that it hangs from.
  turn(on, t - 0.03, t + 0.03, u * 0.12, second, second)();
  if (shape === 'bell') {
    turned(
      on,
      frame,
      [
        [u * 0.52, -u * 0.95],
        [u * 0.38, -u * 0.72],
        [u * 0.32, -u * 0.34],
        [u * 0.1, -u * 0.12],
      ],
      (piece) => (piece === 0 ? other : main),
    );
    turned(
      on,
      frame,
      [
        [u * 0.1, -u * 1.12],
        [u * 0.13, -u * 0.9],
      ],
      other,
      { sides: 6 },
    );
  } else if (shape === 'lock') {
    const joints = [
      [-0.62, 0.26],
      [-0.24, 0.24],
      [-0.12, 0],
      [-0.24, -0.24],
      [-0.62, -0.26],
    ].map(([y = 0, z = 0]): Joint => ({ at: inFrame(frame, 0, y * u, z * u), wide: u * 0.09 }));
    addLimb(on.surface, joints, other);
    box(on, frame, [-u * 0.24, -u * 1.2, -u * 0.42], [u * 0.24, -u * 0.52, u * 0.42], main);
    for (const side of [1, -1]) {
      const [a, b] = [side * u * 0.22, side * u * 0.27];
      box(
        on,
        frame,
        [Math.min(a, b), -u * 1.02, -u * 0.09],
        [Math.max(a, b), -u * 0.7, u * 0.09],
        other,
      );
    }
  } else {
    turned(
      on,
      frame,
      [
        [u * 0.12, -u * 0.36],
        [u * 0.12, 0],
      ],
      other,
      { sides: 6 },
    );
    turned(
      on,
      frame,
      [
        [u * 0.66, -u * 1.24],
        [u * 0.66, -u * 0.62],
        [u * 0.26, -u * 0.42],
        [u * 0.26, -u * 0.3],
      ],
      (piece) => (piece === 1 ? other : main),
    );
  }
};

const umbrella: Builder<'umbrella'> = (on, { color, second }) => {
  const { unit: u, head } = on;
  const [main, other] = [paint(color), paint(second)];
  turned(
    on,
    head,
    [
      [u * 0.08, -u * 0.2],
      [u * 0.07, u * 1.7],
    ],
    paint(0x5a4230),
    { sides: 4 },
  );
  const cloth = (_: number, side: number): THREE.Color => (side % 2 ? main : other);
  turned(
    on,
    head,
    [
      [u * 1.6, u * 1.02],
      [u * 1.3, u * 1.36],
      [u * 0.72, u * 1.62],
      [u * 0.06, u * 1.74],
    ],
    cloth,
  );
  // The hem hangs down a little between the ribs, so that it is a shape and no plate.
  turned(
    on,
    head,
    [
      [u * 1.56, u * 0.9],
      [u * 1.6, u * 1.04],
    ],
    cloth,
  );
  turned(
    on,
    head,
    [
      [u * 0.07, u * 1.7],
      [0, u * 1.98],
    ],
    main,
    { sides: 4 },
  );
};

const stilts: Builder<'stilts'> = (on, { color, second }) => {
  const { design, surface, zAt, unit: u } = on;
  const long = Math.max(design.length * 0.42, u * 2.2);
  for (const t of [0.3, 0.68]) {
    const { halfWidth, bottom } = bodySection(design, t);
    for (const side of [1, -1]) {
      const x = side * halfWidth * 0.6;
      const [y, z] = [-bottom * 0.6, zAt(t)];
      const foot = -Math.max(bottom, bodySection(design, design.peak).bottom) - long;
      const ahead = (t < 0.5 ? 1 : -1) * u * 0.3 + side * u * 0.22;
      const place = (share: number): Point => [
        x + side * u * 0.3 * share,
        y + (foot - y) * share,
        z + ahead * share,
      ];
      const thick = u * 0.13;
      const joints = [0, 0.3, 0.42, 0.72, 0.84, 1].map(
        (share): Joint => ({ at: place(share), wide: thick }),
      );
      addLimb(surface, joints, (k) => paint(k % 2 ? second : color));
      const frame: Frame = { at: place(1), up: UP, ahead: AHEAD };
      box(on, frame, [-u * 0.2, -u * 0.14, -u * 0.2], [u * 0.2, 0, u * 0.34], paint(second));
    }
  }
};

const hut: Builder<'hut'> = (on, { wall, roof, light }) => {
  const u = on.unit;
  const back = onBack(on, Math.min(0.5, on.design.peak + 0.05));
  const [walls, tiles] = [paint(wall), paint(roof)];
  const [x, z] = [u * 0.5, u * 0.62];
  box(on, back, [-x, -u * 0.12, -z], [x, u * 0.72, z], walls);
  const p = (px: number, py: number, pz: number): Point => inFrame(back, px * u, py * u, pz * u);
  // The ridge runs across, so that the gable is what one sees from the side.
  const dark = tiles.clone().multiplyScalar(0.75);
  for (const side of [1, -1]) {
    on.surface.triangle(
      p(side * 0.5, 0.72, -0.62),
      p(side * 0.5, 0.72, 0.62),
      p(side * 0.5, 1.28, 0),
      walls,
      [side, 0, 0],
    );
    on.surface.quad(
      p(-0.66, 0.6, side * 0.84),
      p(0.66, 0.6, side * 0.84),
      p(0.66, 1.42, 0),
      p(-0.66, 1.42, 0),
      side > 0 ? tiles : dark,
      [0, 1, side],
    );
    const [a, b] = side > 0 ? [0.5, 0.55] : [-0.55, -0.5];
    box(
      on,
      back,
      [a * u, u * 0.18, -u * 0.18],
      [b * u, u * 0.58, u * 0.18],
      paint(light),
      undefined,
      1,
    );
  }
  box(on, back, [-u * 0.12, u, -u * 0.5], [u * 0.12, u * 1.62, -u * 0.26], dark);
};

const pipes: Builder<'pipes'> = (on, { color, second }) => {
  const u = on.unit;
  const count = 5;
  const [main, rim] = [paint(color), paint(second)];
  for (let i = 0; i < count; i++) {
    const back = onBack(on, 0.26 + i * 0.1);
    const long = u * (1.7 - i * 0.26);
    turned(
      on,
      back,
      [
        [u * 0.17, -u * 0.1],
        [u * 0.17, long],
      ],
      main,
      { sides: 6 },
    );
    turned(
      on,
      back,
      [
        [u * 0.22, long - u * 0.06],
        [u * 0.22, long + u * 0.12],
      ],
      rim,
      { sides: 6 },
    );
  }
};

const streamer: Builder<'streamer'> = (on, { colors }) => {
  const { design, surface, unit: u } = on;
  const from =
    design.length * (-0.5 - Math.min(0.5, design.arms?.length ?? design.tail.length) * 0.6);
  const long = Math.max(design.length * 0.75, u * 4);
  const at = (s: number): Point => [0, Math.sin(s * 7) * u * 0.5, from - s * long];
  const joints = Array.from({ length: 13 }, (_, k): Joint => ({ at: at(k / 12), wide: u * 0.06 }));
  addLimb(surface, joints, paint(0xf4ecd8));
  const bows = 4;
  for (let i = 0; i < bows; i++) {
    const middle = at((i + 1) / bows);
    const ribbon = paint(colors[i % colors.length] ?? 0xffffff);
    for (const side of [1, -1]) {
      addLimb(
        surface,
        [
          { at: middle, wide: u * 0.07 },
          { at: add(middle, [0, side * u * 0.5, 0]), wide: u * 0.26, thick: u * 0.08 },
        ],
        ribbon,
        { across: AHEAD },
      );
    }
  }
};

const twig: Builder<'twig'> = (on, { wood, leaf, fruit }) => {
  const u = on.unit;
  const { surface } = on;
  const back = onBack(on, on.design.peak);
  const bark = paint(wood);
  const branch = (corners: readonly (readonly [number, number, number])[], wide: number): void =>
    addLimb(
      surface,
      corners.map(
        ([x, y, z], k): Joint => ({
          at: inFrame(back, x * u, y * u, z * u),
          wide: u * wide * (1 - k * 0.22),
        }),
      ),
      bark,
    );
  branch(
    [
      [0, -0.1, 0],
      [0.05, 0.6, -0.1],
      [0, 1.15, 0.05],
      [0, 1.6, -0.1],
    ],
    0.14,
  );
  branch(
    [
      [0.02, 0.55, -0.1],
      [0, 0.95, -0.55],
      [0, 1.1, -0.85],
    ],
    0.1,
  );
  branch(
    [
      [0, 0.9, 0],
      [0, 1.2, 0.5],
      [0, 1.15, 0.8],
    ],
    0.09,
  );
  const greens = [paint(leaf), paint(leaf).multiplyScalar(0.76)];
  [
    [0, 1.72, -0.1, 0.36],
    [0, 1.2, -0.95, 0.32],
    [0.12, 1.45, 0.38, 0.28],
    [-0.12, 1.4, -0.42, 0.28],
  ].forEach(([x = 0, y = 0, z = 0, r = 0], i) => {
    turned(
      on,
      back,
      [
        [r * u * 0.5, (y - r * 0.7) * u],
        [r * u, y * u],
        [r * u * 0.4, (y + r * 0.8) * u],
      ],
      greens[i % 2] ?? bark,
      { sides: 6, x: x * u, z: z * u },
    );
  });
  // The one fruit, on the branch over its nose.
  turned(
    on,
    back,
    [
      [u * 0.12, u * 0.56],
      [u * 0.27, u * 0.78],
      [u * 0.12, u * 1.04],
    ],
    paint(fruit),
    { z: u * 0.82 },
  );
};

const BUILDERS: { readonly [Name in WornThing['thing']]: Builder<Name> } = {
  hat,
  candle,
  lantern,
  wound,
  scarf,
  bow,
  block,
  sock,
  bottle,
  shards,
  posy,
  garland,
  key,
  hung,
  umbrella,
  stilts,
  hut,
  pipes,
  streamer,
  twig,
};

/** From this tilt of the head on, in radians, a fish hangs nose up, as a seahorse or a jellyfish does. */
const NOSE_UP = 0.8;

/** Everything a fish wears. `rise` is how far its head is tipped up as it is built. */
export function addWorn(making: Making, things: readonly WornThing[], rise: number): void {
  if (things.length === 0) return;
  const { design, zAt } = making;
  const body = bodySection(design, design.profile ? 0.4 : design.peak);
  const tall = body.top + body.bottom;
  // As large as its body asks for, and neither lost on an eel nor larger than a flatfish.
  const size = Math.min(design.length * 0.2, Math.max(design.length * 0.095, tall * 0.52));
  const t = 0.16;
  const head: Frame =
    rise > NOSE_UP
      ? { at: [0, 0, zAt(0.02)], up: AHEAD, ahead: [0, -1, 0] }
      : { at: [0, bodySection(design, t).top * 0.92, zAt(t)], up: UP, ahead: AHEAD };
  const wearing: Wearing = { ...making, unit: size, head };
  for (const thing of things) {
    // Each builder takes the thing of its own name.
    (BUILDERS[thing.thing] as (on: Wearing, thing: WornThing) => void)(wearing, thing);
  }
}
