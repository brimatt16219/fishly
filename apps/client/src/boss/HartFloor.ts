import { ORROWEN } from '@fishly/content';
import { emptyFloor, type IceFloor, plateAt, plateSpot } from '@fishly/shared';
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
  vertexColor,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { HoleShape } from '../frostspire/RimeIce';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import { HART_PACK } from './Hart';
import type { Float } from './Marks';
import { ease } from './spine';

type Vec2Node = THREE.Node<'vec2'>;
type Vec3Node = THREE.Node<'vec3'>;

const { arena } = ORROWEN;
/** Points of the baked picture of the plates, and metres across it. */
const PICTURE = { size: 256, wide: arena.radius * 2 + 1 } as const;
/** A line of light along the edge of whatever is broken, in metres. */
const EDGE = 0.14;
/** How thick the floor looks where a plate is gone, seen from the camera. */
const THICK = 0.42;
/** Seconds a tree takes to break up, and a plate to go under and to close over again. */
const GROWS = 0.28;
const OPENS = 0.35;
const CLOSES = 1.6;
const RIDGES = 34;
const MOST_LOOSE = 48;
const GRAVITY = 12;

export interface FloorHooks {
  spray: (x: number, z: number, count: number, speed: number, gold?: boolean) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
}

/** A piece of the floor that flies, or floats where a plate has gone. */
interface Loose {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  turn: number;
  spin: number;
  size: number;
  /** Seconds it still has, or the plate whose water it floats in. */
  left: number;
  plate?: number;
}

interface Tree {
  x: number;
  z: number;
  model: THREE.Group;
  at: number;
}

const color = (hex: number): THREE.UniformNode<'color', THREE.Color> =>
  uniform(new THREE.Color(hex)) as unknown as THREE.UniformNode<'color', THREE.Color>;

/**
 * The floor of the fight as a page draws it: the ridge round it, the holes and
 * the trees, and the plates that crack, go under and close over again. What
 * is open is one flat round over the ice, painted by a picture that says which
 * plate each spot belongs to, so that the edge that is seen is the edge that
 * the room goes by.
 */
export class HartFloor {
  readonly group = new THREE.Group();
  /** As it is drawn, which at the very end is not as the room has it: the hole stays until it has gone down. */
  floor: IceFloor = emptyFloor(ORROWEN);
  /** Where the light is, for its shine on the water, and how strong that is. */
  readonly heart = uniform(new THREE.Vector2(arena.x, arena.z));
  readonly shine = uniform(0);
  /** The way the camera looks across the ground, so that a far edge shows its side. */
  readonly behind = uniform(new THREE.Vector2(-Math.SQRT1_2, -Math.SQRT1_2));

  private readonly seconds = uniform(0);
  private readonly state = new Uint8Array(32 * 4);
  private readonly plates = new THREE.DataTexture(this.state, 32, 1);
  private readonly mesh: THREE.Mesh;
  /** For each plate, how cracked it is, and how open. */
  private readonly cracked = arena.plates.map(() => 0);
  private readonly open = arena.plates.map(() => 0);
  private readonly breaking = new Map<number, { from: number; at: number }>();
  private readonly holes = new Map<number, HoleShape>();
  private readonly trees = new Map<number, Tree>();
  private ridge: THREE.InstancedMesh[] = [];
  private raised = 0;
  private pieces: THREE.InstancedMesh[] = [];
  private loose: Loose[] = [];
  private warm = 4;
  private warmed: THREE.Object3D[] = [];
  private readonly pale: THREE.Material;
  private readonly matrix = new THREE.Matrix4();
  private readonly turnTo = new THREE.Quaternion();
  private readonly size = new THREE.Vector3();
  private readonly spot = new THREE.Vector3();
  private readonly tumble = new THREE.Euler();

  constructor(
    private readonly models: ModelLibrary,
    private readonly hooks: FloorHooks,
  ) {
    this.group.name = 'hart floor';
    this.plates.minFilter = THREE.NearestFilter;
    this.plates.magFilter = THREE.NearestFilter;
    const pale = new ToonMaterial({ vertexColors: true });
    pale.emissiveNode = vertexColor().rgb.mul(0.2);
    this.pale = pale;
    this.mesh = this.buildWater();
    this.group.add(this.mesh);
  }

