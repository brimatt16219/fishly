import { attribute, uniform, vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { faceted, ToonMaterial } from '../render/toon';

type FloatNode = THREE.Node<'float'>;

/** One billow: its middle, how far it goes to the side and up, and how fine its facets are. */
interface Billow {
  x: number;
  y: number;
  z: number;
  wide: number;
  high: number;
  detail: 1 | 2;
}

/** Where the underside lies, in metres from the middle of the cloud: flat, but for a little sag. */
const UNDER = -7;
/** The arms that wind round the peak, and how many billows each of them has. */
const ARMS = 3;
const ALONG = 11;
/** The colours from the underside to the tops, and the share of light and height at which each begins. */
const TONES = [
  [0, new THREE.Color(PALETTE.finViolet).lerp(new THREE.Color(PALETTE.stormSlateDeep), 0.88)],
  [0.3, new THREE.Color(PALETTE.finViolet).lerp(new THREE.Color(PALETTE.stormSlateDeep), 0.6)],
  [0.5, new THREE.Color(PALETTE.finViolet).lerp(new THREE.Color(PALETTE.slateViolet), 0.35)],
  [0.7, new THREE.Color(PALETTE.slateViolet)],
  [0.86, new THREE.Color(PALETTE.snowViolet).lerp(new THREE.Color(PALETTE.slateViolet), 0.35)],
  [0.97, new THREE.Color(PALETTE.snowViolet)],
] as const;

/** The storm over Old Flint: one mass of billows cut into one another, as one mesh, that a stroke lights from within. */
export class StormCloud {
  readonly mesh: THREE.Mesh;
  /** How bright it is within, 0 to 1. */
  private readonly within = uniform(0);

  constructor() {
    const material = new ToonMaterial({ vertexColors: true, fog: false });
    const share = attribute('lit', 'float') as unknown as FloatNode;
    const glow = attribute('glow', 'float') as unknown as FloatNode;
    material.emissiveNode = uniform(new THREE.Color(PALETTE.paneViolet))
      .mul(share.mul(this.within))
      .add(uniform(new THREE.Color(PALETTE.lavaOrange)).mul(glow))
      .add(vertexColor().rgb.mul(0.16));
    this.mesh = new THREE.Mesh(cloudShape(), material);
    this.mesh.name = 'storm cloud';
  }

  light(share: number): void {
    this.within.value = share;
  }
}

/** A number from 0 to 1 that is always the same for the same billow. */
const dice = (i: number, k: number): number => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** The heart of it, the arms that wind out of it, smaller ones that grow out of those, and torn shreds beside it. */
function billows(): Billow[] {
  const large: Billow[] = [
    { x: 0, y: 2, z: 0, wide: 28, high: 12, detail: 2 },
    { x: -9, y: 8, z: 5, wide: 17, high: 10, detail: 2 },
    { x: 10, y: 9, z: -5, wide: 14, high: 11, detail: 2 },
  ];
  for (let arm = 0; arm < ARMS; arm++) {
    for (let i = 0; i < ALONG; i++) {
      const t = i / (ALONG - 1);
      const turn = (arm / ARMS) * Math.PI * 2 + t * 2.5;
      const out = 17 + t * (25 + arm * 4);
      const wide = (15 - 8.5 * t) * (0.85 + 0.35 * dice(i, arm));
      large.push({
        x: Math.sin(turn) * out,
        y: 1.5 - 5 * t + 3 * dice(i, arm + 4),
        z: Math.cos(turn) * out,
        wide,
        high: wide * (0.72 - 0.25 * t),
        detail: wide > 10 ? 2 : 1,
      });
    }
  }
  const all = [...large];
  large.forEach((from, i) => {
    const many = from.wide > 13 ? 7 : from.wide > 8 ? 4 : 2;
    for (let k = 0; k < many; k++) {
      const turn = ((k + dice(i, k)) / many) * Math.PI * 2;
      const lift = 0.15 + 0.7 * dice(i, k + 20);
      const wide = from.wide * (0.24 + 0.3 * dice(i, k + 40));
      const out = Math.sqrt(1 - lift * lift) * 0.92;
      all.push({
        x: from.x + Math.sin(turn) * from.wide * out,
        y: from.y + from.high * lift * 0.92,
        z: from.z + Math.cos(turn) * from.wide * out,
        wide,
        high: wide * 0.82,
        detail: 1,
      });
    }
  });
  return all;
}

/** Long and thin, and in pieces: what the wind has torn from it. */
const SHREDS: readonly Billow[] = [
  [-66, -5, 26],
  [58, 1, -38],
  [30, -8, 64],
].flatMap(([x = 0, y = 0, z = 0], s) =>
  [0, 1, 2, 3, 4, 5].map((k) => ({
    // They lie across the way out, as the arms do.
    x: x + (z / 70) * (k - 2.5) * 5 + dice(k, s) * 1.5,
    y: y + dice(k, s + 3) * 1.2,
    z: z - (x / 70) * (k - 2.5) * 5 + dice(k, s + 6) * 1.5,
    wide: [1.6, 3.4, 4.4, 3.1, 3.8, 1.9][k] ?? 3,
    high: [0.6, 1.1, 1.4, 1, 1.2, 0.6][k] ?? 1,
    detail: 1 as const,
  })),
);

/** What shows of every billow, and on every corner its colour, how much light comes through there, and the crater's. */
function cloudShape(): THREE.BufferGeometry {
  const balls = {
    1: faceted(new THREE.IcosahedronGeometry(1, 1)).getAttribute('position'),
    2: faceted(new THREE.IcosahedronGeometry(1, 3)).getAttribute('position'),
  };
  const mass = billows();
  const positions: number[] = [];
  const colors: number[] = [];
  const lit: number[] = [];
  const glow: number[] = [];
  const isWithin = ([x, y, z]: readonly number[], own: Billow): boolean =>
    mass.some(
      (one) =>
        one !== own &&
        (((x ?? 0) - one.x) / one.wide) ** 2 +
          (((y ?? 0) - one.y) / one.high) ** 2 +
          (((z ?? 0) - one.z) / one.wide) ** 2 <
          0.97,
    );
  for (const billow of [...mass, ...SHREDS]) {
    const isShred = SHREDS.includes(billow);
    const ball = balls[billow.detail];
    for (let k = 0; k < ball.count; k += 3) {
      const corners = [k, k + 1, k + 2].map((c) => {
        const x = billow.x + ball.getX(c) * billow.wide;
        const z = billow.z + ball.getZ(c) * billow.wide;
        const under = UNDER + Math.sin(x * 0.19) * 0.7 + Math.cos(z * 0.23) * 0.7;
        const y = billow.y + ball.getY(c) * billow.high;
        return [x, isShred ? y : Math.max(y, under), z] as const;
      });
      // What lies wholly in another is never seen.
      if (
        !isShred &&
        corners.every((corner) => corner[1] > UNDER + 1.5 && isWithin(corner, billow))
      )
        continue;
      const middle = [0, 1, 2].map((a) => corners.reduce((sum, c) => sum + (c[a] ?? 0), 0) / 3);
      const [x = 0, y = 0, z = 0] = middle;
      const up = (ball.getY(k) + ball.getY(k + 1) + ball.getY(k + 2)) / 3;
      const height = (y - UNDER) / 30;
      const light = isShred ? 0.36 + up * 0.2 : height * 0.82 + up * 0.3 - 0.06;
      const [, paint] = TONES.filter(([from]) => light >= from).at(-1) ?? TONES[0];
      const out = Math.hypot(x, z);
      const low = Math.max(0, 1 - (y - UNDER) / 10);
      for (const corner of corners) {
        positions.push(...corner);
        colors.push(paint.r, paint.g, paint.b);
        lit.push((0.25 + 0.6 * low) * Math.max(0.12, 1.15 - out / 52));
        glow.push(isShred ? 0 : low ** 1.4 * Math.max(0, 1 - out / 58) * 0.34);
      }
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  shape.setAttribute('lit', new THREE.Float32BufferAttribute(lit, 1));
  shape.setAttribute('glow', new THREE.Float32BufferAttribute(glow, 1));
  shape.computeVertexNormals();
  return shape;
}
