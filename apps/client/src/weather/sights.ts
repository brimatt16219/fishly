import {
  abs,
  cameraProjectionMatrix,
  float,
  floor,
  hash,
  length,
  mix,
  mx_noise_float,
  positionGeometry,
  step,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { CAMERA_PITCH } from '../render/CameraRig';
import { glows } from '../render/glow';

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;

const SIN = Math.sin(CAMERA_PITCH);
const COS = Math.cos(CAMERA_PITCH);

/**
 * A sheet standing upright in the world and filling the picture, some way
 * beyond the player: what the sky's sights are painted on. The camera looks
 * down and never sees the sky, so a rainbow stands over the island instead,
 * behind what is nearer and in front of what is farther. Like a real one, it
 * is always the same way off, however far the player walks.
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

/** How tall the bow stands, in metres, and how wide for its height. */
const BOW_HEIGHT = 8.2;
const BOW_WIDE = 1.35;
/** Metres each of its colours is across. */
const BOW_BAND = 0.19;

/** A bow of six flat colours standing over the bay, thinning toward its feet. */
export class Rainbow extends Sheet {
  private readonly amount = uniform(0);
  private readonly tall = uniform(BOW_HEIGHT);
  private readonly wide = uniform(BOW_WIDE);

  constructor() {
    super(4.5);
    const from = length(vec2(this.across.div(this.wide), this.upward));
    const place = this.tall.sub(from).div(BOW_BAND);
    const band = floor(place);
    const colors = [0xf4645a, 0xf8a04a, 0xf8e070, 0x7ad88a, 0x6ab0f4, 0xa88af0].map(color);
    let shade: Vec3Node = vec3(0, 0, 0);
    colors.forEach((one, index) => {
      shade = shade.add(one.mul(step(abs(band.sub(index)), 0.5)));
    });
    const inside = step(0, place).mul(step(place, 5.999));
    // The feet thin out by the dot pattern rather than fading.
    const feet = this.upward.div(3).clamp(0, 1);
    const kept = step(bayerThreshold(), feet.mul(this.amount));
    this.paint(shade, inside.mul(kept).mul(0.55), 0.35);
  }

  update(amount: number, camera: THREE.OrthographicCamera, distance: number): void {
    this.mesh.visible = amount > 0.02;
    if (!this.mesh.visible) return;
    this.fit(camera, distance);
    this.amount.value = amount;
    // Its top and both its feet stay in the picture on any screen: on a phone
    // held upright it stands narrower than it is tall.
    const { x, y } = this.half.value;
    const reach = Math.min(BOW_HEIGHT * BOW_WIDE, x * 0.82);
    this.tall.value = Math.min(BOW_HEIGHT, reach * 1.45, (y * 0.86 - 4.5 * SIN) / COS);
    this.wide.value = Math.min(BOW_WIDE, reach / this.tall.value);
  }
}

/** Curtains of green and violet light, moving slowly over the far side of the picture. */
export class Aurora extends Sheet {
  private readonly amount = uniform(0);
  private readonly seconds = uniform(0);
  private readonly slide = uniform(0);

  constructor() {
    super(3);
    const t = this.seconds;
    const x = this.across.add(this.slide);
    let light: Vec3Node = vec3(0, 0, 0);
    let share: FloatNode = float(0);
    for (const [index, foot] of [2.4, 4.6].entries()) {
      const salt = index * 17.3;
      // The foot of the curtain winds; its folds bunch the light together.
      const wind = mx_noise_float(vec3(x.mul(0.16), t.mul(0.06), salt)).mul(2.2);
      const above = this.upward.sub(wind.add(foot));
      const tall = mx_noise_float(vec3(x.mul(0.35), t.mul(0.09), salt + 5))
        .mul(1.6)
        .add(3.6);
      const rise = above.div(tall);
      const rays = mx_noise_float(vec3(x.mul(1.5), t.mul(0.22), salt + 9))
        .mul(0.6)
        .add(0.6);
      const strength = step(0, above).mul(float(1).sub(rise).clamp(0, 1)).mul(rays.clamp(0.1, 1));
      // Three levels of light with hard edges, and the pattern between them.
      const level = floor(strength.mul(3.4).add(bayerThreshold())).div(3).clamp(0, 1);
      const hue = mix(
        mix(color(0x6affb0), color(0x3ad8c8), step(0.25, rise)),
        color(0xa070f0),
        step(0.55, rise),
      );
      light = light.add(hue.mul(level));
      share = share.max(level);
    }
    this.material.blending = THREE.AdditiveBlending;
    this.paint(light, share.mul(0.4).mul(this.amount), 0.5);
  }

  update(
    amount: number,
    seconds: number,
    slide: number,
    camera: THREE.OrthographicCamera,
    distance: number,
  ): void {
    this.mesh.visible = amount > 0.02;
    if (!this.mesh.visible) return;
    this.fit(camera, distance);
    this.amount.value = amount;
    this.seconds.value = seconds % 7200;
    this.slide.value = slide;
  }
}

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