  // ---------------------------------------------------------------- what the room says

  hear(floor: IceFloor, now: number): void {
    const was = this.floor;
    this.floor = floor;
    const kept = new Set(floor.holes.map(({ id }) => id));
    for (const [id, shape] of this.holes) {
      if (kept.has(id)) continue;
      this.group.remove(shape.group);
      this.holes.delete(id);
      this.hooks.spray(shape.group.position.x, shape.group.position.z, 6, 1.4);
    }
    for (const { id, x, z } of floor.holes) {
      if (this.holes.has(id)) continue;
      const shape = new HoleShape(x, z);
      shape.group.position.y += 0.02;
      this.holes.set(id, shape);
      this.group.add(shape.group);
      this.hooks.spray(x, z, 12, 2.2);
    }
    const stand = new Set(floor.trees.map(({ id }) => id));
    for (const [id, tree] of this.trees) if (!stand.has(id)) this.fell(id, tree);
    for (const { id, x, z } of floor.trees) if (!this.trees.has(id)) this.grow(id, x, z, now);
    for (const plate of floor.out) if (!was.out.includes(plate)) this.goesUnder(plate);
  }

  /** A plate will go: its cracks run through it until then. */
  cracks(plate: number, now: number, lands: number): void {
    this.breaking.set(plate, { from: now, at: now + lands });
  }

  private grow(id: number, x: number, z: number, now: number): void {
    if (!this.models.holds(HART_PACK)) return;
    const model = this.lit(this.models.spawn('orrowen-tree', id % 4));
    model.position.set(x, arena.y, z);
    model.rotation.y = id * 2.4;
    model.scale.setScalar(0.01);
    this.group.add(model);
    this.trees.set(id, { x, z, model, at: now });
    this.throwUp(x, z, 5, 3);
  }

  /** Antler gives back a little light of its own, so that the wood is white at every hour. */
  lit(model: THREE.Group): THREE.Group {
    for (const part of model.children) {
      if (part instanceof THREE.Mesh && part.castShadow) part.material = this.pale;
    }
    return model;
  }

  private fell(id: number, { x, z, model }: Tree): void {
    this.group.remove(model);
    this.trees.delete(id);
    this.throwUp(x, z, 9, 5);
    this.hooks.spray(x, z, 26, 4.5, true);
  }

  private goesUnder(plate: number): void {
    this.breaking.delete(plate);
    const { x, z } = plateSpot(ORROWEN, plate);
    this.hooks.splash(x, z, plate === 0 ? 46 : 22, plate === 0 ? 3.4 : 2);
    this.hooks.spray(x, z, 14, 3);
    // Pieces of it go on floating there.
    for (let i = 0; i < 3; i++) {
      const angle = plate * 1.7 + i * 2.1;
      const out = plate === 0 ? 3 : 1.3;
      this.put({
        x: x + Math.sin(angle) * out,
        y: arena.y,
        z: z + Math.cos(angle) * out,
        vx: 0,
        vy: 0,
        vz: 0,
        turn: angle,
        spin: 0.08 * (i % 2 ? 1 : -1),
        size: 0.7 + (i % 3) * 0.3,
        left: Number.POSITIVE_INFINITY,
        plate,
      });
    }
  }

