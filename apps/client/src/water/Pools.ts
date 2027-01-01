import type { Fall, Pool } from '@fishly/content/lanternquay';
import {
  abs,
  attribute,
  float,
  floor,
  fract,
  length,
  max,
  mix,
  mx_noise_float,
  positionWorld,
  sin,
  step,
  uniform,
  uniformArray,
  uv,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { ToonMaterial } from '../render/toon';
import { duskSheet } from './DuskPools';
import { glowMaterial } from './GlowPool';
import { heatOf, lavaMaterial } from './Lava';
import { measureStreamSlowly, streamMaterial } from './Stream';
import { RIPPLE_SECONDS, RIPPLE_SPEED } from './Water';

/**
 * Water that lies above the sea: pools on the land, and the falls between
 * them. The bed of a pool is painted in bands of depth by its model, so what
 * is drawn here is only what moves: foam along the rim, rings where a fall
 * lands, light drifting over it and glints. Every pixel of it is whole or not
 * drawn at all, so nothing has to be blended or sorted, and it costs the same
 * few triangles on every quality level.
 */

const FOAM = 0xfffdf2;
const LIGHT = 0xd3f5e6;
const COLD_FALL = { body: 0x9cbcd4, streak: 0xd4e6f4 } as const;
const FALL_COLORS = { body: 0x7fd9d0, streak: 0xc9f2e0, foam: 0xfffdf2 } as const;
/** The most falls whose landing is seen at once. */
const MOST_LANDINGS = 12;
/** The longest side of a piece of a pool's surface, in metres. */
const PIECE = 0.9;
/** Lava lies in far wider sheets, and has no fine foam along its shore. */
const LAVA_PIECE = 1.7;
/** How many pieces a fall's sheet is cut into, so that it can bend as it drops. */
const FALL_PIECES = 6;
/** A cold fall higher than this is blown apart on its way, and how round the lip is that it comes over, in metres. */
const TALL = 14;
const LIP = 1.5;

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;

const colour = (hex: number): Vec3Node => {
  const { r, g, b } = new THREE.Color(hex);
  return vec3(r, g, b);
};

/** The clock every pool and fall runs by. Set it once a frame. */
const seconds = uniform(0);
export function runPools(time: number): void {
  seconds.value = time;
}

/** The most rings from bobbers and splashes drawn at once: x, z and when each began. */
const MOST_RIPPLES = 6;
const ripples = uniformArray(
  Array.from({ length: MOST_RIPPLES }, () => new THREE.Vector3(0, 0, -1000)),
);
let nextRipple = 0;

/** Starts a ring spreading over a pool, as `Water.addRipple` does over the sea. */
export function ripplePool(x: number, z: number): void {
  (ripples.array[nextRipple] as THREE.Vector3).set(x, z, seconds.value);
  nextRipple = (nextRipple + 1) % MOST_RIPPLES;
}

/** Shared by every place: made once, when the first pool is built. */
let materials: { pool: ToonMaterial; fall: ToonMaterial } | undefined;
/** Water that runs, made when the first stream is. */
let running: ToonMaterial | undefined;
/** Where falls land: x, z, and half the width of the fall. Unused ones lie far off. */
const landings = uniformArray(
  Array.from({ length: MOST_LANDINGS }, () => new THREE.Vector3(1e5, 1e5, 0)),
);

/** Has the falls nearest a spot throw their rings, of all those that stand now. */
export function landFalls(falls: readonly Fall[], x: number, z: number): void {
  const nearest =
    falls.length <= MOST_LANDINGS
      ? falls
      : [...falls].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
  landings.array.forEach((landing, index) => {
    const fall = index < MOST_LANDINGS ? nearest[index] : undefined;
    if (fall) {
      const turn = ((fall.turn ?? 0) * Math.PI) / 180;
      const [x, z] = [fall.x + Math.sin(turn) * fall.out, fall.z + Math.cos(turn) * fall.out];
      (landing as THREE.Vector3).set(x, z, fall.width / 2);
    } else (landing as THREE.Vector3).set(1e5, 1e5, 0);
  });
}

/** The clock of pools and falls, for whoever draws moving water of their own. */
export const poolSeconds = seconds as unknown as FloatNode;

/** The rings that spread from bobbers and splashes. */
export function rippleRings(): FloatNode {
  let ring: FloatNode = float(0);
  for (let i = 0; i < MOST_RIPPLES; i++) {
    const ripple = ripples.element(i) as unknown as Vec3Node;
    const age = seconds.sub(ripple.z);
    const alive = step(0, age).mul(step(age, RIPPLE_SECONDS));
    const width = float(0.08).mul(float(1).sub(age.div(RIPPLE_SECONDS)));
    const off = abs(length(positionWorld.xz.sub(ripple.xy)).sub(age.mul(RIPPLE_SPEED)));
    ring = ring.max(step(off, width).mul(alive));
  }
  return ring;
}

function poolMaterial(): ToonMaterial {
  const material = new ToonMaterial();
  const xz = positionWorld.xz;
  const t = seconds;
  // How far a spot is from the rim, in metres, carried by the corners.
  const inward = attribute('inward', 'float') as unknown as FloatNode;
  const drift = mx_noise_float(vec3(xz.mul(1.1), t.mul(0.25)));
  const rim = step(inward, float(0.07).add(drift.mul(0.07)));
  // Rings running out from each fall, and churned water right under it.
  let ring: FloatNode = float(0);
  let churn: FloatNode = float(0);
  for (let i = 0; i < MOST_LANDINGS; i++) {
    const landing = landings.element(i) as unknown as Vec3Node;
    const from = xz.sub(landing.xy);
    const away = length(vec2(max(abs(from.x).sub(landing.z), 0), from.y));
    const wave = fract(away.mul(1.25).sub(t.mul(0.55)).add(drift.mul(0.25)));
    ring = ring.max(step(wave, 0.12).mul(step(away, 1.9)).mul(step(0.35, away)));
    churn = churn.max(step(away, float(0.3).add(drift.mul(0.22))));
  }
  ring = ring.max(rippleRings());
  const patch = step(
    0.3,
    mx_noise_float(vec3(xz.mul(vec2(0.55, 1.3)).add(t.mul(0.16)), t.mul(0.1))),
  );
  const glint = step(
    0.6,
    mx_noise_float(vec3(xz.mul(vec2(1.9, 3.4)).add(t.mul(vec2(0.4, 0.7))), t.mul(0.6))),
  ).mul(patch);
  // Drifting light is a scatter of small bars, not a wash, so the bed shows between.
  const bars = step(fract(xz.y.mul(4).add(floor(xz.x.mul(1.5)).mul(0.37))), 0.34).mul(patch);
  const foam = rim.max(ring).max(churn).max(glint);
  material.colorNode = mix(colour(LIGHT), colour(FOAM), foam);
  material.opacityNode = foam.max(bars);
  material.alphaTest = 0.5;
  return material;
}

/** Falling water. With `amount`, from 0 to 1, only so many of its strands are there: a fall that comes and goes. */
export function fallMaterial(
  amount?: FloatNode,
  colours: Record<keyof typeof FALL_COLORS, number> = FALL_COLORS,
): ToonMaterial {
  const material = new ToonMaterial({ side: THREE.DoubleSide });
  // Across the sheet in metres, and how far it has dropped.
  const across = uv().x;
  const down = uv().y;
  const edge = attribute('edge', 'float') as unknown as FloatNode;
  const kind = attribute('cold', 'float') as unknown as FloatNode;
  const cold = kind.min(1);
  // From high up it comes over the lip in strands, and is blown apart before it is down.
  const tall = step(1.5, kind);
  const share = attribute('share', 'float') as unknown as FloatNode;
  const t = seconds;
  // Streaks as wide as two game pixels, each falling at its own pace.
  const strand = floor(across.mul(8));
  const chance = fract(sin(strand.mul(12.9898)).mul(43758.5453));
  const fallen = down.sub(t.mul(chance.mul(1.4).add(2.6)));
  const streak = step(fract(fallen.mul(0.55).add(chance.mul(7))), 0.42);
  const bright = step(fract(fallen.mul(0.8).add(chance.mul(3.3))), 0.16);
  // It breaks white at the lip and near the bottom.
  const lip = step(down, float(0.12));
  const foot = step(float(0.82), share).mul(step(0.35, fract(fallen.mul(1.7).add(chance))));
  const white = bright.max(lip).max(foot);
  material.colorNode = mix(
    mix(
      mix(colour(colours.body), colour(COLD_FALL.body), cold),
      mix(colour(colours.streak), colour(COLD_FALL.streak), cold),
      streak,
    ),
    colour(colours.foam),
    white,
  );
  // Its sides are ragged, and wander as it falls.
  const ragged = step(
    sin(fallen.mul(4).add(chance.mul(5)))
      .mul(0.07)
      .add(0.09),
    edge,
  );
  const begins = step(fract(chance.mul(29.7)).mul(0.9), down);
  const thins = share.sub(0.3).max(0).mul(1.15);
  const drops = step(
    thins.mul(fract(chance.mul(41.3)).mul(0.7).add(0.65)),
    fract(fallen.mul(0.31).add(chance.mul(9))),
  );
  const whole = ragged.mul(mix(float(1), begins.mul(drops), tall));
  const strands = amount && step(fract(chance.mul(17.3)), amount).mul(step(0.004, amount));
  material.opacityNode = strands ? whole.mul(strands) : whole;
  material.alphaTest = 0.5;
  return material;
}

type Edge = readonly [from: Pool['outline'][number], to: Pool['outline'][number]];
const edgesOf = ({ outline }: Pool): Edge[] =>
  outline.map((from, index) => [from, outline[(index + 1) % outline.length] ?? from]);

/**
 * The edges of a pool that are a shore: all of them, but for those where it
 * runs into another pool of the same liquid beside it, or round an isle in it.
 */
export function shoreOf(pool: Pool, others: readonly Pool[]): Edge[] {
  const beside = others.filter((other) => other !== pool && other.liquid === pool.liquid);
  const met = beside.flatMap(edgesOf);
  const same = ([ax, az]: Edge[0], [bx, bz]: Edge[0]): boolean =>
    Math.hypot(ax - bx, az - bz) < 1e-6;
  const own = edgesOf(pool);
  return own.filter(
    ([a, b]) =>
      !met.some(([c, d]) => (same(a, c) && same(b, d)) || (same(a, d) && same(b, c))) &&
      // The way over to an isle in it and back again is no shore.
      !own.some(([c, d]) => same(a, d) && same(b, c)),
  );
}

/** Metres from a spot to the nearest of some edges. */
function toRim(edges: readonly Edge[], x: number, z: number): number {
  let nearest = Number.POSITIVE_INFINITY;
  edges.forEach(([[ax, az], [bx, bz]]) => {
    const dx = bx - ax;
    const dz = bz - az;
    const along = dx * dx + dz * dz || 1;
    const share = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / along));
    nearest = Math.min(nearest, Math.hypot(ax + dx * share - x, az + dz * share - z));
  });
  return nearest;
}

