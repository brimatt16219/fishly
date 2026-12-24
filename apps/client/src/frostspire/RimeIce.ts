import { type Corner, FROST } from '@fishly/content';
import { IceGrid } from '@fishly/shared';
import {
  abs,
  float,
  floor,
  fract,
  length,
  mix,
  mx_noise_float,
  positionWorld,
  sin,
  step,
  texture,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { faceted, ToonMaterial } from '../render/toon';

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;
type Vec3Node = THREE.Node<'vec3'>;

/** Pixels of what lies under the middle of the lake, and metres across it. */
const UNDER = { size: 96, wide: 24 } as const;

const chance = (at: Vec2Node, salt: number): FloatNode =>
  fract(sin(at.x.mul(12.9898).add(at.y.mul(78.233)).add(salt)).mul(43758.5453));
/** A roll for each hand's breadth of the ice, which breaks up an edge and stays where it is as the camera goes by. */
const grainAt = (xz: Vec2Node): FloatNode => chance(floor(xz.mul(9)), 2.2);

const color = (hex: number): THREE.UniformNode<'color', THREE.Color> =>
  uniform(new THREE.Color(hex)) as unknown as THREE.UniformNode<'color', THREE.Color>;

/**
 * The ice of the Rime Lake: snow, and wherever a sleeve has been, glass. What
 * is clear is a small picture with one point for each square, so rubbing is
 * honest pixel art, and its edge is broken up by a pattern of dots. Under the
 * middle lies something that nobody has seen all of.
 */
export class RimeIce {
  readonly mesh: THREE.Mesh;
  readonly grid = new IceGrid(FROST);
  private readonly data: Uint8Array;
  private readonly picture: THREE.DataTexture;
  /** How clear each square is meant to be, 0 or 1; what is drawn goes there in steps. */
  private readonly aims: Uint8Array;
  private readonly busy = new Set<number>();
  /** Under the lantern's lights the snow lets everything through, by this share. */
  private readonly lit = uniform(0);
  private readonly dark = uniform(0);
  private readonly seconds = uniform(0);
  private waited = 0;
  /** How much of what lies under the middle is there: it goes when it wakes. */
  private readonly lies = uniform(1);

  constructor() {
    const { grid } = this;
    this.data = new Uint8Array(grid.columns * grid.rows * 4);
    this.aims = new Uint8Array(grid.columns * grid.rows);
    for (let i = 3; i < this.data.length; i += 4) this.data[i] = 255;
    this.picture = new THREE.DataTexture(this.data, grid.columns, grid.rows);
    this.picture.minFilter = THREE.NearestFilter;
    this.picture.magFilter = THREE.NearestFilter;
    this.picture.needsUpdate = true;

    const { outline, y } = FROST.lake;
    // Drawn upside down and laid on its back, so that its face is up.
    const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geometry = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2);
    const material = new ToonMaterial();
    material.colorNode = this.build();
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.y = y;
    this.mesh.receiveShadow = true;
    this.mesh.name = 'rime ice';
  }

  /** How clear the ice is at a spot of the world, as what swims under it is masked: 0 or 1. */
  seenAt(): FloatNode {
    const xz = positionWorld.xz as unknown as Vec2Node;
    return step(grainAt(xz).mul(0.98).add(0.01), this.clearness(xz));
  }

  private clearness(xz: Vec2Node): FloatNode {
    const { minX, minZ, columns, rows, cell } = this.grid;
    const at = vec2(xz.x.sub(minX).div(columns * cell), xz.y.sub(minZ).div(rows * cell));
    const own = texture(this.picture).sample(at).x;
    return own.max(this.lit.mul(0.72)).clamp(0, 1) as unknown as FloatNode;
  }

  /** Squares rubbed clear or snowed over; with `all`, every other is snow. */
  hear({ all, clear, snow }: { all?: true; clear: number[]; snow: number[] }): void {
    if (all) {
      this.aims.forEach((aim, square) => {
        if (aim > 0) this.set(square, 0);
      });
    }
    for (const square of snow) this.set(square, 0);
    for (const square of clear) this.set(square, 1);
  }

  /** Shown at once, before the room has said so: a sleeve that is waited for is no sleeve. */
  rub(x: number, z: number): void {
    for (const square of this.grid.round(x, z, FROST.lake.rubs)) this.set(square, 1);
  }

  isClear(x: number, z: number): boolean {
    const square = this.grid.at(x, z);
    return (square !== undefined && this.aims[square] === 1) || this.lit.value > 0.5;
  }

  /** What lay under the middle has woken, or lies there again. */
  takes(taken: boolean, delta: number): void {
    const aim = taken ? 0 : 1;
    this.lies.value += Math.max(-delta, Math.min(delta * 0.3, aim - this.lies.value));
  }

  private set(square: number, aim: 0 | 1): void {
    if (square < 0 || square >= this.aims.length || this.aims[square] === aim) return;
    this.aims[square] = aim;
    this.busy.add(square);
  }

  update(delta: number, seconds: number, dark: number, lit: number): void {
    this.seconds.value = seconds;
    this.dark.value = dark;
    this.lit.value = lit;
    this.waited += delta;
    if (this.waited < 1 / 12 || this.busy.size === 0) return;
    this.waited = 0;
    for (const square of [...this.busy]) {
      const at = square * 4;
      const now = this.data[at] ?? 0;
      // A sleeve is quick and snow is slow.
      const next = this.aims[square] === 1 ? Math.min(255, now + 90) : Math.max(0, now - 26);
      this.data[at] = next;
      if (next === 0 || next === 255) this.busy.delete(square);
    }
    this.picture.needsUpdate = true;
  }

  private build(): Vec3Node {
    const xz = positionWorld.xz as unknown as Vec2Node;
    // --- Snow, in two tones, with what the wind has drawn in it. ---
    const drift = mx_noise_float(vec3(xz.x.mul(0.21).add(xz.y.mul(0.5)), xz.y.mul(0.17), 3));
    const pale = color(PALETTE.snow);
    const shade = color(PALETTE.snowShade);
    const sheet = color(PALETTE.iceSheet);
    const grain = step(0.965, chance(floor(xz.mul(8)), 5.1));
    let snow = mix(pale, shade, step(0.12, drift)) as Vec3Node;
    snow = mix(snow, sheet, step(0.42, drift.mul(-1))) as Vec3Node;
    snow = mix(snow, vec3(0.95, 0.98, 1), grain.mul(0.8)) as Vec3Node;

    // --- Glass: two flat tones of the dark below, bubbles, and long white cracks. ---
    const deep = color(PALETTE.iceDeep);
    const mid = color(0x3b7099);
    const blue = color(PALETTE.iceBlue);
    const below = mx_noise_float(vec3(xz.x.mul(0.13), xz.y.mul(0.13), this.seconds.mul(0.03)));
    let glass = mix(deep, mid, step(0.02, below)) as Vec3Node;
    // What lies under the middle.
    const { x: midX, z: midZ } = FROST.lake;
    const there = vec2(
      xz.x.sub(midX).div(UNDER.wide).add(0.5),
      xz.y.sub(midZ).div(UNDER.wide).add(0.5),
    );
    const within = step(abs(there.x.sub(0.5)).max(abs(there.y.sub(0.5))), 0.5);
    const lies = texture(underTexture()).sample(there);
    glass = mix(glass, color(0x1c3f61), lies.x.mul(within).mul(this.lies)) as Vec3Node;
    // Its tips are not quite dark, and they breathe.
    const breath = sin(this.seconds.mul(0.7)).mul(0.5).add(0.5);
    glass = mix(
      glass,
      color(PALETTE.marrowGlow),
      step(grainAt(xz), lies.y.mul(within).mul(this.lies).mul(breath.mul(0.45).add(0.1))),
    ) as Vec3Node;
    const cell = floor(xz.mul(1.6));
    const inCell = fract(xz.mul(1.6)).sub(0.5);
    const bubble = step(
      length(inCell.sub(vec2(chance(cell, 1.7), chance(cell, 9.3)).sub(0.5).mul(0.6))),
      0.09,
    ).mul(step(0.72, chance(cell, 4.4)));
    glass = mix(glass, blue, bubble) as Vec3Node;
    const bent = mx_noise_float(vec3(xz.x.mul(0.35), xz.y.mul(0.35), 9)).mul(1.4);
    const crack = step(
      abs(fract(xz.x.mul(0.16).add(xz.y.mul(0.05)).add(bent.mul(0.22))).sub(0.5)),
      0.011,
    ).max(step(abs(fract(xz.y.mul(0.13).sub(xz.x.mul(0.07)).add(bent.mul(0.2))).sub(0.5)), 0.009));
    glass = mix(glass, sheet, crack.mul(0.85)) as Vec3Node;
    // A gleam that goes over it, as glass has.
    const gleam = step(
      0.965,
      fract(xz.x.sub(xz.y.mul(0.3)).mul(0.09).add(this.seconds.mul(0.012))),
    );
    glass = mix(glass, blue, gleam) as Vec3Node;
    glass = glass.mul(float(1).add(this.dark.mul(0.35))) as unknown as Vec3Node;

    const clear = this.clearness(xz);
    const rim = step(grainAt(xz).mul(0.98).add(0.01), clear);
    return mix(snow, glass, rim) as Vec3Node;
  }
}

