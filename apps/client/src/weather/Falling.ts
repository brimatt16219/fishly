import {
  cameraProjectionMatrix,
  cameraWorldMatrix,
  float,
  floor,
  hash,
  instanceIndex,
  mix,
  mod,
  positionGeometry,
  sin,
  step,
  uniform,
  vec2,
  vec4,
} from 'three/tsl';
import * as THREE from 'three/webgpu';

/** Metres either side of the player's distance from the camera that things fall in. */
const DEPTH = 11;
/** Past the edges of the picture, so nothing starts or ends in sight. */
const MARGIN = 2;

export interface FallingKind {
  /** The most there can be at once. */
  most: number;
  /** How much of what is behind shows through, 0 to 1. */
  opacity: number;
  /** Leans along the way it moves, as a streak of rain does. */
  streaks?: boolean;
  /** Leaves out whatever is over ground where this is 0, by x and z in the world: air that belongs to one place. */
  within?: (xz: THREE.Node<'vec2'>) => THREE.Node<'float'>;
}

/** One frame of what falls. */
export interface FallingFrame {
  /** Metres a second over the world: across, up and along. */
  velocity: THREE.Vector3;
  camera: THREE.OrthographicCamera;
  /** The player's distance from the camera, in metres. */
  distance: number;
  pixelsPerMetre: number;
  /** How many there are for every 400 square metres of picture. */
  density: number;
  /** The light on them. */
  light: THREE.Color;
}

/**
 * Things that come down through the air: rain, petals, leaves, snow. Each is
 * a flat shape of whole game pixels, placed by the graphics card from its
 * number and the time, so a few hundred cost one draw and no work here.
 *
 * They fill a box fixed to the screen, however large it is, and move with
 * the world as the camera does: one that leaves by an edge comes in by the
 * other. Things nearer the camera than they are hide them.
 */
export class Falling {
  readonly mesh: THREE.InstancedMesh;
  /** Width and height of each, in game pixels. */
  readonly size = uniform(new THREE.Vector2(1, 1));
  /** Metres each swings to the side, and whether it turns over: 0 or 1. */
  readonly sway = uniform(0);
  readonly turns = uniform(0);
  readonly colors = [
    uniform(new THREE.Color(1, 1, 1)),
    uniform(new THREE.Color(1, 1, 1)),
    uniform(new THREE.Color(1, 1, 1)),
  ] as const;

  private readonly box = uniform(new THREE.Vector2(30, 20));
  /** How far everything has come, less where the camera is, across and up, in metres. */
  private readonly place = uniform(new THREE.Vector2());
  private readonly slant = uniform(0);
  private readonly perMetre = uniform(16);
  private readonly distance = uniform(60);
  private readonly seconds = uniform(0);
  private readonly light = uniform(new THREE.Color(1, 1, 1));
  private readonly gone = new THREE.Vector2();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  /** Where a game pixel's edge falls, across and up: 0, or half with an odd number of pixels. */
  private readonly edge = uniform(new THREE.Vector2());

