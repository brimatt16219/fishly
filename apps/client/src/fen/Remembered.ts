import {
  attribute,
  cameraViewMatrix,
  cos,
  dot,
  float,
  floor,
  mix,
  mx_noise_float,
  positionLocal,
  positionWorld,
  sin,
  step,
  uniform,
  uniformArray,
  vec3,
  vec4,
  vertexColor,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { glows } from '../render/glow';
import { OUTLINE, outlined } from '../render/outline';
import { settledView } from '../render/settledView';

/** One thing the Fen remembers: a model of the past, and where it was. */
export interface Memory {
  model: string;
  variant?: number;
  x: number;
  /** How high its foot is over the water. */
  y?: number;
  z: number;
  /** Radians. */
  turn?: number;
  scale?: number;
  /** Metres it hangs to the right of its place on the screen, whichever way the camera looks. */
  aside?: number;
  /** Turns round and round, as dancers do. Each begins somewhere else. */
  spins?: boolean;
}

/** The most things one set may have that move or go dark by themselves. */
const MOST = 40;

/** How far over the still water a picture in it is laid, so that no wave covers it. */
const OVER = 0.34;
/** What lies nearer in the picture is laid this much nearer, for each metre. */
const ORDER = 0.004;
/** The colour of a window with no light behind it. */
const DARK_GLASS = [0.07, 0.1, 0.24] as const;
/** How fast dancers turn, in radians a second. */
const SPIN = 0.85;
/** How much of a wall is seen, for each part of a window. */
const WALL_SHARE = 0.72;

/**
 * Things that are not there any more, all drawn together. One number for each
 * set says how it is seen: at -1 it lies in the water as its own reflection,
 * upside down with nothing above it; at 1 it stands; and it swings from the
 * one to the other through the surface.
 *
 * It is ordinary geometry, not a mirror. The height of every corner is
 * multiplied by that number, and a corner that comes out under the water
 * slides towards the camera until it lies on it, which is just where its
 * reflection would show, as the camera has no perspective. So it costs two
 * draws for a whole village, turns with the camera and works on every quality
 * level.
 */
export class Remembered {
  readonly group = new THREE.Group();
  /** -1 lying in the water, 1 standing. */
  readonly stand = uniform(-1);
  /** How clearly it is seen, 0 to 1. */
  readonly strength = uniform(0);
  /** How ruffled the water is, 0 to 1: it tears a picture lying in it. */
  readonly ruffle = uniform(0);
  private readonly settled = uniform(settledView.shift);
  /** Turns the colours into another light: how much, and which. */
  readonly wash = uniform(new THREE.Color(1, 1, 1));

  /** Where each stands now, as (x, height of its foot, z, turn), and how large and how lit it is. */
  private readonly poses = uniformArray(
    Array.from({ length: MOST }, () => new THREE.Vector4(0, 0, 0, 0)),
  );
  private readonly states = uniformArray(
    Array.from({ length: MOST }, () => new THREE.Vector2(1, 1)),
  );
  private readonly seconds = uniform(0);
  private readonly toCamera = uniform(new THREE.Vector3(0, 1, 0));
  private readonly rightward = uniform(new THREE.Vector3(1, 0, 0));

  constructor(models: ModelLibrary, memories: readonly Memory[], glowing = 0.5) {
    if (memories.length > MOST) throw new Error('Too many things to remember at once');
    memories.forEach(({ x, y = 0, z, turn = 0 }, i) => {
      this.move(i, x, y, z, turn);
    });
    const geometry = joined(models, memories);
    // The nearest surface first, with nothing drawn, so that a see-through
    // house shows its near side and not the walls behind it.
    const depth = new THREE.MeshBasicNodeMaterial();
    depth.colorWrite = false;
    const seen = new THREE.MeshBasicNodeMaterial();
    for (const material of [depth, seen]) {
      material.side = THREE.DoubleSide;
      // Counted as see-through so that it is drawn after the sea.
      material.transparent = true;
      material.positionNode = this.place();
    }
    seen.depthWrite = false;
    const lit = attribute<'float'>('lit', 'float').mul(this.state().y);
    // A window that has gone dark is as blue as the wall round it.
    const own = vertexColor().rgb;
    const glass = attribute<'float'>('lit', 'float').sub(lit);
    const colour = mix(own, vec3(...DARK_GLASS), glass);
    seen.colorNode = mix(colour.mul(this.wash), colour, lit);
    seen.opacityNode = this.shown(lit);
    glows(seen, colour.mul(lit).mul(this.strength).mul(glowing));
    outlined(seen, OUTLINE.dark);
    [depth, seen].forEach((material, i) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      mesh.renderOrder = 1 + i;
      this.group.add(mesh);
    });
    this.group.visible = false;
  }

  /** Stands one of them somewhere, by its place in the list. */
  move(index: number, x: number, y: number, z: number, turn: number): void {
    (this.poses.array[index] as THREE.Vector4).set(x, y, z, turn);
  }

  /** How large one of them is, 0 for not there, and how brightly its windows are lit. */
  set(index: number, size: number, light = 1): void {
    (this.states.array[index] as THREE.Vector2).set(size, light);
  }

  update(camera: THREE.Camera, seconds: number): void {
    this.group.visible = this.strength.value > 0.01;
    if (!this.group.visible) return;
    this.seconds.value = seconds;
    camera.getWorldDirection(this.toCamera.value).negate();
    this.rightward.value.setFromMatrixColumn(camera.matrixWorld, 0);
  }

  private pose(): THREE.Node<'vec4'> {
    const which = attribute<'float'>('which', 'float').toInt();
    return this.poses.element(which) as unknown as THREE.Node<'vec4'>;
  }

  private state(): THREE.Node<'vec2'> {
    const which = attribute<'float'>('which', 'float').toInt();
    return this.states.element(which) as unknown as THREE.Node<'vec2'>;
  }

  private place(): THREE.Node<'vec3'> {
    const base = this.pose();
    const ways = attribute<'vec2'>('ways', 'vec2');
    const [aside, spins] = [ways.x, ways.y];
    const angle = this.seconds.mul(SPIN).add(base.x.mul(1.7)).mul(step(0.5, spins)).add(base.w);
    const own = positionLocal.mul(this.state().x);
    const [c, s] = [cos(angle), sin(angle)];
    const x = own.x.mul(c).add(own.z.mul(s));
    const z = own.z.mul(c).sub(own.x.mul(s));
    const height = own.y.add(base.y).mul(this.stand);
    const under = step(height, 0);
    // In the water it sways a little, more the deeper it hangs.
    const sway = sin(this.seconds.mul(0.9).add(height.mul(1.3)).add(base.x))
      .mul(height.abs())
      .mul(0.018)
      .mul(this.ruffle.add(0.6))
      .mul(under);
    const at = vec3(x, height, z)
      .add(vec3(base.x, 0, base.z))
      .add(this.rightward.mul(aside.add(sway)));
    const nearness = dot(vec3(x, height, z), this.toCamera);
    const slide = height.negate().div(this.toCamera.y).add(OVER).add(nearness.add(10).mul(ORDER));
    return at.add(this.toCamera.mul(slide.mul(under)));
  }

  /** How much of a pixel is covered. Wind lays streaks of plain water across a picture lying in it. */
  private shown(lit: THREE.Node<'float'>): THREE.Node<'float'> {
    // Where a pixel is across and up the screen, in metres, measured from the
    // world so that the streaks stay put as the camera moves.
    const onScreen = cameraViewMatrix.mul(vec4(positionWorld, 0));
    const row = floor(onScreen.y.add(this.settled.y).mul(8)).div(8);
    const streak = step(
      this.ruffle.mul(0.8).sub(0.8),
      mx_noise_float(
        vec3(onScreen.x.add(this.settled.x).mul(0.14), row.mul(3.1), this.seconds.mul(0.35)),
      ),
    );
    const whole = mix(streak, float(1), step(0, this.stand));
    return mix(this.strength.mul(WALL_SHARE), this.strength.mul(1.5).min(1), lit)
      .mul(whole)
      .clamp(0, 1);
  }
}

