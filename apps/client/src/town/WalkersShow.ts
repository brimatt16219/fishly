import {
  FOLLOWERS,
  SEA,
  type TownId,
  WALKERS,
  type WalkerThing,
  WORLD_RULES,
} from '@fishly/content';
import { followerAt, layDay, type WalkerDay, type WalkerStand, walkerAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { buildBlobShadow } from '../character/BlobShadow';
import { buildOf, dress, type Limb } from '../character/dress';
import type { Pose } from '../character/pose';
import type { ModelLibrary } from '../models/ModelLibrary';
import { ToonMaterial } from '../render/toon';
import { isInArms, nod, walkerPose } from './walkerPoses';

/**
 * The people of a town who go about their day. However many there are, all of
 * them are one shape with one skeleton: every corner of it belongs wholly to
 * one bone, and the bones of everybody are moved each frame to where the hour
 * has them. So a town full of people is one thing to draw, and one shadow, and
 * they are dressed out of what players wear with no model of their own.
 */

const HOUR = WORLD_RULES.dayLengthSeconds / 24;
/** They are there once the player is so near the middle of their town, and gone past the other, in metres. */
const COMES_WITHIN = 120;
const GOES_BEYOND = 150;
/** Somebody this near gets a nod, in metres, and not again before so many seconds. */
const NODS_WITHIN = 2.8;
const NODS_AGAIN = 20;
/** How far a head turns to whoever comes by, in radians, and how quickly it and a body do. */
const MOST_TURN = 1.15;
const HEAD_RATE = 6;
const BODY_RATE = 9;

/** The joints of a figure, as `Character` has them: metres from the ground, or from the joint they hang from. */
const HIP = 0.66;
const THIGH = 0.34;
const SHOULDER = 0.54;
const NECK = 0.6;
const ARM = 0.3;
/** Where what is held in both arms is, from the hip. */
const IN_ARMS = { y: 0.27, z: 0.4 } as const;
/** Where a yoke lies, from the hip: across the shoulders, behind the neck. */
const ON_SHOULDERS = { y: 0.63, z: -0.12 } as const;
/** How quickly what follows somebody goes round a corner after them, and from how far off it is simply there, in metres. */
const TRAILS = { rate: 7, within: 2 } as const;
/** Who does not look up from what they are at. */
const BUSY: readonly string[] = ['mend', 'hop', 'play'];

const JOINTS = [
  'root',
  'hips',
  'torso',
  'head',
  'shoulderL',
  'elbowL',
  'shoulderR',
  'elbowR',
  'hipL',
  'kneeL',
  'hipR',
  'kneeR',
] as const;
type Joint = (typeof JOINTS)[number];

/** The joint each hangs from. */
const PARENT: Readonly<Record<Exclude<Joint, 'root'>, Joint>> = {
  hips: 'root',
  torso: 'hips',
  head: 'torso',
  shoulderL: 'torso',
  elbowL: 'shoulderL',
  shoulderR: 'torso',
  elbowR: 'shoulderR',
  hipL: 'hips',
  kneeL: 'hipL',
  hipR: 'hips',
  kneeR: 'hipR',
};
/** The joints each limb's shape hangs from. */
const WORN_ON: Readonly<Record<Limb, readonly Joint[]>> = {
  torso: ['torso'],
  hips: ['hips'],
  head: ['head'],
  upper: ['shoulderL', 'shoulderR'],
  lower: ['elbowL', 'elbowR'],
  thigh: ['hipL', 'hipR'],
  shin: ['kneeL', 'kneeR'],
};

/** A piece of the one shape on its way in, and the number of the bone that moves it. */
interface Layer {
  geometry: THREE.BufferGeometry;
  bone: number;
}

/** Somebody, or something that goes with them. */
interface Figure {
  id: string;
  size: number;
  stand: (hour: number) => WalkerStand;
  bones: Partial<Record<Joint, THREE.Bone>> & { root: THREE.Bone };
  things: { id: WalkerThing; bone: THREE.Bone }[];
  /** How they face and look now, eased from how they did. */
  facing: number | undefined;
  headYaw: number;
  noddedAt: number;
  offset: number;
}

/** What is left out of a crowd where drawing is dear. */
const inTown = <T extends { town: TownId; spare?: true }>(
  list: readonly T[],
  town: TownId,
  isThin: boolean,
): T[] => list.filter((one) => one.town === town && !(isThin && one.spare));

const middleOf = (town: string): { x: number; z: number } | undefined =>
  SEA.places.find(({ id }) => id === town);

const towards = (from: number, to: number, share: number): number => {
  const by = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + by * share;
};

/** Everybody of one town, as one shape. */
class Crowd {
  readonly mesh: THREE.SkinnedMesh;
  readonly figures: Figure[] = [];
  /** A round dark patch under each, for where no shadows are cast. */
  readonly patches: THREE.InstancedMesh;
  private readonly bones: THREE.Bone[] = [];
  private readonly place = new THREE.Matrix4();

  constructor(
    readonly town: TownId,
    readonly isThin: boolean,
    models: ModelLibrary,
    material: THREE.Material,
  ) {
    const layers: Layer[] = [];
    const days = new Map<string, WalkerDay>();
    const middle = middleOf(town) ?? { x: 0, z: 0 };
    for (const walker of inTown(WALKERS, town, isThin)) {
      const day = layDay(walker, middle, HOUR);
      days.set(walker.id, day);
      const { id, look, model, size = 1 } = walker;
      const stand = (hour: number): WalkerStand => walkerAt(day, hour);
      const figure = this.begin(id, size, stand);
      if (model) this.wear(layers, models, model, figure.bones.root);
      if (!look) continue;
      this.joints(figure, buildOf(look));
      for (const [limb, geometry] of dress(look, models)) {
        for (const joint of WORN_ON[limb]) {
          layers.push({ geometry, bone: this.bones.indexOf(figure.bones[joint] as THREE.Bone) });
        }
      }
      for (const thing of new Set(day.pieces.flatMap(({ with: held }) => held ?? []))) {
        const bone = this.bone(figure.bones.root);
        this.wear(layers, models, `walker-${thing}`, bone);
        this.hold(figure, thing, bone);
      }
    }
    for (const follower of inTown(FOLLOWERS, town, isThin)) {
      const day = days.get(follower.after);
      if (!day || !follower.model) continue;
      const stand = (hour: number): WalkerStand => followerAt(follower, day, hour);
      const figure = this.begin(follower.id, follower.size ?? 1, stand);
      this.wear(layers, models, follower.model, figure.bones.root);
    }
    this.mesh = new THREE.SkinnedMesh(joined(layers), material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    // They are all over the town, and one shape: what is drawn of it is never known beforehand.
    this.mesh.frustumCulled = false;
    const upright = this.bones.map(() => new THREE.Matrix4());
    this.mesh.add(...this.figures.map(({ bones }) => bones.root));
    this.mesh.bind(new THREE.Skeleton(this.bones, upright), new THREE.Matrix4());
    const patch = buildBlobShadow(0.42);
    this.patches = new THREE.InstancedMesh(
      patch.geometry,
      patch.material as THREE.Material,
      Math.max(1, this.figures.length),
    );
    this.patches.renderOrder = patch.renderOrder;
    this.patches.frustumCulled = false;
  }

  private bone(parent?: THREE.Bone): THREE.Bone {
    const bone = new THREE.Bone();
    parent?.add(bone);
    this.bones.push(bone);
    return bone;
  }

  private begin(id: string, size: number, stand: Figure['stand']): Figure {
    const root = this.bone();
    const figure: Figure = {
      id,
      size,
      stand,
      bones: { root },
      things: [],
      facing: undefined,
      headYaw: 0,
      noddedAt: Number.NEGATIVE_INFINITY,
      offset: this.figures.length * 1.7,
    };
    this.figures.push(figure);
    return figure;
  }

  private joints({ bones }: Figure, { width, arm, leg }: ReturnType<typeof buildOf>): void {
    for (const joint of JOINTS) {
      if (joint !== 'root') bones[joint] = this.bone(bones[PARENT[joint]]);
    }
    const [shoulder, hip] = [width / 2 + arm / 2, leg / 2 + 0.03];
    bones.head?.position.set(0, NECK, 0);
    bones.shoulderL?.position.set(shoulder, SHOULDER, 0);
    bones.shoulderR?.position.set(-shoulder, SHOULDER, 0);
    bones.elbowL?.position.set(0, -ARM, 0);
    bones.elbowR?.position.set(0, -ARM, 0);
    bones.hipL?.position.set(hip, 0, 0);
    bones.hipR?.position.set(-hip, 0, 0);
    bones.kneeL?.position.set(0, -THIGH, 0);
    bones.kneeR?.position.set(0, -THIGH, 0);
  }

  /** Puts a thing where it is held: before the chest, in the fist, or on the ground. */
  private hold({ bones, things }: Figure, id: WalkerThing, bone: THREE.Bone): void {
    if (isInArms(id)) {
      bones.torso?.add(bone);
      bone.position.set(0, IN_ARMS.y, IN_ARMS.z);
    } else if (id === 'yoke') {
      bones.torso?.add(bone);
      bone.position.set(0, ON_SHOULDERS.y, ON_SHOULDERS.z);
    } else if (id !== 'net') {
      bones.elbowR?.add(bone);
      bone.position.set(0, -ARM, 0);
    }
    things.push({ id, bone });
  }

  private wear(layers: Layer[], models: ModelLibrary, model: string, to: THREE.Bone): void {
    const bone = this.bones.indexOf(to);
    for (const { geometry } of models.partsOf(model)) layers.push({ geometry, bone });
  }

  /** Has everybody where the hour has them. */
  update(
    hour: number,
    seconds: number,
    delta: number,
    player: { x: number; z: number },
    casts: boolean,
  ): void {
    this.figures.forEach((figure, i) => {
      const { bones, size } = figure;
      const { root } = bones;
      const stand = figure.stand(hour);
      root.visible = !stand.away;
      this.place.makeScale(0, 0, 0);
      if (stand.away) {
        root.scale.setScalar(0);
        this.patches.setMatrixAt(i, this.place);
        return;
      }
      figure.facing =
        figure.facing === undefined
          ? stand.facing
          : towards(figure.facing, stand.facing, 1 - Math.exp(-BODY_RATE * delta));
      const { x, z } = root.position;
      const trails =
        !bones.hips && Math.hypot(stand.x - x, stand.z - z) < TRAILS.within
          ? 1 - Math.exp(-TRAILS.rate * delta)
          : 1;
      root.position.set(x + (stand.x - x) * trails, stand.y, z + (stand.z - z) * trails);
      root.rotation.y = figure.facing;
      root.scale.setScalar(size);
      this.place.makeTranslation(stand.x, stand.y + 0.03, stand.z);
      if (bones.hips) this.patches.setMatrixAt(i, this.place);
      else if (stand.doing === 'walk' && figure.id !== 'snail') {
        // A gull runs in small hops, and leaves are never quite down. A snail is.
        root.position.y += Math.abs(Math.sin((seconds + figure.offset) * 11)) * 0.07;
      }
      if (!bones.hips) {
        this.patches.setMatrixAt(i, this.place.makeScale(0, 0, 0));
        return;
      }
      const pose = walkerPose(stand, size, figure.offset);
      this.greet(figure, stand, pose, seconds, delta, player);
      apply(bones, pose);
      this.carry(figure, stand, pose, seconds);
    });
    this.patches.visible = !casts;
    this.patches.instanceMatrix.needsUpdate = true;
  }

  /** Looks at whoever comes close, and nods, unless their hands or their minds are full. */
  private greet(
    figure: Figure,
    { doing, x, z }: WalkerStand,
    pose: Pose,
    seconds: number,
    delta: number,
    player: { x: number; z: number },
  ): void {
    const [dx, dz] = [player.x - x, player.z - z];
    const isNear = Math.hypot(dx, dz) < NODS_WITHIN && !BUSY.includes(doing);
    const aside = Math.atan2(dx, dz) - (figure.facing ?? 0);
    const turned = Math.atan2(Math.sin(aside), Math.cos(aside));
    const sees = isNear && Math.abs(turned) < 2;
    if (sees && seconds - figure.noddedAt > NODS_AGAIN) figure.noddedAt = seconds;
    const target = sees ? Math.max(-MOST_TURN, Math.min(MOST_TURN, turned)) : 0;
    figure.headYaw += (target - figure.headYaw) * (1 - Math.exp(-HEAD_RATE * delta));
    // What the head does by itself gives way to it.
    const own = 1 - Math.min(1, Math.abs(figure.headYaw));
    pose.headYaw = pose.headYaw * own + figure.headYaw;
    pose.headPitch = pose.headPitch * own + nod(seconds - figure.noddedAt - 0.35);
  }

  /** Shows what they have in their hands, upright if it is in a fist. */
  private carry(figure: Figure, stand: WalkerStand, pose: Pose, seconds: number): void {
    for (const { id, bone } of figure.things) {
      bone.scale.setScalar(stand.with === id ? 1 : 0);
      if (stand.with !== id || isInArms(id) || id === 'net' || id === 'yoke') continue;
      const upright = pose.armRSwing + pose.armRElbow - pose.lean;
      const swings = Math.sin(((seconds + figure.offset) / 1.5) * Math.PI * 2);
      if (id === 'broom') {
        const sweeps = stand.doing === 'sweep';
        bone.position.y = sweeps ? -ARM + 0.08 : -ARM + 0.32;
        bone.rotation.set(upright - (sweeps ? 0.3 : 0), 0, sweeps ? swings * 0.3 : 0);
      } else if (id === 'lead') {
        bone.rotation.set(upright, 0, 0);
      } else {
        // A rod is carried over the shoulder, and held out over the water.
        bone.rotation.set(upright + (stand.doing === 'fish' ? 0.85 : -0.35), 0, 0);
      }
    }
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.skeleton.dispose();
    this.mesh.removeFromParent();
    this.patches.geometry.dispose();
    (this.patches.material as THREE.Material).dispose();
    this.patches.dispose();
    this.patches.removeFromParent();
  }
}

/** Sets the joints of a figure as `Character` does its own. */
function apply(bones: Figure['bones'], pose: Pose): void {
  bones.hips?.position.set(pose.sway, HIP + pose.bob, 0);
  bones.torso?.rotation.set(pose.lean, pose.twist, 0);
  bones.head?.rotation.set(pose.headPitch, pose.headYaw, 0, 'YXZ');
  bones.shoulderL?.rotation.set(-pose.armLSwing, 0, pose.armLOut);
  bones.elbowL?.rotation.set(-pose.armLElbow, 0, 0);
  bones.shoulderR?.rotation.set(-pose.armRSwing, 0, -pose.armROut);
  bones.elbowR?.rotation.set(-pose.armRElbow, 0, 0);
  bones.hipL?.rotation.set(-pose.legLSwing, 0, 0);
  bones.kneeL?.rotation.set(pose.legLKnee, 0, 0);
  bones.hipR?.rotation.set(-pose.legRSwing, 0, 0);
  bones.kneeR?.rotation.set(pose.legRKnee, 0, 0);
}

/** All pieces in one shape, each corner belonging wholly to its piece's bone. */
function joined(layers: readonly Layer[]): THREE.BufferGeometry {
  const counts = layers.map(({ geometry }) => geometry.getAttribute('position').count);
  const corners = counts.reduce((sum, count) => sum + count, 0);
  const positions = new Float32Array(corners * 3);
  const normals = new Float32Array(corners * 3);
  const colours = new Float32Array(corners * 3);
  const bones = new Uint16Array(corners * 4);
  const weights = new Float32Array(corners * 4);
  const index: number[] = [];
  let corner = 0;
  for (const { geometry, bone } of layers) {
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const colour = geometry.getAttribute('color');
    for (let i = 0; i < position.count; i++) {
      const at = corner + i;
      positions.set([position.getX(i), position.getY(i), position.getZ(i)], at * 3);
      normals.set([normal.getX(i), normal.getY(i), normal.getZ(i)], at * 3);
      colours.set([colour.getX(i), colour.getY(i), colour.getZ(i)], at * 3);
      bones[at * 4] = bone;
      weights[at * 4] = 1;
    }
    const { index: source } = geometry;
    const count = source?.count ?? position.count;
    for (let i = 0; i < count; i++) index.push(corner + (source ? source.getX(i) : i));
    corner += position.count;
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  shape.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  shape.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  shape.setAttribute('skinIndex', new THREE.BufferAttribute(bones, 4));
  shape.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4));
  shape.setIndex(index);
  return shape;
}

export interface WalkersNow {
  hour: number;
  /** Page seconds, and how many since the last frame. */
  seconds: number;
  delta: number;
  player: { x: number; z: number };
  /** Drawing is dear: whoever can be spared stays at home. */
  isThin: boolean;
  /** Whether shadows are cast. */
  casts: boolean;
}

/** The people who go about their day in whichever town the player is in. */
export class WalkersShow {
  readonly group = new THREE.Group();
  private readonly material = new ToonMaterial({ vertexColors: true });
  private readonly towns = [...new Set(WALKERS.map(({ town }) => town))].flatMap((id) => {
    const middle = middleOf(id);
    return middle ? [{ id, ...middle }] : [];
  });
  private crowd: Crowd | undefined;

  constructor(private readonly models: ModelLibrary) {
    this.group.name = 'walkers';
  }

  /** Who is about, and where, for tests. */
  get about(): { id: string; x: number; z: number }[] {
    return (this.crowd?.figures ?? [])
      .filter(({ bones }) => bones.root.visible)
      .map(({ id, bones: { root } }) => ({ id, x: root.position.x, z: root.position.z }));
  }

  update({ hour, seconds, delta, player, isThin, casts }: WalkersNow): void {
    const near = this.towns.find(({ id, x, z }) => {
      const within = this.crowd?.town === id ? GOES_BEYOND : COMES_WITHIN;
      return Math.hypot(player.x - x, player.z - z) < within;
    });
    if (this.crowd && (this.crowd.town !== near?.id || this.crowd.isThin !== isThin)) {
      this.crowd.dispose();
      this.crowd = undefined;
    }
    if (!near) return;
    if (!this.crowd) {
      if (!this.models.ready('walker-crate')) return;
      this.crowd = new Crowd(near.id, isThin, this.models, this.material);
      this.group.add(this.crowd.mesh, this.crowd.patches);
    }
    this.crowd.update(hour, seconds, delta, player, casts);
  }
}
