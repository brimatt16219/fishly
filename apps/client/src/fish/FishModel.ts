import { abs, float, positionLocal, sin, step, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { glows } from '../render/glow';
import { faceted, ToonMaterial, toon } from '../render/toon';
import { createRandom } from '../util/random';
import type { FinDesign, FishDesign } from './design';
import { bodySection, finHeight } from './shape';
import { shinyColor, shinyColors } from './variant';

type Point = readonly [x: number, y: number, z: number];

/** Slices along the body. More slices give finer bars and spots. */
const STATIONS = 25;
/**
 * Where the corners of each slice sit, in degrees round from the top. The
 * narrow strip either side of 90 is the fish's midline, where a stripe runs.
 */
const RING_DEGREES = [0, 45, 80, 100, 135, 180, 225, 260, 280, 315] as const;
/** Bands of a slice from the top down: back, upper side, midline, lower side, belly. */
const ZONES = 5;
/** No bars or spots on the head. */
const PATTERN_START = 0.2;
const FIN_STEPS = 6;
/** How far fins sink into the body so no gap shows, as a share of body height there. */
const FIN_INSET = 0.15;
const IRIS_COLOR = 0xf2ead0;

/** Collects flat-coloured triangles. */
class Surface {
  readonly positions: number[] = [];
  readonly colors: number[] = [];

  /** `outward` is roughly which way the triangle should face; it is turned to match. */
  triangle(a: Point, b: Point, c: Point, color: THREE.Color, outward?: Point): void {
    let second = b;
    let third = c;
    if (outward) {
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const uz = b[2] - a[2];
      const vx = c[0] - a[0];
      const vy = c[1] - a[1];
      const vz = c[2] - a[2];
      const facing =
        (uy * vz - uz * vy) * outward[0] +
        (uz * vx - ux * vz) * outward[1] +
        (ux * vy - uy * vx) * outward[2];
      if (facing < 0) {
        second = c;
        third = b;
      }
    }
    for (const point of [a, second, third]) {
      this.positions.push(point[0], point[1], point[2]);
      this.colors.push(color.r, color.g, color.b);
    }
  }

  /** A flat shape whose corners all see the first one, such as a fin. */
  fan(points: readonly Point[], color: THREE.Color): void {
    const first = points[0];
    if (!first) return;
    for (let i = 1; i < points.length - 1; i++) {
      const b = points[i];
      const c = points[i + 1];
      if (b && c) this.triangle(first, b, c, color);
    }
  }

  toGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    return geometry;
  }
}

/**
 * One fish built from a design. It faces along +Z with its centre at the
 * origin. The same model is used in the world and for its portrait.
 */
export class FishModel {
  readonly root = new THREE.Group();
  /** Width, height and length of the whole fish, fins included, in metres. */
  readonly size = new THREE.Vector3();
  /** Middle of the whole fish, measured from `root`. */
  readonly centre = new THREE.Vector3();

  private readonly swimPhase = uniform(0);
  private readonly swimAmount = uniform(0);
  private readonly shine = uniform(-1);
  private readonly material: ToonMaterial;
  private readonly geometry: THREE.BufferGeometry;