  /** Pieces of the floor that fly up round a spot. */
  throwUp(x: number, z: number, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + x;
      const fast = speed * (0.5 + ((i * 7) % 5) / 8);
      this.put({
        x: x + Math.sin(angle) * 0.5,
        y: arena.y + 0.2,
        z: z + Math.cos(angle) * 0.5,
        vx: Math.sin(angle) * fast * 0.7,
        vy: fast * 1.25,
        vz: Math.cos(angle) * fast * 0.7,
        turn: angle,
        spin: 3 - (i % 5),
        size: 0.35 + (i % 3) * 0.16,
        left: 1.5,
      });
    }
  }

  private put(one: Loose): void {
    if (this.loose.length >= MOST_LOOSE) this.loose.shift();
    this.loose.push(one);
  }

  clear(): void {
    for (const { group } of this.holes.values()) this.group.remove(group);
    for (const { model } of this.trees.values()) this.group.remove(model);
    this.holes.clear();
    this.trees.clear();
    this.breaking.clear();
    this.loose = [];
    this.floor = emptyFloor(ORROWEN);
    this.open.fill(0);
    this.cracked.fill(0);
  }

  // ---------------------------------------------------------------- every frame

  update(now: number, delta: number, awake: boolean): void {
    this.seconds.value = now;
    this.build();
    if (this.warm > 0 && this.ridge.length > 0) this.warmUp();
    for (const { model, at } of this.trees.values()) {
      const up = ease((now - at) / GROWS);
      // It shoots up past its height, and settles.
      const over = up >= 1 ? 1 : up * 1.12;
      model.scale.set(0.7 + 0.3 * up, Math.max(0.02, over), 0.7 + 0.3 * up);
    }
    this.raise(delta, awake);
    this.showPlates(now, delta);
    this.fly(delta, now);
  }

  private showPlates(now: number, delta: number): void {
    let any = false;
    arena.plates.forEach((_, plate) => {
      const breaks = this.breaking.get(plate);
      const cracks = breaks ? Math.min(1, (now - breaks.from) / (breaks.at - breaks.from)) : 0;
      this.cracked[plate] = cracks;
      const isOut = this.floor.out.includes(plate);
      const was = this.open[plate] ?? 0;
      const next = isOut ? Math.min(1, was + delta / OPENS) : Math.max(0, was - delta / CLOSES);
      this.open[plate] = next;
      if (cracks > 0 || next > 0) any = true;
      this.state[plate * 4] = Math.round(cracks * 255);
      this.state[plate * 4 + 1] = Math.round(next * 255);
      if (breaks && now > breaks.at + 1) this.breaking.delete(plate);
    });
    this.mesh.visible = any || this.warm > 0;
    if (any) this.plates.needsUpdate = true;
  }

  private build(): void {
    if (this.ridge.length > 0 || !this.models.holds(HART_PACK)) return;
    const parts = (name: string, variant: number, most: number): THREE.InstancedMesh[] => {
      const spawned = this.models.spawn(name, variant);
      return spawned.children.flatMap((part) => {
        if (!(part instanceof THREE.Mesh)) return [];
        const own = part.castShadow ? this.pale : part.material;
        const mesh = new THREE.InstancedMesh(part.geometry, own, most);
        mesh.frustumCulled = false;
        mesh.receiveShadow = part.receiveShadow;
        mesh.count = 0;
        this.group.add(mesh);
        return [mesh];
      });
    };
    this.ridge = [0, 1, 2].flatMap((variant) =>
      parts('orrowen-ridge', variant, Math.ceil(RIDGES / 3)).map((mesh) => {
        mesh.userData.variant = variant;
        return mesh;
      }),
    );
    this.pieces = parts('orrowen-shard', 0, MOST_LOOSE);
  }

  /** The ridge comes up out of the ice as it wakes, one length after another. */
  private raise(delta: number, awake: boolean): void {
    const aim = awake ? 1 : 0;
    if (this.raised === aim) return;
    this.raised += Math.max(-delta * 0.5, Math.min(delta * 0.5, aim - this.raised));
    for (const mesh of this.ridge) {
      let count = 0;
      for (let i = mesh.userData.variant as number; i < RIDGES; i += 3) {
        const angle = (i / RIDGES) * Math.PI * 2;
        const up = ease(this.raised * 2 - i / RIDGES);
        if (up <= 0) continue;
        this.turnTo.setFromAxisAngle(UP, angle);
        const out = arena.radius + 0.25;
        this.spot.set(
          arena.x + Math.sin(angle) * out,
          arena.y - 0.02,
          arena.z + Math.cos(angle) * out,
        );
        this.matrix.compose(this.spot, this.turnTo, this.size.set(1, Math.max(0.05, up), 1));
        mesh.setMatrixAt(count++, this.matrix);
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private fly(delta: number, now: number): void {
    if (this.loose.length === 0 && (this.pieces[0]?.count ?? 0) === 0) return;
    this.loose = this.loose.filter((one) => {
      one.turn += one.spin * delta;
      if (one.plate !== undefined) return (this.open[one.plate] ?? 0) > 0.4;
      one.left -= delta;
      one.vy -= GRAVITY * delta;
      one.x += one.vx * delta;
      one.y += one.vy * delta;
      one.z += one.vz * delta;
      if (one.y < arena.y + 0.05 && one.vy < 0) {
        one.y = arena.y + 0.05;
        one.vx = 0;
        one.vz = 0;
        one.vy = 0;
        one.spin = 0;
      }
      return one.left > 0;
    });
    this.loose.forEach(({ x, y, z, turn, size, plate, left }, i) => {
      const bobs = plate === undefined ? 0 : Math.sin(now * 1.3 + turn * 3 + i) * 0.05 - 0.02;
      this.tumble.set(plate === undefined && y > arena.y + 0.06 ? turn * 1.7 : 0, turn, 0);
      this.turnTo.setFromEuler(this.tumble);
      const shown = size * Math.min(1, left * 3);
      this.matrix.compose(this.spot.set(x, y + bobs, z), this.turnTo, this.size.setScalar(shown));
      for (const mesh of this.pieces) mesh.setMatrixAt(i, this.matrix);
    });
    for (const mesh of this.pieces) {
      mesh.count = this.loose.length;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  /** One of each thing far under the sea for the first frames, so that no first blow stops the picture. */
  private warmUp(): void {
    if (this.warmed.length === 0) {
      this.warmed = ['orrowen-tree', 'orrowen-tines', 'orrowen-lamp'].map((name) => {
        const model = this.models.spawn(name);
        model.position.set(arena.x, -60, arena.z);
        for (const part of model.children) part.frustumCulled = false;
        this.group.add(model);
        return model;
      });
    }
    this.warm--;
    if (this.warm === 0) for (const model of this.warmed) this.group.remove(model);
  }

  // ---------------------------------------------------------------- the water

  private buildWater(): THREE.Mesh {
    const at = positionWorld.xz as unknown as Vec2Node;
    const map = texture(platePicture());
    const of = (xz: Vec2Node): THREE.Node<'vec4'> => {
      const uv = vec2(
        xz.x.sub(arena.x).div(PICTURE.wide).add(0.5),
        xz.y.sub(arena.z).div(PICTURE.wide).add(0.5),
      );
      return map.sample(uv) as unknown as THREE.Node<'vec4'>;
    };
    const stateOf = (plate: Float): THREE.Node<'vec4'> =>
      texture(this.plates).sample(
        vec2(floor(plate.mul(255).add(0.5)).add(0.5).div(32), 0.5),
      ) as unknown as THREE.Node<'vec4'>;
    const own = of(at);
    const state = stateOf(own.x as unknown as Float);
    const grain = fract(
      sin(
        floor(at.x.mul(9))
          .mul(12.99)
          .add(floor(at.y.mul(9)).mul(78.23)),
      ).mul(43758.5),
    ) as unknown as Float;
    const isOpen = step(grain.mul(0.98).add(0.01), state.y as unknown as Float);
    /** Metres to the nearest edge of the plate. */
    const edge = own.y.mul(4) as unknown as Float;
    const isIn = own.w as unknown as Float;

    // What stands behind, seen from the camera, is the side of the next plate if that is whole.
    const back = at.add((this.behind as unknown as Vec2Node).mul(THICK)) as unknown as Vec2Node;
    const next = of(back);
    const nextOpen = step(
      grain.mul(0.98).add(0.01),
      stateOf(next.x as unknown as Float).y as unknown as Float,
    );
    const isSide = float(1).sub(nextOpen.mul(next.w));

    const t = this.seconds;
    const swell = mx_noise_float(vec3(at.x.mul(0.5), at.y.mul(0.5), t.mul(0.35)));
    let water = mix(color(0x061222), color(0x0c2440), step(0.08, swell)) as Vec3Node;
    // Its light lies on the water in steps, and is broken by it.
    const away = length(at.sub(this.heart as unknown as Vec2Node)).add(swell.mul(1.6));
    const lit = (within: number): Float =>
      step(away, float(within)).mul(this.shine) as unknown as Float;
    water = mix(water, color(0x3d4a52), lit(9).mul(0.7)) as Vec3Node;
    water = mix(water, color(0x9a7440), lit(6.2).mul(step(bayerThreshold(), 0.6))) as Vec3Node;
    water = mix(water, color(PALETTE.lantern), lit(3.8).mul(step(0.1, swell))) as Vec3Node;
    const glint = step(
      0.985,
      sin(at.x.mul(2.3).add(at.y.mul(5.1)).add(t.mul(1.1)).add(swell.mul(5))),
    );
    const some = step(0.12, mx_noise_float(vec3(at.x.mul(0.7), at.y.mul(0.7), t.mul(0.2).add(9))));
    water = mix(water, color(PALETTE.iceBlue), glint.mul(some)) as Vec3Node;
    const side = mix(
      color(PALETTE.iceBlue),
      color(PALETTE.iceDeep),
      step(0.5, fract(at.x.mul(1.7).sub(at.y.mul(1.7)))),
    ) as Vec3Node;
    let colour = mix(water, side, isSide) as Vec3Node;
    // Slush along every edge.
    colour = mix(colour, color(0xffffff), step(edge, EDGE)) as Vec3Node;

    // Before it goes: cracks from the edge inwards, black with a white rim.
    const way = abs(
      fract(at.x.mul(0.42).add(mx_noise_float(vec3(at.x.mul(0.9), at.y.mul(0.9), 2)).mul(0.8))).sub(
        0.5,
      ),
    )
      .min(
        abs(
          fract(
            at.y.mul(0.38).add(mx_noise_float(vec3(at.x.mul(0.8), at.y.mul(0.8), 7)).mul(0.8)),
          ).sub(0.5),
        ),
      )
      .div(0.4) as unknown as Float;
    const cracks = state.x as unknown as Float;
    const crack = step(way, cracks.mul(0.16))
      .mul(step(edge, cracks.mul(3.4)))
      .max(step(edge, cracks.mul(0.16)))
      .mul(step(0.01, cracks));
    const shown = isOpen.max(crack).mul(isIn);
    colour = mix(color(0x061222), colour, isOpen) as Vec3Node;

    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    material.colorNode = colour;
    material.maskNode = shown.greaterThan(0.5);
    glows(material, color(PALETTE.lantern).mul(lit(3.8).mul(0.35).mul(isOpen)) as Vec3Node);
    const round = new THREE.CircleGeometry(arena.radius + 0.3, 48).rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(round, material);
    mesh.position.set(arena.x, arena.y + 0.03, arena.z);
    mesh.renderOrder = 1;
    mesh.name = 'hart water';
    return mesh;
  }
}

const UP = new THREE.Vector3(0, 1, 0);

let baked: THREE.DataTexture | undefined;
/** Which plate every spot belongs to, how far it is from the plate's edge, and whether it is on the floor at all. */
function platePicture(): THREE.DataTexture {
  if (baked) return baked;
  const { size, wide } = PICTURE;
  const data = new Uint8Array(size * size * 4);
  const { plates, radius } = arena;
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const x = ((column + 0.5) / size - 0.5) * wide;
      const z = ((row + 0.5) / size - 0.5) * wide;
      const plate = plateAt(ORROWEN, { x: arena.x + x, z: arena.z + z });
      const [ownX, ownZ] = plates[plate] ?? [0, 0];
      // To the line half way between the two spots, and to the rim.
      let edge = radius - Math.hypot(x, z);
      plates.forEach(([px, pz], other) => {
        if (other === plate) return;
        const [dx, dz] = [px - ownX, pz - ownZ];
        const past = ((x - (ownX + px) / 2) * dx + (z - (ownZ + pz) / 2) * dz) / Math.hypot(dx, dz);
        edge = Math.min(edge, -past);
      });
      const at = (row * size + column) * 4;
      data[at] = plate;
      data[at + 1] = Math.max(0, Math.min(255, Math.round((edge / 4) * 255)));
      data[at + 3] = edge >= 0 ? 255 : 0;
    }
  }
  baked = new THREE.DataTexture(data, size, size);
  baked.minFilter = THREE.NearestFilter;
  baked.magFilter = THREE.NearestFilter;
  baked.needsUpdate = true;
  return baked;
}