  constructor(private readonly kind: FallingKind) {
    const material = new THREE.MeshBasicNodeMaterial();
    const own = (salt: number): THREE.Node<'float'> => hash(instanceIndex.add(salt * 1009));
    const width = this.box.x;
    const height = this.box.y;
    const swing = sin(this.seconds.mul(own(4).mul(1.2).add(0.8)).add(own(5).mul(6.283))).mul(
      this.sway,
    );
    const across = mod(own(1).mul(width).add(this.place.x).add(swing), width).sub(width.mul(0.5));
    const upward = mod(own(2).mul(height).add(this.place.y), height).sub(height.mul(0.5));
    // On whole game pixels, so its edges are as crisp as the rest.
    const snap = (value: THREE.Node<'float'>, edge: THREE.Node<'float'>) =>
      floor(value.mul(this.perMetre).sub(edge)).add(edge).div(this.perMetre);
    // Turning over shows it edge on for part of the time.
    const flat = step(
      0.35,
      sin(this.seconds.mul(own(6).mul(3).add(3)).add(own(7).mul(6.283))).abs(),
    );
    // Those that do not turn over come in two sizes, the smaller more often.
    const small = step(own(9), 0.6).mul(float(1).sub(this.turns));
    const half = (size: THREE.Node<'float'>) => floor(size.mul(0.5));
    const thin = this.turns.mul(float(1).sub(flat)).max(small);
    const wide = this.size.x.sub(half(this.size.x).mul(thin));
    const corner = positionGeometry.xy;
    const tall = this.size.y.sub(half(this.size.y).mul(small)).div(this.perMetre);
    const x = snap(across, this.edge.x)
      .add(corner.x.mul(wide).div(this.perMetre))
      .add(kind.streaks ? corner.y.mul(tall).mul(this.slant) : 0);
    const y = snap(upward, this.edge.y).add(corner.y.mul(tall));
    const z = this.distance.negate().add(own(3).mul(2).sub(1).mul(DEPTH));
    // Each is in or out as a whole, by where its corner hangs in the world.
    const there = cameraWorldMatrix.mul(vec4(across, upward, z, 1)).xz;
    const shown = kind.within ? kind.within(there as unknown as THREE.Node<'vec2'>) : float(1);
    const [left, foot] = [snap(across, this.edge.x), snap(upward, this.edge.y)];
    material.vertexNode = cameraProjectionMatrix.mul(
      vec4(vec2(mix(left, x, shown), mix(foot, y, shown)), z, 1),
    );

    const pick = own(8);
    const [first, second, third] = this.colors;
    const color = first
      .mul(step(pick, 0.34))
      .add(second.mul(step(0.34, pick)).mul(step(pick, 0.67)))
      .add(third.mul(step(0.67, pick)));
    material.colorNode = color.mul(this.light);
    material.opacity = kind.opacity;
    // Drawn after the sea, and kept out of the depth picture so that the
    // outline pass draws no line round them.
    material.transparent = true;
    material.depthWrite = false;
    material.fog = false;

    const shape = new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0);
    this.mesh = new THREE.InstancedMesh(shape, material, kind.most);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    this.mesh.count = 1;
    this.mesh.visible = false;
  }

  setColors(colors: readonly [number, number, number]): void {
    colors.forEach((color, index) => {
      this.colors[index]?.value.set(color);
    });
  }

  update(delta: number, seconds: number, frame: FallingFrame): void {
    const { camera } = frame;
    const width = camera.right - camera.left + MARGIN;
    const height = camera.top - camera.bottom + MARGIN;
    const count = Math.min(this.kind.most, Math.round((frame.density * width * height) / 400));
    this.mesh.visible = count > 0;
    if (count === 0) return;
    this.mesh.count = count;

    this.right.setFromMatrixColumn(camera.matrixWorld, 0);
    this.up.setFromMatrixColumn(camera.matrixWorld, 1);
    const across = frame.velocity.dot(this.right);
    const upward = frame.velocity.dot(this.up);
    this.gone.x += across * delta;
    this.gone.y += upward * delta;
    // Streaks lie along the way they fall, as it looks on the screen.
    this.slant.value = Math.abs(upward) > 0.01 ? across / upward : 0;
    this.box.value.set(width, height);
    // Kept small: a graphics card loses the fine part of a large number.
    this.place.value.set(
      (this.gone.x - camera.position.dot(this.right)) % width,
      (this.gone.y - camera.position.dot(this.up)) % height,
    );
    this.perMetre.value = frame.pixelsPerMetre;
    this.distance.value = frame.distance;
    this.seconds.value = seconds % 3600;
    this.light.value.copy(frame.light);
    const odd = (metres: number): number =>
      Math.round(metres * frame.pixelsPerMetre) % 2 === 0 ? 0 : 0.5;
    this.edge.value.set(odd(camera.right - camera.left), odd(camera.top - camera.bottom));
  }
}