let under: THREE.DataTexture | undefined;
/** Two antlers, as wide as a house, and between them nothing: red for what is dark, green for their tips. */
function underTexture(): THREE.DataTexture {
  if (under) return under;
  const { size, wide } = UNDER;
  const data = new Uint8Array(size * size * 4);
  const put = (x: number, z: number, thick: number, tip: number): void => {
    // Written as the first camera sees them, and turned as the lake is.
    const [wx, wz] = [(x + z) * Math.SQRT1_2, (z - x) * Math.SQRT1_2];
    const [px, pz] = [(wx / wide + 0.5) * size, (wz / wide + 0.5) * size];
    const r = (thick / wide) * size;
    for (let i = Math.floor(pz - r); i <= pz + r; i++) {
      for (let k = Math.floor(px - r); k <= px + r; k++) {
        if (i < 0 || k < 0 || i >= size || k >= size) continue;
        if (Math.hypot(k + 0.5 - px, i + 0.5 - pz) > r) continue;
        const at = (i * size + k) * 4;
        data[at] = 255;
        data[at + 1] = Math.max(data[at + 1] ?? 0, Math.round(tip * 255));
        data[at + 3] = 255;
      }
    }
  };
  const branch = (points: readonly Corner[], from: number, to: number): void => {
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1] ?? [0, 0];
      const [bx, bz] = points[i] ?? [0, 0];
      for (let t = 0; t <= 1; t += 0.05) {
        const all = (i - 1 + t) / (points.length - 1);
        put(
          ax + (bx - ax) * t,
          az + (bz - az) * t,
          from + (to - from) * all,
          Math.max(0, all * 2 - 1.2),
        );
      }
    }
  };
  for (const side of [-1, 1]) {
    const at = (list: readonly Corner[]): Corner[] => list.map(([x, z]) => [x * side, z]);
    branch(
      at([
        [0.9, 3.4],
        [2.6, 1.6],
        [3.9, -0.8],
        [4.3, -3.6],
        [3.4, -6.4],
        [2.2, -8],
      ]),
      0.62,
      0.18,
    );
    branch(
      at([
        [2.4, 1.9],
        [4.4, 2.4],
        [6.2, 1.6],
        [7, 0.2],
      ]),
      0.42,
      0.14,
    );
    branch(
      at([
        [3.7, -0.4],
        [6, -1],
        [7.8, -2.6],
        [8.2, -4.4],
      ]),
      0.42,
      0.14,
    );
    branch(
      at([
        [4.2, -3.2],
        [6, -4.6],
        [6.8, -6.6],
      ]),
      0.36,
      0.13,
    );
    branch(
      at([
        [3.8, -5.4],
        [2, -5.2],
        [1, -6.4],
      ]),
      0.3,
      0.12,
    );
    branch(
      at([
        [3.5, 0],
        [2, -1.4],
        [1.6, -3.2],
      ]),
      0.3,
      0.12,
    );
  }
  under = new THREE.DataTexture(data, size, size);
  under.minFilter = THREE.NearestFilter;
  under.magFilter = THREE.NearestFilter;
  under.needsUpdate = true;
  return under;
}

const WATER = new THREE.CircleGeometry(FROST.hole.radius, 9).rotateX(-Math.PI / 2);
const RIM = faceted(
  new THREE.TorusGeometry(FROST.hole.radius + 0.06, 0.1, 4, 9).rotateX(-Math.PI / 2),
);

/** A hole in the ice: dark water with a rim of slush, that closes a little with each fish. */
export class HoleShape {
  readonly group = new THREE.Group();
  private readonly water: THREE.Mesh;

  constructor(x: number, z: number) {
    const dark = new THREE.MeshBasicNodeMaterial({ color: PALETTE.iceBlack });
    this.water = new THREE.Mesh(WATER, dark);
    this.water.position.y = 0.03;
    const slush = new THREE.Mesh(RIM, new ToonMaterial({ color: PALETTE.snow }));
    slush.position.y = 0.04;
    this.group.add(this.water, slush);
    this.group.position.set(x, FROST.lake.y, z);
  }

  /** `share` of it is still open. */
  show(share: number): void {
    this.water.scale.setScalar(0.66 + 0.34 * share);
  }
}
