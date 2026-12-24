import { BIRD } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/** The ways a bird holds itself, each a model of its own (`tools/models/plummet.py`). */
const POSES = ['sits', 'looks', 'hides', 'full', 'up', 'down', 'dives'] as const;
type Pose = (typeof POSES)[number];

/** Wing beats and steps of its way, in pictures a second, as pixel art moves. */
const PICTURES = 12;
const BEATS = 7;
/** Seconds it takes home, for however far, and how high over the straight line it goes. */
const HOME = 0.75;
const ARC = 1.5;
/** How long it sits there with a tail in its bill, looking at whoever was too late. */
const FULL = 4.5;
/** Now and then it looks aside, for so long. */
const LOOKS = { every: 5.5, lasts: 1.6 };

/** Where a bird belongs while it does nothing: a shoulder, the stern of a boat, or a perch. */
export interface Perch {
  x: number;
  y: number;
  z: number;
  facing: number;
}

/** Puts a spot on whole pixels of the picture. */
export type Snap = (spot: THREE.Vector3) => void;

type Doing =
  | { is: 'home' }
  /** Out over the water, above the mark, for as long as the button is held. */
  | { is: 'hovers' }
  | { is: 'drops'; since: number; from: THREE.Vector3 }
  | { is: 'under' }
  | { is: 'returns'; since: number; from: THREE.Vector3 };

/** One bird as it is drawn: which of its models shows, and where. It moves by whole pixels, a few pictures a second. */
export class BirdFigure {
  readonly root = new THREE.Group();
  private readonly poses = new Map<Pose, THREE.Group>();
  private plumage = '';
  private doing: Doing = { is: 'home' };
  private readonly over = new THREE.Vector3();
  private readonly at = new THREE.Vector3();
  private readonly home = new THREE.Vector3();
  private way = 0;
  private fullUntil = 0;
  private stepped = Number.NEGATIVE_INFINITY;
  private readonly rhythm = Math.random() * 9;

  constructor(private readonly models: ModelLibrary) {
    this.root.name = 'plummet';
  }

  wear(plumage: string): void {
    if (plumage === this.plumage) return;
    this.plumage = plumage;
    const { variant = 0 } = BIRD.looks.find(({ id }) => id === plumage) ?? {};
    this.root.clear();
    this.poses.clear();
    for (const pose of POSES) {
      const model = this.models.spawn(`plummet-${pose}`, variant);
      model.visible = false;
      this.poses.set(pose, model);
      this.root.add(model);
    }
  }

  get isHome(): boolean {
    return this.doing.is === 'home';
  }
  get isDiving(): boolean {
    return this.doing.is === 'drops';
  }
  get isUnder(): boolean {
    return this.doing.is === 'under';
  }

  /** Over a spot out on the water, above `level`. */
  hover(x: number, level: number, z: number): void {
    this.over.set(x, level + 2, z);
    if (this.doing.is === 'home' || this.doing.is === 'returns') this.doing = { is: 'hovers' };
  }

  /** Straight down onto a spot. */
  drop(x: number, level: number, z: number, seconds: number): void {
    if (this.doing.is !== 'hovers') this.at.set(x, level + 2.2, z);
    this.over.set(x, level, z);
    this.doing = { is: 'drops', since: seconds, from: this.at.clone() };
  }

  /** Back where it belongs, from wherever it is. `full`: it has had its lunch. */
  goHome(seconds: number, full = false): void {
    if (this.doing.is === 'home') return;
    if (this.doing.is === 'under') this.at.copy(this.over);
    if (full) this.fullUntil = seconds + HOME + FULL;
    this.doing = { is: 'returns', since: seconds, from: this.at.clone() };
  }

  /** `asleep`: its head is under its wing. */
  update(seconds: number, perch: Perch, asleep: boolean, snap: Snap): void {
    this.home.set(perch.x, perch.y, perch.z);
    const { doing } = this;
    if (doing.is === 'home') {
      // On whoever carries it, every picture anew, or it would trail behind them.
      this.root.position.copy(this.home);
      this.root.rotation.y = perch.facing;
      this.show(this.idle(seconds, asleep));
      return;
    }
    if (seconds - this.stepped < 1 / PICTURES) return;
    this.stepped = seconds;
    const before = this.at.clone();
    let pose: Pose = Math.floor(seconds * BEATS * 2 + this.rhythm) % 2 === 0 ? 'up' : 'down';
    if (doing.is === 'hovers') {
      // Quickly after the mark, and a little behind it.
      this.at.lerp(this.over, this.at.distanceTo(this.over) > 9 ? 1 : 0.42);
    } else if (doing.is === 'drops') {
      const share = Math.min(1, (seconds - doing.since) / BIRD.fall);
      this.at.lerpVectors(doing.from, this.over, share * share);
      pose = 'dives';
      if (share >= 1) this.doing = { is: 'under' };
    } else if (doing.is === 'returns') {
      const share = Math.min(1, (seconds - doing.since) / HOME);
      const eased = share * (2 - share);
      this.at.lerpVectors(doing.from, this.home, eased);
      this.at.y += Math.sin(share * Math.PI) * ARC;
      if (share >= 1) this.doing = { is: 'home' };
    }
    if (this.doing.is === 'under') {
      this.show(undefined);
      return;
    }
    const [dx, dz] = [this.at.x - before.x, this.at.z - before.z];
    if (Math.hypot(dx, dz) > 0.03) this.way = Math.atan2(dx, dz);
    this.root.position.copy(this.at);
    snap(this.root.position);
    // One of sixteen ways, so that its shape does not crawl.
    this.root.rotation.y = (Math.round((this.way * 8) / Math.PI) * Math.PI) / 8;
    this.show(pose);
  }

  /** As it leaves its perch it starts from there. */
  leave(): void {
    if (this.doing.is === 'home') this.at.copy(this.home);
  }

  private idle(seconds: number, asleep: boolean): Pose {
    if (seconds < this.fullUntil) return 'full';
    if (asleep) return 'hides';
    const at = (seconds + this.rhythm) % LOOKS.every;
    return at < LOOKS.lasts ? 'looks' : 'sits';
  }

  private show(pose: Pose | undefined): void {
    for (const [id, model] of this.poses) model.visible = id === pose;
  }
}
