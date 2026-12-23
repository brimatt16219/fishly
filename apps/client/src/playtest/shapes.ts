import type { PoolRules } from '@fishly/content';
import { atan, float, floor, fract, length, max, step, uniform, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';

/**
 * Plain shapes for the rough tests, and nothing more: flat paint on the water,
 * with no model and no light on it. Every pixel is drawn or not, as in the
 * rest of the picture.
 */

type Float = THREE.Node<'float'>;
/** Over the highest wave, in metres. */
export const OVER = 0.22;

const colour = (hex: number) => {
  const { r, g, b } = new THREE.Color(hex);
  return vec3(r, g, b);
};

function flatPaint(): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  material.fog = false;
  material.side = THREE.DoubleSide;
  return material;
}

/** One plain colour, over the sea. */
export function plain(hex: number): THREE.MeshBasicNodeMaterial {
  const material = flatPaint();
  material.colorNode = colour(hex);
  return material;
}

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
 * The three rings of a whirlpool. Each is told by its shape: pale arms that
 * all bend one way; darker water with spokes that run inward; and black, with
 * a hard white edge.
 */
export class PoolRings {
  readonly mesh: THREE.Mesh;
  private readonly seconds = uniform(0);

  constructor({ curl, pull, black }: PoolRules) {
    const now = this.seconds as unknown as Float;
    const at = uv();
    const far = length(at);
    // As headings go: 0 along +z, growing towards +x, which is the way the water turns.
    const turn = atan(at.x, at.y).div(Math.PI * 2);
    const within = (radius: number): Float => step(far, float(radius));
    const line = (radius: number, wide: number): Float => step(far.sub(radius).abs(), float(wide));
    // It moves on twos, as everything here does.
    const beat = floor(now.mul(12)).div(12);
    const arms = fract(turn.mul(5).add(far.mul(0.055)).sub(beat.mul(0.22)));
    const curls = step(arms, 0.17)
      .mul(within(curl))
      .mul(step(float(pull), far));
    const rim = step(fract(turn.mul(28).sub(beat.mul(0.6))), 0.6).mul(line(curl - 0.4, 0.4));
    // Dashes that run inward along nine spokes, bent the same way.
    const spoke = step(fract(turn.mul(9).add(far.mul(0.03)).sub(beat.mul(0.5))), 0.1);
    const runs = step(fract(far.mul(0.16).add(beat.mul(1.3))), 0.62);
    const spokes = spoke
      .mul(runs)
      .mul(within(pull))
      .mul(step(float(black), far));
    const edge = max(line(pull, 0.3), line(pull - 1.2, 0.25));
    const hole = within(black);
    const white = max(line(black, 0.45), line(black + 1, 0.2));
    const foam = max(max(curls, rim), max(spokes, max(edge, white)));

    const material = flatPaint();
    const dark = hole.greaterThan(0).select(colour(0x070b16), colour(0x123a5c));
    material.colorNode = foam.greaterThan(0).select(colour(0xf4fbf6), dark);
    // The nearer the middle, the more of the sea is covered.
    const depth = float(pull)
      .sub(far)
      .div(pull - black)
      .clamp(0, 1)
      .mul(0.45)
      .add(0.35);
    const covered = max(foam, max(hole, within(pull).mul(depth)));
    material.maskNode = covered.greaterThan(bayerThreshold());
    this.mesh = new THREE.Mesh(waterSquare(curl + 1), material);
    this.mesh.position.y = OVER;
    this.mesh.renderOrder = 1;
    this.mesh.frustumCulled = false;
  }

  update(seconds: number): void {
    this.seconds.value = seconds;
  }
}

/** What the great thing is: a grey plate with two wings and a tail. */
export class Plate {
  readonly root = new THREE.Group();
  private readonly tint = uniform(new THREE.Color(0x59687a));
  private readonly cover = uniform(1);

  constructor() {
    const body = flatPaint();
    body.colorNode = this.tint as unknown as THREE.Node<'vec3'>;
    body.maskNode = (this.cover as unknown as Float).greaterThan(bayerThreshold());
    const edge = flatPaint();
    edge.colorNode = colour(0xe6eef2);
    edge.maskNode = body.maskNode;
    const outline: [number, number][] = [
      [0, 9],
      [3, 6],
      [10, -2],
      [9, -4],
      [2.5, -5],
      [0.5, -8],
      [0, -12],
    ];
    const both = (grow: number): THREE.Shape => {
      const right = outline.map(([x, z]) => new THREE.Vector2(x + (x > 0 ? grow : 0), z + grow));
      const left = outline.map(([x, z]) => new THREE.Vector2(-x - (x > 0 ? grow : 0), z + grow));
      return new THREE.Shape([...right, ...left.reverse()]);
    };
    const flat = (shape: THREE.Shape, material: THREE.Material, over: number): THREE.Mesh => {
      const geometry = new THREE.ShapeGeometry(shape);
      geometry.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.y = OVER + over * 0.05;
      mesh.renderOrder = 2 + over;
      return mesh;
    };
    this.root.add(flat(both(0.35), edge, 0), flat(both(0), body, 1));
    // Two eyes, so that its front is known.
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.CircleGeometry(0.55, 8), plain(0xffd84a));
      eye.rotation.x = -Math.PI / 2;
      eye.position.set(side * 1.7, OVER + 0.1, 5.4);
      eye.renderOrder = 4;
      this.root.add(eye);
    }
    for (const child of this.root.children) child.frustumCulled = false;
  }

  show(hex: number, cover: number): void {
    this.tint.value.setHex(hex);
    this.cover.value = cover;
  }
}

/** A place that is about to be struck: an edge, and a fill that reaches it as it lands. */
export class StrikeMark {
  readonly root = new THREE.Group();
  private readonly fill: THREE.Mesh;

  constructor(radius: number, paints: { edge: THREE.Material; fill: THREE.Material }) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.35, radius, 28), paints.edge);
    this.fill = new THREE.Mesh(new THREE.CircleGeometry(radius, 28), paints.fill);
    for (const mesh of [ring, this.fill]) {
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = OVER + 0.12;
      mesh.renderOrder = 5;
      mesh.frustumCulled = false;
      this.root.add(mesh);
    }
  }

  /** `share` of its warning that is over, in eight steps. */
  show(share: number): void {
    const size = Math.max(0.01, Math.floor(share * 8) / 8);
    this.fill.scale.set(size, size, 1);
  }

  drop(): void {
    this.root.removeFromParent();
    this.root.traverse((one) => {
      if (one instanceof THREE.Mesh) one.geometry.dispose();
    });
  }
}

/** Half of the sea under it shows through. */
export function dotted(hex: number, cover: number): THREE.MeshBasicNodeMaterial {
  const material = plain(hex);
  material.maskNode = float(cover).greaterThan(bayerThreshold());
  return material;
}

/** A straight line between two spots: a stretched box. */
export function rope(material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 1), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return mesh;
}

export function stretch(mesh: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3): void {
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.lookAt(to);
  mesh.scale.set(1, 1, Math.max(0.01, from.distanceTo(to)));
}

/** Somebody who stands in for a player: a coat and a head. */
export function standIn(coat: number): THREE.Group {
  const root = new THREE.Group();
  const solid = (hex: number): THREE.MeshBasicNodeMaterial => {
    const material = new THREE.MeshBasicNodeMaterial();
    material.colorNode = colour(hex);
    return material;
  };
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.4), solid(coat));
  body.position.y = 0.55;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.42), solid(0xe8b98a));
  head.position.y = 1.35;
  root.add(body, head);
  return root;
}
