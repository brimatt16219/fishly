import { PET_JOINTS, type PetJoints } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/** How an animal holds itself. Its models are in `tools/models/pets.py`. */
export type PetPose = 'sits' | 'walks' | 'lies';

/** Steps a second, and how high it bobs at each, in metres. */
const STEPS = 7;
const BOB = 0.05;
/** Now and then a tail or an ear goes elsewhere while it sits, for so long, in seconds. */
const FLICKS = { every: 3.4, lasts: 0.5 };
/** A hop: seconds, and metres. */
const HOP = { lasts: 0.36, high: 0.34 };
/** How a stroke is taken: seconds, and how far the head leans into it, in radians. */
const LEANS = { lasts: 1.6, by: 0.32, wags: 5 };
/** The way of a head goes by steps of this, in radians, as a picture of few pixels turns. */
const HEAD_STEP = Math.PI / 12;
const MOST_TURN = (75 * Math.PI) / 180;

const turned = (way: number): number => Math.atan2(Math.sin(way), Math.cos(way));

/** Where a head sits on a body that holds itself so. */
const jointOf = (joints: PetJoints, pose: PetPose) =>
  pose === 'walks' ? joints.steps : joints[pose];

/** The body, the head and the hat of one, as it looks for a small picture: sitting. */
export function petPicture(models: ModelLibrary, kind: string, hat = ''): THREE.Group {
  const figure = new PetFigure(models);
  figure.wear(kind, hat);
  figure.update(0, 'sits');
  return figure.root;
}

/** One animal as it is drawn: which of its models shows, and where its head looks. */
export class PetFigure {
  readonly root = new THREE.Group();
  private readonly lifted = new THREE.Group();
  private readonly neck = new THREE.Group();
  private readonly bodies: THREE.Group[] = [];
  private readonly heads: THREE.Group[] = [];
  private readonly rhythm = Math.random() * 9;
  private worn = '';
  private joints: PetJoints | undefined;
  private hopsAt = Number.NEGATIVE_INFINITY;
  private hops = 0;
  private strokedAt = Number.NEGATIVE_INFINITY;
  kind = '';

  constructor(private readonly models: ModelLibrary) {
    this.root.name = 'pet';
    this.neck.rotation.order = 'YXZ';
    this.root.add(this.lifted);
  }

  /** Dresses it. Says whether its models are here: they are sent for with the first. */
  wear(kind: string, hat: string): boolean {
    const wanted = `${kind}|${hat}`;
    if (wanted === this.worn) return true;
    const joints = PET_JOINTS[kind];
    if (!joints || !this.models.ready(`pet-${kind}`)) return false;
    this.worn = wanted;
    this.kind = kind;
    this.joints = joints;
    this.lifted.clear();
    this.neck.clear();
    this.bodies.length = 0;
    this.heads.length = 0;
    for (let i = 0; i < 5; i++) this.bodies.push(this.models.spawn(`pet-${kind}`, i));
    for (let i = 0; i < 2; i++) this.heads.push(this.models.spawn(`pet-${kind}-head`, i));
    this.neck.add(...this.heads);
    if (hat && this.models.has(`pet-hat-${hat}`)) {
      const on = this.models.spawn(`pet-hat-${hat}`);
      on.position.set(...joints.hat);
      on.scale.setScalar(joints.size);
      this.neck.add(on);
    }
    this.lifted.add(...this.bodies, this.neck);
    return true;
  }

  /** It jumps for joy, so many times. */
  hop(seconds: number, times = 1): void {
    if (seconds < this.hopsAt + this.hops * HOP.lasts) return;
    this.hopsAt = seconds;
    this.hops = times;
  }

  stroke(seconds: number): void {
    this.strokedAt = seconds;
  }

  isStroked(seconds: number): boolean {
    return seconds - this.strokedAt < LEANS.lasts;
  }

  /** `look` is where its head turns, from the way its body faces, in radians. `asleep`: eyes shut. */
  update(seconds: number, pose: PetPose, look = 0, asleep = false): void {
    const { joints } = this;
    if (!joints) return;
    const beat = Math.floor((seconds + this.rhythm) * STEPS) % 2;
    const flicks = (seconds + this.rhythm) % FLICKS.every < FLICKS.lasts;
    const stroked = this.isStroked(seconds);
    // Under a hand it looks up with its eyes shut, and its tail goes.
    const body =
      pose === 'lies' ? 4 : pose === 'walks' ? 2 + beat : stroked ? beat : flicks ? 1 : 0;
    this.bodies.forEach((one, i) => {
      one.visible = i === body;
    });
    const shut = asleep || stroked;
    this.heads.forEach((one, i) => {
      one.visible = i === (shut ? 1 : 0);
    });
    this.neck.position.set(...jointOf(joints, pose));
    const way = Math.max(-MOST_TURN, Math.min(MOST_TURN, turned(look)));
    this.neck.rotation.y = asleep ? 0 : Math.round(way / HEAD_STEP) * HEAD_STEP;
    this.neck.rotation.z = stroked
      ? LEANS.by * Math.sign(Math.sin((seconds - this.strokedAt) * LEANS.wags))
      : 0;
    const hopped = seconds - this.hopsAt;
    const share = hopped < this.hops * HOP.lasts ? (hopped % HOP.lasts) / HOP.lasts : 0;
    this.lifted.position.y =
      Math.sin(share * Math.PI) * HOP.high + (pose === 'walks' && beat === 1 ? BOB : 0);
  }
}
