import type { PoolRules } from '@fishly/content';
import {
  atan,
  cos,
  float,
  floor,
  fract,
  length,
  max,
  mx_noise_float,
  sin,
  step,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';

type Float = THREE.Node<'float'>;
type Colour = THREE.Node<'vec3'>;
/** Over the highest wave, in metres. */
const OVER = 0.22;
/** Pictures of it a second, like everything that moves by pixels. */
const BEATS = 12;
/** The water from the rim to the hole, each a flat step darker than the one before. */
const DEEP = [0x3f9cc8, 0x2c78b0, 0x1f5894, 0x173f76, 0x102a56] as const;
const HOLE = 0x050a18;
const FOAM = 0xf2fbff;
const FOAM_LOW = 0x9cd4ec;

const colour = (hex: number): Colour => {
  const { r, g, b } = new THREE.Color(hex);
  return vec3(r, g, b);
};

/** A square on the water whose `uv` is metres from its middle. */
function waterSquare(half: number): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(half * 2, half * 2);
  geometry.rotateX(-Math.PI / 2);
  const at = geometry.getAttribute('position');
  const spots = Array.from({ length: at.count }, (_, i) => [at.getX(i), at.getZ(i)]).flat();
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(spots, 2));
  return geometry;
}

/**
 * A whirlpool from above. What each ring does is told by its shape: thin pale arms that all
 * bend one way, where it only turns a boat; water in steps, each darker, with thick arms
 * that close in, where it draws; and a black hole with a hard white edge.
 */
export class Whirl {
  readonly mesh: THREE.Mesh;
  private readonly seconds = uniform(0);
  /** 0 before it has opened and once it has closed, 1 in between. */
  private readonly open = uniform(1);

  constructor({ curl, pull, black }: PoolRules) {
    const open = this.open as unknown as Float;
    const at = uv();
    const far = length(at).div(max(open, 0.01));
    // As headings go: 0 along +z, growing towards +x, which is the way the water turns.
    const turn = atan(at.x, at.y).div(Math.PI * 2);
    const beat = floor((this.seconds as unknown as Float).mul(BEATS)).div(BEATS);
    const within = (radius: number): Float => step(far, float(radius));
    const line = (radius: Float, wide: number): Float => step(far.sub(radius).abs(), float(wide));

    // How far in between the edge of the pull and the hole, 0 to 1.
    const inward = float(pull)
      .sub(far)
      .div(pull - black)
      .clamp(0, 1);
    const drawn = within(pull).mul(step(float(black), far));
    // Arms that wind tighter the nearer they are, and each is thicker towards the hole.
    const arm = fract(turn.mul(5).add(far.add(3).log().mul(1.5)).sub(beat.mul(0.22)));
    // Foam goes round with the water, in strands and patches, and is never a clean band.
    const angle = turn.mul(Math.PI * 2).sub(beat.mul(0.28));
    const strand = vec2(sin(angle), cos(angle)).mul(far);
    const torn = mx_noise_float(vec3(strand.mul(0.42), arm.mul(9)));
    const patchy = step(-0.12, torn);
    const outer = step(arm, 0.07)
      .mul(within(curl))
      .mul(step(float(pull), far));
    const inner = step(arm, float(0.08).add(inward.mul(0.14))).mul(drawn);
    const thin = step(fract(arm.add(0.5)), 0.035)
      .mul(patchy)
      .mul(drawn);
    // Broken on their way, so that one sees which way it goes.
    const broken = patchy.mul(step(fract(turn.mul(3).sub(beat.mul(0.4)).add(far.mul(0.05))), 0.72));
    // The rims are never quite round.
    const wobble = floor(fract(turn.mul(9).sub(beat.mul(0.3))).mul(3)).mul(0.35);
    const edge = line(float(pull).sub(wobble), 0.35);
    const dashes = step(fract(turn.mul(28).sub(beat.mul(0.3))), 0.55);
    const rim = dashes.mul(line(float(curl - 0.6), 0.35));
    const hole = within(black);
    const lip = max(line(float(black).add(wobble), 0.5), line(float(black + 2), 0.2));

    const steps = floor(inward.mul(DEEP.length - 0.01));
    let water: Colour = colour(DEEP[0]);
    DEEP.forEach((hex, i) => {
      water = steps.greaterThanEqual(i).select(colour(hex), water) as unknown as Colour;
    });
    const white = max(max(inner.mul(broken), edge), max(lip, max(outer.mul(broken), rim)));
    const dim = max(thin, max(inner, outer));
    const wet = hole.greaterThan(0).select(colour(HOLE), water);
    const low = dim.greaterThan(0).select(colour(FOAM_LOW), wet);

    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    material.fog = false;
    material.colorNode = white.greaterThan(0).select(colour(FOAM), low);
    // The sea shows through less in each step, and through the hole not at all.
    const cover = within(pull).mul(float(0.5).add(steps.mul(0.12)));
    material.opacityNode = max(max(white, hole), max(cover, dim.mul(0.6))).mul(within(curl));
    this.mesh = new THREE.Mesh(waterSquare(curl + 1), material);
    this.mesh.position.y = OVER;
    this.mesh.renderOrder = 1;
    this.mesh.frustumCulled = false;
  }

  update(seconds: number, open: number): void {
    this.seconds.value = seconds;
    // It opens and closes in steps as well.
    this.open.value = Math.round(open * 24) / 24;
    this.mesh.visible = open > 0.03;
  }
}