  constructor(
    readonly design: FishDesign,
    readonly shiny = false,
    /** True for a fish in the world, whose band of light should glow. Not for portraits. */
    inWorld = false,
  ) {
    const length = design.length;
    const noseZ = length / 2;
    const fullLength = length * (1 + design.tail.length);
    const palette = shiny ? shinyColors(design.colors) : design.colors;
    const back = new THREE.Color(palette.back);
    const side = new THREE.Color(palette.side);
    const belly = new THREE.Color(palette.belly);
    const fin = new THREE.Color(palette.fin);
    const lowerSide = side.clone().lerp(belly, 0.5);
    const mark = new THREE.Color(shiny ? shinyColor(design.pattern.color) : design.pattern.color);
    const zoneColors = [back, side, side, lowerSide, belly];
    const surface = new Surface();
    const zAt = (t: number): number => noseZ - t * length;

    // --- Body ---
    const rings: Point[][] = [];
    for (let i = 0; i < STATIONS; i++) {
      const t = i / (STATIONS - 1);
      const { top, bottom, halfWidth } = bodySection(design, t);
      rings.push(
        RING_DEGREES.map((degrees): Point => {
          const angle = (degrees * Math.PI) / 180;
          const up = Math.cos(angle);
          return [halfWidth * Math.sin(angle), up * (up > 0 ? top : bottom), zAt(t)];
        }),
      );
    }

    // Spots are decided once per patch of skin so both sides match.
    const random = createRandom(hash(design.id));
    const spotted = Array.from({ length: STATIONS }, () =>
      Array.from({ length: ZONES }, () => random() < design.pattern.amount),
    );
    const colorAt = (station: number, zone: number): THREE.Color => {
      const t = (station + 0.5) / (STATIONS - 1);
      const { kind, amount } = design.pattern;
      if (kind === 'stripe' && zone === 2 && t > 0.12) return mark;
      if (t >= PATTERN_START) {
        if (kind === 'bars' && zone <= 3) {
          const slot = Math.floor(
            ((t - PATTERN_START) / (0.94 - PATTERN_START)) * (amount * 2 + 1),
          );
          if (slot % 2 === 1) return mark;
        }
        if (kind === 'spots' && zone <= 1 && spotted[station]?.[zone]) return mark;
      }
      return zoneColors[zone] ?? side;
    };

    const corners = RING_DEGREES.length;
    for (let i = 0; i < STATIONS - 1; i++) {
      const near = rings[i];
      const far = rings[i + 1];
      if (!near || !far) continue;
      for (let j = 0; j < corners; j++) {
        const a = near[j];
        const b = near[(j + 1) % corners];
        const c = far[j];
        const d = far[(j + 1) % corners];
        if (!a || !b || !c || !d) continue;
        const zone = j < ZONES ? j : corners - 1 - j;
        const color = colorAt(i, zone);
        const outward: Point = [a[0] + b[0], a[1] + b[1], 0];
        surface.triangle(a, b, c, color, outward);
        surface.triangle(b, d, c, color, outward);
      }
    }
    // Close the nose and the tail end.
    for (const [ring, facing] of [
      [rings[0], 1],
      [rings[STATIONS - 1], -1],
    ] as const) {
      if (!ring) continue;
      const z = ring[0]?.[2] ?? 0;
      for (let j = 0; j < corners; j++) {
        const a = ring[j];
        const b = ring[(j + 1) % corners];
        if (a && b) surface.triangle([0, 0, z], a, b, facing > 0 ? side : fin, [0, 0, facing]);
      }
    }

    // --- Tail ---
    const stalk = bodySection(design, 1);
    const tailZ = zAt(1);
    const reach = design.tail.length * length;
    const spread = design.tail.spread * length;
    const rootTop: Point = [0, stalk.top, tailZ + length * 0.03];
    const rootBottom: Point = [0, -stalk.bottom, tailZ + length * 0.03];
    if (design.tail.shape === 'fork') {
      const notch: Point = [0, 0, tailZ - reach * 0.4];
      surface.fan([rootTop, [0, spread, tailZ - reach], notch], fin);
      surface.fan([rootTop, notch, rootBottom], fin);
      surface.fan([notch, [0, -spread, tailZ - reach], rootBottom], fin);
    } else if (design.tail.shape === 'fan') {
      surface.fan(
        [
          rootTop,
          [0, spread, tailZ - reach * 0.7],
          [0, spread * 0.6, tailZ - reach],
          [0, -spread * 0.6, tailZ - reach],
          [0, -spread, tailZ - reach * 0.7],
          rootBottom,
        ],
        fin,
      );
    } else {
      surface.fan([rootTop, [0, 0, tailZ - reach], rootBottom], fin);
    }

    // --- Fins along the back and underneath ---
    const ridge = (shape: FinDesign, direction: 1 | -1): void => {
      let previous: { base: Point; tip: Point } | undefined;
      for (let k = 0; k <= FIN_STEPS; k++) {
        const u = k / FIN_STEPS;
        const t = shape.from + (shape.to - shape.from) * u;
        const section = bodySection(design, t);
        const edge = direction > 0 ? section.top : section.bottom;
        const rise = finHeight(shape.shape, u, k) * shape.height * length;
        const base: Point = [0, direction * edge * (1 - FIN_INSET), zAt(t)];
        // Fins lean back toward the tail.
        const tip: Point = [0, direction * (edge + rise), zAt(t) - rise * 0.45];
        if (previous) {
          surface.triangle(previous.base, previous.tip, tip, fin);
          surface.triangle(previous.base, tip, base, fin);
        }
        previous = { base, tip };
      }
    };
    if (design.dorsal) ridge(design.dorsal, 1);
    if (design.anal) ridge(design.anal, -1);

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

    this.geometry = surface.toGeometry();
    this.geometry.boundingBox?.getSize(this.size);
    this.geometry.boundingBox?.getCenter(this.centre);

    // --- Material: swims by bending, and a Shiny fish has a band of light run down it ---
    this.material = new ToonMaterial({ side: THREE.DoubleSide });
    this.material.vertexColors = true;
    // 0 at the nose, 1 at the tip of the tail.
    const along = float(noseZ).sub(positionLocal.z).div(fullLength);
    const sway = sin(this.swimPhase.sub(along.mul(3)))
      .mul(along.mul(along))
      .mul(this.swimAmount)
      .mul(fullLength);
    this.material.positionNode = positionLocal.add(vec3(sway, 0, 0));
    if (shiny) {
      const slanted = along.add(positionLocal.y.div(fullLength).mul(0.6));
      const band = step(abs(slanted.sub(this.shine)), 0.05);
      const light = vec3(1, 0.98, 0.88).mul(band);
      this.material.emissiveNode = light.mul(0.85);
      if (inWorld) glows(this.material, light);
    }
    const body = new THREE.Mesh(this.geometry, this.material);
    body.castShadow = true;
    this.root.add(body);

    // --- Eyes ---
    const eyeT = 0.13;
    const head = bodySection(design, eyeT);
    const eyeSize = design.eye * length * design.depth;
    const iris = faceted(new THREE.BoxGeometry(eyeSize * 0.5, eyeSize, eyeSize));
    const pupil = faceted(new THREE.BoxGeometry(eyeSize * 0.5, eyeSize * 0.55, eyeSize * 0.55));
    for (const sign of [1, -1]) {
      const x = sign * head.halfWidth * 0.85;
      const y = head.top * 0.3;
      const white = new THREE.Mesh(iris, toon(IRIS_COLOR));
      white.position.set(x, y, zAt(eyeT));
      const dark = new THREE.Mesh(pupil, toon(palette.eye));
      dark.position.set(x + sign * eyeSize * 0.12, y, zAt(eyeT) + eyeSize * 0.08);
      this.root.add(white, dark);
    }
  }

  /**
   * Bends the body like a swimming fish. `phase` runs on with time, in
   * radians; `amount` is how far the tail swings as a share of its length.
   */
  setSwim(phase: number, amount: number): void {
    this.swimPhase.value = phase;
    this.swimAmount.value = amount;
  }

  /**
   * Shiny only. Where the band of light is: 0 at the nose, 1 at the tail.
   * A value well outside that range hides it.
   */
  setShine(position: number): void {
    this.shine.value = position;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}

/** Turns a name into a number, for repeatable randomness per species. */
function hash(text: string): number {
  let value = 2166136261;
  for (let i = 0; i < text.length; i++) {
    value = Math.imul(value ^ text.charCodeAt(i), 16777619);
  }
  return value >>> 0;
}
