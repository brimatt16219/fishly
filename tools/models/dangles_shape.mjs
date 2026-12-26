/**
 * Works out the ground of the Dangles from a few circles, and writes it to
 * `packages/content/src/insides/danglesInsides.json`, which the game and
 * Blender both read. Run it after changing a number: `node tools/models/dangles_shape.mjs`.
 *
 * Everything is thought of as the first camera sees it: metres to the right,
 * and metres up the screen on the ground.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const GAP = 7;
const WIDE = 2.6;
const HEIGHT = 4;
const LOWEST = 4;
const RADII = { first: 15, drippings: 11, askew: 11, sunny: 10, loose: 6 };
/** How many heights up each hangs when nobody has tugged. */
const RESTS = { first: 1, drippings: 0, askew: 0, sunny: 1, loose: 0 };

/** The spot this far from two others, on the side asked for. */
const meet = ([ax, ay], ra, [bx, by], rb, side) => {
  const [dx, dy] = [bx - ax, by - ay];
  const d = Math.hypot(dx, dy);
  const along = (ra * ra - rb * rb + d * d) / (2 * d);
  const up = Math.sqrt(ra * ra - along * along) * side;
  return [ax + (dx * along - dy * up) / d, ay + (dy * along + dx * up) / d];
};
const apart = (a, b) => RADII[a] + RADII[b] + GAP;
const first = [0, -10];
const askew = [0, 23];
const drippings = meet(first, apart('first', 'drippings'), askew, apart('askew', 'drippings'), 1);
const sunny = meet(first, apart('first', 'sunny'), askew, apart('askew', 'sunny'), -1);
const loose = meet(first, apart('first', 'loose'), drippings, apart('drippings', 'loose'), 1);
const MIDDLES = { first, drippings, askew, sunny, loose };

const round = (n) => Math.round(n * 100) / 100;
/** From what the camera sees to the ground. */
const world = ([right, away]) => [
  round((right - away) * Math.SQRT1_2),
  round((-right - away) * Math.SQRT1_2),
];
const angleTo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const out = ([x, y], angle, far) => [x + Math.cos(angle) * far, y + Math.sin(angle) * far];
const spot = (id, right, away) => world([MIDDLES[id][0] + right, MIDDLES[id][1] + away]);
const oneTurn = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const BRIDGES = [
  { a: 'first', b: 'loose', stair: true },
  { a: 'first', b: 'drippings' },
  { a: 'first', b: 'sunny' },
  { a: 'drippings', b: 'loose' },
  { a: 'askew', b: 'drippings' },
  { a: 'askew', b: 'sunny' },
];
/** The landing stage hangs on First Bite's near side, and the jetty on that of the Loose End. */
const LANDINGS = {
  first: { angle: -Math.PI / 2, long: 7, wide: 6 },
  loose: { angle: -Math.PI / 2, long: 6, wide: WIDE },
};

const gates = Object.fromEntries(Object.keys(RADII).map((id) => [id, []]));
for (const { a, b } of BRIDGES) {
  gates[a].push(angleTo(MIDDLES[a], MIDDLES[b]));
  gates[b].push(angleTo(MIDDLES[b], MIDDLES[a]));
}
for (const [id, { angle }] of Object.entries(LANDINGS)) gates[id].push(angle);

/** The two corners of a gate, the one that comes first going round before the other. */
const gate = (id, angle) => {
  const middle = out(MIDDLES[id], angle, RADII[id]);
  return [-1, 1].map((side) => out(middle, angle + Math.PI / 2, (side * WIDE) / 2));
};
const outline = (id) => {
  const radius = RADII[id];
  const corners = [];
  const count = radius > 8 ? 26 : 16;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI;
    if (gates[id].some((at) => Math.abs(oneTurn(at - angle)) < (WIDE / 2 + 0.9) / radius)) continue;
    const wobble = Math.sin(i * 2.3 + radius) * 0.35 + Math.sin(i * 5.1) * 0.2;
    corners.push({ angle, at: out(MIDDLES[id], angle, radius + wobble) });
  }
  for (const at of gates[id]) {
    const [one, two] = gate(id, at);
    corners.push({ angle: oneTurn(at - 0.01), at: one }, { angle: oneTurn(at + 0.01), at: two });
  }
  return corners.sort((p, q) => p.angle - q.angle).map(({ at }) => world(at));
};

const isles = Object.fromEntries(
  Object.keys(RADII).map((id) => {
    const middle = world(MIDDLES[id]);
    const y = LOWEST + RESTS[id] * HEIGHT;
    return [id, { rest: RESTS[id], y, middle, radius: RADII[id], outline: outline(id) }];
  }),
);

const bridges = BRIDGES.map(({ a, b, stair }) => {
  const angle = angleTo(MIDDLES[a], MIDDLES[b]);
  const [a1, a2] = gate(a, angle).map(world);
  const [b2, b1] = gate(b, angle + Math.PI).map(world);
  const [x, z] = world(out(MIDDLES[a], angle, RADII[a] + GAP / 2));
  const [dx, dz] = [b1[0] - a1[0], b1[1] - a1[1]];
  const turn = round((Math.atan2(dx, dz) * 180) / Math.PI);
  const ends = [
    [a1, a2],
    [b1, b2],
  ];
  const sides = [
    [a1, b1],
    [a2, b2],
  ];
  return { id: `${a}-${b}`, a, b, ...(stair && { stair }), x, z, turn, ends, sides };
});