/** Corners of a pool measured before the frame goes on. */
const CORNERS_A_STEP = 600;
type Spot = readonly [number, number];

/**
 * The surface of a pool, cut into small pieces whose corners know how far they
 * are from the rim. A plain cut of the outline would not do: all its corners
 * lie on the rim.
 */
export function poolShape(pool: Pool, others: readonly Pool[] = []): THREE.BufferGeometry {
  const steps = poolShapeSlowly(pool, others);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/** The same, some corners at a time: a wide water takes a tenth of a second at once. */
function* poolShapeSlowly(
  pool: Pool,
  others: readonly Pool[],
): Generator<void, THREE.BufferGeometry> {
  const { outline, y } = pool;
  const shore = shoreOf(pool, others);
  const piece = pool.liquid === 'lava' ? LAVA_PIECE : PIECE;
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z)));
  const flat = new THREE.ShapeGeometry(shape);
  const corners = flat.getAttribute('position');
  const index = flat.getIndex();
  const positions: number[] = [];
  const inward: number[] = [];
  // Pieces share their corners, so each is measured once.
  const measured = new Map<string, number>();
  const spots: Spot[] = [];
  const measure = ([x, z]: Spot): void => {
    const key = `${x},${z}`;
    const far = measured.get(key) ?? toRim(shore, x, z);
    measured.set(key, far);
    positions.push(x, y, z);
    inward.push(far);
  };
  const between = (a: Spot, b: Spot): Spot => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const cut = (a: Spot, b: Spot, c: Spot): void => {
    const sides = [
      [a, b],
      [b, c],
      [c, a],
    ].map(([p, q]) => (p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 0));
    const longest = Math.max(...sides);
    if (longest > piece) {
      // Across the longest side, so that slivers become small and even.
      if (longest === sides[0]) {
        const middle = between(a, b);
        cut(a, middle, c);
        cut(middle, b, c);
      } else if (longest === sides[1]) {
        const middle = between(b, c);
        cut(a, b, middle);
        cut(a, middle, c);
      } else {
        const middle = between(c, a);
        cut(a, b, middle);
        cut(middle, b, c);
      }
      return;
    }
    // Facing up, whichever way the outline goes round.
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    spots.push(a, up ? b : c, up ? c : b);
  };
  const spot = (i: number): Spot => {
    const at = index ? index.getX(i) : i;
    return [corners.getX(at), corners.getY(at)];
  };
  const count = index ? index.count : corners.count;
  for (let i = 0; i < count; i += 3) cut(spot(i), spot(i + 1), spot(i + 2));
  flat.dispose();
  for (const [i, one] of spots.entries()) {
    measure(one);
    if (i % CORNERS_A_STEP === CORNERS_A_STEP - 1) yield;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('inward', new THREE.Float32BufferAttribute(inward, 1));
  geometry.computeVertexNormals();
  return geometry;
}