/** Every memory in one shape: corners as metres from their own foot, and which one they belong to. */
function joined(models: ModelLibrary, memories: readonly Memory[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const colours: number[] = [];
  const which: number[] = [];
  const ways: number[] = [];
  const lit: number[] = [];
  const point = new THREE.Vector3();
  for (const [number, memory] of memories.entries()) {
    const { model, variant = 0, scale = 1, aside = 0, spins } = memory;
    for (const { slot, geometry } of models.partsOf(model, variant)) {
      const position = geometry.getAttribute('position');
      const colour = geometry.getAttribute('color');
      const { index } = geometry;
      for (let i = 0; i < (index?.count ?? position.count); i++) {
        const at = index ? index.getX(i) : i;
        point.fromBufferAttribute(position, at).multiplyScalar(scale);
        positions.push(point.x, point.y, point.z);
        colours.push(colour.getX(at), colour.getY(at), colour.getZ(at));
        which.push(number);
        ways.push(aside, spins ? 1 : 0);
        lit.push(slot === 'window' || slot === 'lamp' || slot === 'flame' ? 1 : 0);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.setAttribute('which', new THREE.Float32BufferAttribute(which, 1));
  geometry.setAttribute('ways', new THREE.Float32BufferAttribute(ways, 2));
  geometry.setAttribute('lit', new THREE.Float32BufferAttribute(lit, 1));
  return geometry;
}
