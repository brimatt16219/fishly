import {
  float,
  instanceColor,
  instancedDynamicBufferAttribute,
  texture,
  uv,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { glows } from '../render/glow';
import { bayerThreshold } from './dither';
import { SHAPE_SIZE, SHAPES, type ShapeName, shapeIndex, shapeStrip } from './sparkShapes';

/** The most sparks alive at once, unless one is made for more. Older ones are reused first. */
const MAX_SPARKS = 160;
/**
 * Sparks move and change on a fixed clock of 12 steps a second, as pixel art
 * is animated on twos: a spark jumps from pixel to pixel rather than gliding.
 */
export const SPARK_STEP = 1 / 12;
/** The share of a spark's life, at the end, over which it thins out. */
const FADE_SHARE = 0.4;

/** One spark to throw. Positions and speeds are in metres and metres a second. */
export interface Spark {
  x: number;
  y: number;
  z: number;
  vx?: number;
  vy?: number;
  vz?: number;
  /** Seconds it lives. */
  life: number;
  /** Pulls it down, in metres a second squared. Negative lifts it. */
  gravity?: number;
  /** The share of its speed lost each second, 0 to 1. */
  drag?: number;
  /** Colours it passes through as it ages, first to last. From the palette. */
  ramp: readonly THREE.Color[];
  /** Shapes it passes through as it ages, first to last. */
  shapes: readonly ShapeName[];
  /** Seconds to wait before it appears. */
  delay?: number;
}

interface Live {
  spark: Spark;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  age: number;
  alive: boolean;
}

/**
 * Where a spark's middle goes so its pixels fall exactly on the picture's
 * pixels: `value` is its distance along one of the screen's axes, in metres.
 * `phase` is 0.5 when the middle of a shape is a pixel's middle, not its edge.
 */
export function snapAlong(value: number, pixelsPerMetre: number, phase: number): number {
  return (Math.round(value * pixelsPerMetre - phase) + phase) / pixelsPerMetre;
}

/** How far along its colours or shapes a spark is, as an index into a list of `count`. */
export function stepOf(age: number, life: number, count: number): number {
  if (count <= 1 || life <= 0) return 0;
  return Math.min(count - 1, Math.floor((age / life) * count));
}

/** How much of a spark is left, 1 to 0: whole until near the end of its life, then thinning. */
export function fadeOf(age: number, life: number): number {
  const left = 1 - age / life;
  return Math.max(0, Math.min(1, left / FADE_SHARE));
}

/**
 * Small glowing sparks for the game's moments: a level-up, a rare catch, a
 * sale. Each is a flat shape facing the camera, a few game pixels across,
 * drawn into the low-resolution picture with the world and lined up with its
 * pixels. They take their colour from a palette ramp as they age and thin
 * out by a fixed pattern instead of fading, so they stay crisp. They are only
 * a picture: nothing in the game depends on them.
 */
export class Sparks {
  readonly mesh: THREE.InstancedMesh;
  private readonly most: number;
  private readonly thins: boolean;
  /** The share of sparks each effect throws, 0 to 1. Lower quality throws fewer. */
  share = 1;

  private readonly live: Live[];
  /** Per spark: which shape, and how much is left of it. */
  private readonly looks: Float32Array;
  private readonly lookAttribute: THREE.InstancedBufferAttribute;
  private readonly matrix = new THREE.Matrix4();
  private readonly hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly scale = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly toward = new THREE.Vector3();
  private readonly placed = new THREE.Vector3();
  private readonly black = new THREE.Color(0, 0, 0);
  private next = 0;
  private count = 0;
  private sinceStep = 0;
  /** Where pixel middles fall, across and up, from whether the picture is an odd or even number of pixels. */
  private phase = { across: 0.5, up: 0.5 };

  /** `most` alive at once. Without `thins` a spark is whole until it goes out, and its shapes say how it ends. */
  constructor({ most = MAX_SPARKS, thins = true }: { most?: number; thins?: boolean } = {}) {
    this.most = most;
    this.thins = thins;
    this.live = Array.from({ length: most }, () => ({
      spark: { x: 0, y: 0, z: 0, life: 1, ramp: [], shapes: [] },
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      age: 0,
      alive: false,
    }));
    this.looks = new Float32Array(most * 2);
    const strip = shapeStrip();
    const shapes = new THREE.DataTexture(strip.data, strip.width, strip.height);
    shapes.magFilter = THREE.NearestFilter;
    shapes.minFilter = THREE.NearestFilter;
    shapes.generateMipmaps = false;
    shapes.needsUpdate = true;

    this.lookAttribute = new THREE.InstancedBufferAttribute(this.looks, 2);
    this.lookAttribute.setUsage(THREE.DynamicDrawUsage);
    const look = instancedDynamicBufferAttribute(
      this.lookAttribute,
      'vec2',
    ) as unknown as THREE.Node<'vec2'>;
    const frame = look.x;
    const left = look.y;

    const material = new THREE.MeshBasicNodeMaterial();
    const frames = float(SHAPES.length);
    const mask = texture(shapes, vec2(uv().x.add(frame).div(frames), uv().y)).a;
    material.colorNode = vec3(1);
    // A pixel is drawn whole or not at all: the pattern decides which pixels
    // of a thinning spark are left.
    material.maskNode = mask.mul(left).greaterThan(bayerThreshold());
    // Counted as see-through only so that it is drawn after the sea, which
    // would otherwise be painted over every spark in front of it.
    material.transparent = true;
    // Kept out of the depth picture, so the outline pass neither darkens the
    // sparks nor draws a line round them.
    material.depthWrite = false;
    material.fog = false;
    glows(material, instanceColor.mul(0.8));

    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), material, most);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    for (let i = 0; i < most; i++) {
      this.mesh.setMatrixAt(i, this.hidden);
      this.mesh.setColorAt(i, this.black);
    }
  }

  /** How many sparks are alive. */
  get alive(): number {
    return this.count;
  }

  /**
   * Call when the low-resolution picture changes size. An odd number of
   * pixels puts a pixel's middle at the centre of the screen; an even number
   * puts an edge there. Shapes are an odd number of pixels across, so their
   * middles must land on pixel middles.
   */
  setPictureSize(width: number, height: number): void {
    const odd = SHAPE_SIZE % 2 === 1;
    this.phase = {
      across: odd === (width % 2 === 0) ? 0.5 : 0,
      up: odd === (height % 2 === 0) ? 0.5 : 0,
    };
  }

  /** Throws one spark. Effects call this; it does not look at `share`. */
  add(spark: Spark): void {
    const live = this.live[this.next];
    this.next = (this.next + 1) % this.most;
    if (!live) return;
    if (!live.alive) this.count++;
    live.spark = spark;
    live.position.set(spark.x, spark.y, spark.z);
    live.velocity.set(spark.vx ?? 0, spark.vy ?? 0, spark.vz ?? 0);
    live.age = -(spark.delay ?? 0);
    live.alive = true;
  }

  /** How many of `count` sparks to throw at this quality. At least one. */
  howMany(count: number): number {
    return Math.max(1, Math.round(count * this.share));
  }

  /** Call every frame. `delta` is in seconds; `camera` is the game camera. */
  update(delta: number, camera: THREE.Camera, pixelsPerMetre: number): void {
    if (this.count === 0) {
      this.sinceStep = 0;
      return;
    }
    this.sinceStep += delta;
    if (this.sinceStep < SPARK_STEP) return;
    // Catch up a whole number of steps, and no more than a few after a pause.
    const steps = Math.min(4, Math.floor(this.sinceStep / SPARK_STEP));
    this.sinceStep -= steps * SPARK_STEP;
    if (steps === 4) this.sinceStep = 0;
    for (let i = 0; i < steps; i++) this.step();
    this.draw(camera, pixelsPerMetre);
  }

  private step(): void {
    for (const live of this.live) {
      if (!live.alive) continue;
      live.age += SPARK_STEP;
      if (live.age < 0) continue;
      const { spark } = live;
      if (live.age >= spark.life) {
        live.alive = false;
        this.count--;
        continue;
      }
      live.velocity.y -= (spark.gravity ?? 0) * SPARK_STEP;
      live.velocity.multiplyScalar(Math.max(0, 1 - (spark.drag ?? 0) * SPARK_STEP));
      live.position.addScaledVector(live.velocity, SPARK_STEP);
    }
  }

  private draw(camera: THREE.Camera, pixelsPerMetre: number): void {
    this.right.setFromMatrixColumn(camera.matrixWorld, 0);
    this.up.setFromMatrixColumn(camera.matrixWorld, 1);
    this.toward.setFromMatrixColumn(camera.matrixWorld, 2);
    this.scale.setScalar(SHAPE_SIZE / pixelsPerMetre);
    for (let i = 0; i < this.most; i++) {
      const live = this.live[i];
      if (!live?.alive || live.age < 0) {
        this.mesh.setMatrixAt(i, this.hidden);
        continue;
      }
      const { spark, position } = live;
      // Lined up with the picture's pixels across and up the screen; left
      // where it is along the camera's line of sight.
      const across = position.dot(this.right);
      const upward = position.dot(this.up);
      const along = position.dot(this.toward);
      this.placed
        .copy(this.right)
        .multiplyScalar(snapAlong(across, pixelsPerMetre, this.phase.across))
        .addScaledVector(this.up, snapAlong(upward, pixelsPerMetre, this.phase.up))
        .addScaledVector(this.toward, along);
      this.matrix.compose(this.placed, camera.quaternion, this.scale);
      this.mesh.setMatrixAt(i, this.matrix);
      const colour = spark.ramp[stepOf(live.age, spark.life, spark.ramp.length)] ?? this.black;
      this.mesh.setColorAt(i, colour);
      const shape = spark.shapes[stepOf(live.age, spark.life, spark.shapes.length)] ?? 'dot';
      this.looks[i * 2] = shapeIndex(shape);
      this.looks[i * 2 + 1] = this.thins ? fadeOf(live.age, spark.life) : 1;
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.lookAttribute.needsUpdate = true;
  }
}