/** Every fall of a place as one shape: sheets that bow outward as they drop. */
export function fallShape(falls: readonly Fall[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const edges: number[] = [];
  const shares: number[] = [];
  const colds: number[] = [];
  const indices: number[] = [];
  for (const { x, z, out, from, to, width, cold, turn = 0 } of falls) {
    const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
    const start = positions.length / 3;
    const isTall = cold === true && from - to > TALL;
    const pieces = isTall ? FALL_PIECES * 2 : FALL_PIECES;
    for (let i = 0; i <= pieces; i++) {
      // Of a tall one the most pieces lie at the lip, which it comes over in a round bend.
      const share = isTall ? (i / pieces) ** 2.2 : i / pieces;
      // Thrown water: as far out as the square root of how far it has dropped.
      const y = from + (to - from) * share;
      const bend = Math.min(1, (share * (from - to)) / LIP);
      const far =
        out * Math.sqrt(share) - (isTall ? LIP * (1 - Math.sqrt(1 - (1 - bend) ** 2)) : 0);
      for (const [side, edge] of [
        [-0.5, 0],
        [0, width / 2],
        [0.5, 0],
      ] as const) {
        const aside = side * width;
        positions.push(x + aside * cos + far * sin, y, z - aside * sin + far * cos);
        uvs.push((side + 0.5) * width + x, (from - to) * share);
        edges.push(edge);
        shares.push(share);
        colds.push(isTall ? 2 : cold ? 1 : 0);
      }
      if (i === pieces) continue;
      const row = start + i * 3;
      for (const k of [0, 1]) {
        indices.push(row + k, row + k + 3, row + k + 1, row + k + 1, row + k + 3, row + k + 4);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('edge', new THREE.Float32BufferAttribute(edges, 1));
  geometry.setAttribute('cold', new THREE.Float32BufferAttribute(colds, 1));
  geometry.setAttribute('share', new THREE.Float32BufferAttribute(shares, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** The lava is as hot as it was so near the throat, and has its thickest crust so far from it. */
const CRUST = { from: 2, to: 9, least: 0.42 } as const;

/** Lava that lies away from the throat it came out of has cooled: wide plates, and thin cracks. */
function crustOver(
  pool: Pool,
  pools: readonly Pool[],
  corners: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
  heat: Float32Array,
): void {
  if (pool.habitat !== 'slowfire') return;
  const throats = pools.filter(({ habitat }) => habitat === 'throat').flatMap(edgesOf);
  if (throats.length === 0) return;
  for (let i = 0; i < heat.length; i++) {
    const far = toRim(throats, corners.getX(i), corners.getZ(i));
    const share = Math.max(0, Math.min(1, (far - CRUST.from) / (CRUST.to - CRUST.from)));
    heat[i] = (heat[i] ?? 1) * (1 - share * (1 - CRUST.least));
  }
}

/** The pools and falls of a place, to put in its group, one pool to each step. */
export function* buildPools(
  pools: readonly Pool[],
  falls: readonly Fall[],
): Generator<void, THREE.Group> {
  materials ??= { pool: poolMaterial(), fall: fallMaterial() };
  const group = new THREE.Group();
  group.name = 'pools';
  for (const pool of pools) {
    const shape = yield* poolShapeSlowly(pool, pools);
    if (pool.liquid === 'lava') {
      const corners = shape.getAttribute('position').count;
      const heat = new Float32Array(corners).fill(heatOf(pool));
      crustOver(pool, pools, shape.getAttribute('position'), heat);
      shape.setAttribute('heat', new THREE.BufferAttribute(heat, 1));
      group.add(new THREE.Mesh(shape, lavaMaterial()));
      yield;
      continue;
    }
    if (pool.glow) {
      const surface = glowMaterial(pool, seconds as unknown as FloatNode, rippleRings());
      group.add(new THREE.Mesh(shape, surface));
      yield;
      continue;
    }
    if (pool.flow) {
      yield* measureStreamSlowly(shape, pool);
      running ??= streamMaterial(seconds as unknown as FloatNode, rippleRings());
    }
    const mesh = new THREE.Mesh(shape, pool.flow && running ? running : materials.pool);
    mesh.receiveShadow = true;
    group.add(mesh);
    if (pool.dusk) group.add(duskSheet(shape, pool.dusk, seconds as unknown as FloatNode));
    yield;
  }
  if (falls.length > 0) {
    const mesh = new THREE.Mesh(fallShape(falls), materials.fall);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
