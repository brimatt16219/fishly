import {
  abs,
  cameraProjectionMatrix,
  float,
  floor,
  hash,
  mix,
  positionGeometry,
  step,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { CAMERA_PITCH } from '../render/CameraRig';
import { glows } from '../render/glow';

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;

const SIN = Math.sin(CAMERA_PITCH);
const COS = Math.cos(CAMERA_PITCH);

/**
 * A sheet standing upright in the world and filling the picture, some way
 * beyond the player, for lightning to be drawn on: behind what is nearer and
 * in front of what is farther. It moves with the camera, so it suits only what
 * is gone in a moment. A rainbow and northern lights drawn on one followed the
 * player about, and the owner had them changed.
 */
class Sheet {
  readonly mesh: THREE.Mesh;
  protected readonly material = new THREE.MeshBasicNodeMaterial();
  /** Half the width and height of what the camera sees, in metres. */
  protected readonly half = uniform(new THREE.Vector2(10, 8));
  private readonly distance = uniform(60);
  /** Metres to the right of the middle of the picture. */
  protected readonly across: FloatNode;
  /** Metres up the sheet from the ground it stands on. */
  protected readonly upward: FloatNode;

  /** `beyond` is how many metres past the player it stands. */
  constructor(beyond: number) {
    const x = positionGeometry.x.mul(2).mul(this.half.x);
    const y = positionGeometry.y.mul(2).mul(this.half.y);
    const height = y.sub(beyond * SIN).div(COS);
    const z = this.distance
      .negate()
      .sub(beyond * COS)
      .add(height.mul(SIN));
    this.material.vertexNode = cameraProjectionMatrix.mul(vec4(vec2(x, y), z, 1));
    this.across = uv().x.mul(2).sub(1).mul(this.half.x);
    this.upward = uv()
      .y.mul(2)
      .sub(1)
      .mul(this.half.y)
      .sub(beyond * SIN)
      .div(COS);
    this.material.transparent = true;
    this.material.depthWrite = false;
    this.material.fog = false;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
  }

  protected paint(color: Vec3Node, amount: FloatNode, glow: number): void {
    this.material.colorNode = color;
    this.material.opacityNode = amount;
    glows(this.material, color.mul(amount).mul(glow));
  }

  protected fit(camera: THREE.OrthographicCamera, distance: number): void {
    this.half.value.set((camera.right - camera.left) / 2, (camera.top - camera.bottom) / 2);
    this.distance.value = distance;
  }
}

const color = (hex: number): Vec3Node => {
  const c = new THREE.Color(hex);
  return vec3(c.r, c.g, c.b);
};

/** Seconds a bolt of lightning is seen. */
const BOLT_SECONDS = 0.22;

/** One bolt of lightning, down to the ground, with a fork part of the way. */
export class Bolt extends Sheet {
  private readonly seed = uniform(0);
  private readonly place = uniform(0);
  private until = 0;

  constructor() {
    super(7);
    // It turns a new way every so often on its way down.
    const path = (every: number, reach: number, salt: number): FloatNode => {
      const at = this.upward.div(every);
      const turn = floor(at);
      const seeded = (n: FloatNode): FloatNode =>
        hash(n.add(100).add(this.seed.mul(57)).add(salt))
          .sub(0.5)
          .mul(reach);
      return mix(seeded(turn), seeded(turn.add(1)), at.fract());
    };
    const main = path(1.1, 1.5, 0);
    const away = this.across.sub(this.place);
    const core = step(abs(away.sub(main)), 0.07);
    const split = float(6.5).sub(this.upward);
    const fork = step(
      abs(
        away
          .sub(main)
          .sub(split.mul(0.45))
          .sub(path(0.8, 0.5, 31)),
      ),
      0.035,
    )
      .mul(step(0, split))
      .mul(step(split, 3.6));
    const above = step(0, this.upward);
    this.paint(color(0xeaf4ff), core.max(fork).mul(above), 1);
  }

  strike(seconds: number, across: number, seed: number): void {
    this.until = seconds + BOLT_SECONDS;
    this.place.value = across;
    this.seed.value = seed;
  }

  update(seconds: number, camera: THREE.OrthographicCamera, distance: number): void {
    this.mesh.visible = seconds < this.until;
    if (this.mesh.visible) this.fit(camera, distance);
  }
}