const landings = Object.fromEntries(
  Object.entries(LANDINGS).map(([id, { angle, long, wide }]) => {
    const [p, q] = gate(id, angle);
    const far = out(MIDDLES[id], angle, RADII[id] + long);
    const near = out(MIDDLES[id], angle, RADII[id] + (wide > WIDE ? 0.6 : 0));
    const corner = (at, side) => out(at, angle + Math.PI / 2, (side * wide) / 2);
    const [x, z] = world(out(MIDDLES[id], angle, RADII[id] + long / 2));
    const [ox, oz] = [world(far)[0] - world(near)[0], world(far)[1] - world(near)[1]];
    const turn = round((Math.atan2(ox, oz) * 180) / Math.PI);
    // A rail all the way round it, from one post of the gate to the other.
    const rail = [p, corner(near, -1), corner(far, -1), corner(far, 1), corner(near, 1), q];
    return [id, { x, z, turn, long, wide, rail: rail.map(world) }];
  }),
);

/** Water runs off one isle into the pond of another: which, and on which side of the way between them. */
const FALLS = [
  { from: 'sunny', to: 'askew', side: 1 },
  { from: 'askew', to: 'drippings', side: 1 },
  { from: 'askew', to: 'sunny', side: -1 },
  { from: 'drippings', to: 'first', side: 1 },
  { from: 'sunny', to: 'first', side: -1 },
];
const PONDS = {
  askew: [2.6, -4.6, 3.5, 3],
  drippings: [3.2, 4.6, 3.4, 3],
  sunny: [-3.6, 2.6, 3.4, 3],
  first: [0, 8.6, 6.6, 2.9],
};
const pools = Object.fromEntries(
  Object.entries(PONDS).map(([id, [right, away, wide, deep]]) => {
    const line = Array.from({ length: 14 }, (_, i) => {
      const angle = ((i + 0.5) / 14) * Math.PI * 2;
      const wobble = 1 + Math.sin(i * 2.7) * 0.05;
      return spot(
        id,
        right + Math.cos(angle) * wide * wobble,
        away + Math.sin(angle) * deep * wobble,
      );
    });
    return [id, { y: LOWEST + RESTS[id] * HEIGHT - 0.25, outline: line }];
  }),
);
// Round the end of the jetty there is nothing but cloud.
const CLOUD = [
  [-9, -7.2],
  [-1.36, -6.6],
  // The shore of it goes round the jetty: across it, it would be a wall that nobody sees.
  [-1.36, -12.04],
  [1.36, -12.04],
  [1.36, -6.6],
  [9, -7.2],
  [11, -13],
  [7, -20],
  [0, -22],
  [-7, -20],
  [-11, -13],
];
pools.loose = { y: LOWEST - 1.2, outline: CLOUD.map(([r, a]) => spot('loose', r, a)) };

const falls = FALLS.map(({ from, to, side }) => {
  const towards = angleTo(MIDDLES[from], MIDDLES[to]);
  const [right, away, wide] = PONDS[to];
  const pond = [MIDDLES[to][0] + right, MIDDLES[to][1] + away];
  const angle = towards + side * 0.42;
  const start = out(MIDDLES[from], angle, RADII[from] + 2.6);
  const foot = out(MIDDLES[from], angle, RADII[from] - 0.2);
  // The wide pond is met at the end that is nearer.
  const end = [pond[0] + (to === 'first' ? Math.sign(start[0]) * (wide - 2.2) : 0), pond[1]];
  const [x, z] = world(start);
  const [fx, fz] = world(foot);
  const turn = round((Math.atan2(x - fx, z - fz) * 180) / Math.PI);
  return { from, to, x, z, foot: [fx, fz], turn, into: world(end) };
});

/** What else stands somewhere that the rules and the models have to know. */
const spots = {
  post: {
    drippings: spot('drippings', -4.6, -2.6),
    askew: spot('askew', -5.2, 1.4),
    sunny: spot('sunny', 4.2, -2.6),
  },
  rope: {
    drippings: spot('drippings', -6.4, 4.6),
    askew: spot('askew', 6.4, 5),
    sunny: spot('sunny', 5.6, 4.4),
  },
};

const ring = (count, reach, turn) =>
  Array.from({ length: count }, (_, i) => {
    const angle = turn * ((i + 0.5) / count) * Math.PI * 2;
    return [round(Math.sin(angle) * reach), round(Math.cos(angle) * reach)];
  });
const pick = (keys) =>
  Object.fromEntries(Object.entries(isles).map(([id, one]) => [id, keys(one)]));

const shape = {
  height: HEIGHT,
  heights: 2,
  lowest: LOWEST,
  bridge: WIDE,
  gap: GAP,
  rooms: {
    'dangles-isles': {
      floor: LOWEST,
      wall: 0,
      shell: ring(16, 60, -1),
      isles: pick(({ y, outline: line }) => ({ y, outline: line })),
      pools,
    },
    'dangles-bobber': { floor: 1, wall: 3.6, shell: ring(12, 4.4, -1) },
    // Within the hook of First Bite, and a house of Askew that lies on its side, with a window for a floor.
    'dangles-hook': { floor: 1, wall: 5.2, shell: ring(10, 5.2, -1) },
    'dangles-aslant': {
      floor: 1,
      wall: 3.4,
      shell: [
        [-4.6, -3.6],
        [4.6, -3.6],
        [4.6, 3.6],
        [-4.6, 3.6],
      ],
      pools: {
        window: {
          y: 0.82,
          outline: ring(10, 1.5, 1).map(([x, z]) => [round(x + 1.9), round(z - 0.4)]),
        },
      },
    },
  },
  isles: pick(({ rest, middle: [x, z], radius }) => ({ rest, x, z, radius })),
  bridges,
  landings,
  falls,
  spots,
};
const file = fileURLToPath(
  new URL('../../packages/content/src/insides/danglesInsides.json', import.meta.url),
);
writeFileSync(file, `${JSON.stringify(shape, null, 2)}\n`);
