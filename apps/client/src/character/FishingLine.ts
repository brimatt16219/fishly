import * as THREE from 'three/webgpu';
import { poolLevel, waterLevel } from '../water/level';
import type { Bobbers } from './Bobbers';

const LINE_POINTS = 12;
const RETURN_SECONDS = 0.45;
/** With a fish on, the line comes in slower and swings higher so the catch can be seen. */
const LANDING_SECONDS = 1.1;
const RETURN_ARC = 0.5;
const LANDING_ARC = 1.7;
/** How high the bobber arcs above a straight throw, in metres. */
const FLIGHT_ARC = 1.6;
const LINE_COLOR = 0xf4f4ee;
/** Bobbers are drawn larger than their models, so that a player can tell which one it is. */
const BOBBER_SCALE = 1.5;

export type LineState = 'stowed' | 'flying' | 'floating' | 'returning';

/** Seconds between a spouting bobber's spouts. */
const SPOUT_EVERY = 3.4;

/** The farthest a fish drags a bobber to a side, with some to spare, in metres. */
const MOST_DRAG = 1.6;

/** How much of a fish's pull keeps a bobber in the water it landed in. In the sea, all of it. */
export function roomToDrag(x: number, z: number): number {
  const level = poolLevel(x, z);
  if (level === undefined) return 1;
  return (
    [1, 0.6, 0.3].find((share) =>
      Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4).every(
        (way) =>
          poolLevel(
            x + Math.sin(way) * MOST_DRAG * share,
            z + Math.cos(way) * MOST_DRAG * share,
          ) === level,
      ),
    ) ?? 0
  );
}

/**
 * The fishing line and its bobber. This is only the picture: where a cast
 * lands and what bites will be decided by the server.
 */
export class FishingLine {
  /** Add this to the scene. It lives in world space, not on the character. */
  readonly object = new THREE.Group();
  state: LineState = 'stowed';
  /** Called once when the bobber hits the water. */
  onLand: ((x: number, z: number) => void) | undefined;
  /** Called once when the bobber is back at the rod. */
  onStowed: (() => void) | undefined;
  /** Called when a floating bobber that spouts blows a little water up. */
  onSpout: ((x: number, z: number) => void) | undefined;
  /** How far a fish has pulled the floating bobber under, in metres. */
  sink = 0;
  /** How far a fish has dragged the floating bobber from where it landed, in metres. */
  readonly drag = new THREE.Vector2();
  /** What the line is fast to, instead of floating: something larger than a fish. */
  fast: THREE.Vector3 | undefined;
  /** A fish on the line pulls it straight. */
  taut = false;

  private readonly line: THREE.Line;
  private readonly bobber = new THREE.Group();
  /** The id of the bobber on the line, and how far above the water its top is. */
  private bobberId = '';
  private bobberTop = 0;
  private spouts = false;
  /** How the bobber looks with nothing on the line, and with a fish, for one that changes. */
  private asleep: THREE.Object3D | undefined;
  private awake: THREE.Object3D | undefined;
  private nextSpout = 0;
  private readonly tied = new THREE.Vector3();
  private readonly from = new THREE.Vector3();
  private readonly to = new THREE.Vector3();
  private readonly point = new THREE.Vector3();
  private progress = 0;
  /** The share of a fish's pull there is room for: less near the rim of a pool. */
  private room = 1;
  private landing = false;
  private crest = '';
  private readonly flightSeconds: number;

  /** `flightSeconds` is how long a cast is in the air, which the game data sets. */
  constructor(
    flightSeconds: number,
    private readonly bobbers: Bobbers,
  ) {
    this.flightSeconds = flightSeconds;
    this.setBobber('');

    const geometry = new THREE.BufferGeometry();
    const normals = new Float32Array(LINE_POINTS * 3);
    for (let i = 0; i < LINE_POINTS; i++) normals[i * 3 + 1] = 1;
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(LINE_POINTS * 3), 3),
    );
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    this.line = new THREE.Line(geometry, new THREE.LineBasicNodeMaterial({ color: LINE_COLOR }));
    this.line.frustumCulled = false;

    this.object.add(this.line, this.bobber);
    this.object.visible = false;
  }

  /** Ties on a bobber, by its id. One of a guild's wears the colours of the crest. */
  setBobber(id: string, crest = this.crest): void {
    const same = id === this.bobberId && crest === this.crest;
    if (same && this.bobber.children.length > 0) return;
    this.bobberId = id;
    this.crest = crest;
    const { object, awake, top, spouts } = this.bobbers.make(id, crest);
    this.spouts = spouts;
    this.asleep = object;
    this.awake = awake;
    this.bobber.clear();
    for (const look of awake ? [object, awake] : [object]) {
      look.scale.setScalar(BOBBER_SCALE);
      this.bobber.add(look);
    }
    this.showAwake();
    this.bobberTop = top * BOBBER_SCALE;
  }

  private showAwake(): void {
    if (!this.awake || !this.asleep) return;
    this.awake.visible = this.taut;
    this.asleep.visible = !this.taut;
  }

  /** Where the bobber is now, in the world. */
  get bobberPosition(): THREE.Vector3 {
    return this.bobber.position;
  }

  /** A spot just over the bobber's rim, chosen by a number from 0 to 1, for what it gives off. */
  aroundBobber(chosen: number, out: THREE.Vector3): THREE.Vector3 {
    const angle = chosen * Math.PI * 2;
    const { x, y, z } = this.bobber.position;
    return out.set(x + Math.cos(angle) * 0.3, y + this.bobberTop * 0.7, z + Math.sin(angle) * 0.3);
  }

  /** Throws the bobber from the rod tip to a point on the water. */
  cast(rodTip: THREE.Vector3, x: number, z: number): void {
    this.from.copy(rodTip);
    this.to.set(x, poolLevel(x, z) ?? 0, z);
    this.room = roomToDrag(x, z);
    this.progress = 0;
    this.sink = 0;
    this.drag.set(0, 0);
    this.taut = false;
    this.state = 'flying';
    this.object.visible = true;
  }

  /** Takes the line along with whatever carries whoever holds it, wherever its bobber has got to. */
  carry(move: (x: number, z: number) => { x: number; z: number }): void {
    if (this.state === 'stowed') return;
    for (const spot of [this.from, this.to, this.bobber.position]) {
      const { x, z } = move(spot.x, spot.z);
      spot.x = x;
      spot.z = z;
    }
  }

  /** Pulls the bobber back to the rod. `withFish` lifts a catch out in a slow arc. */
  reel(withFish = false): void {
    if (this.state === 'stowed' || this.state === 'returning') return;
    this.from.copy(this.bobber.position);
    this.landing = withFish;
    this.progress = 0;
    this.state = 'returning';
  }

  update(deltaSeconds: number, seconds: number, rodTip: THREE.Vector3): void {
    if (this.state === 'stowed') return;
    this.showAwake();
    const bobber = this.bobber.position;
    let slack = 0.15;

    if (this.state === 'flying') {
      this.progress = Math.min(1, this.progress + deltaSeconds / this.flightSeconds);
      const t = this.progress;
      bobber.lerpVectors(this.from, this.to, t);
      bobber.y += FLIGHT_ARC * 4 * t * (1 - t);
      if (t >= 1) {
        this.state = 'floating';
        this.onLand?.(this.to.x, this.to.z);
      }
    } else if (this.state === 'floating') {
      // The bobber rides the same waves the water is drawn with.
      const x = this.to.x + this.drag.x * this.room;
      const z = this.to.z + this.drag.y * this.room;
      bobber.set(x, waterLevel(x, z, seconds) + 0.03 - this.sink, z);
      if (this.fast) bobber.copy(this.fast);
      slack = this.taut ? 0.04 : 0.45;
      if (this.spouts && this.sink < 0.02 && seconds >= this.nextSpout) {
        if (this.nextSpout > 0) this.onSpout?.(x, z);
        this.nextSpout = seconds + SPOUT_EVERY;
      }
    } else {
      const duration = this.landing ? LANDING_SECONDS : RETURN_SECONDS;
      this.progress = Math.min(1, this.progress + deltaSeconds / duration);
      const t = this.progress * this.progress;
      bobber.lerpVectors(this.from, rodTip, t);
      bobber.y += (this.landing ? LANDING_ARC : RETURN_ARC) * 4 * t * (1 - t);
      if (this.progress >= 1) {
        this.state = 'stowed';
        this.object.visible = false;
        this.onStowed?.();
        return;
      }
    }

    // It faces whoever is fishing, and swings a little as it floats.
    const swing = this.state === 'floating' ? Math.sin(seconds * 0.9) * 0.35 : 0;
    this.bobber.rotation.y = Math.atan2(rodTip.x - bobber.x, rodTip.z - bobber.z) + swing;

    // The line hangs in a shallow curve between the rod tip and the top of the bobber.
    this.tied.copy(bobber);
    this.tied.y += this.bobberTop;
    const positions = this.line.geometry.getAttribute('position');
    for (let i = 0; i < LINE_POINTS; i++) {
      const along = i / (LINE_POINTS - 1);
      this.point.lerpVectors(rodTip, this.tied, along);
      this.point.y -= slack * 4 * along * (1 - along);
      positions.setXYZ(i, this.point.x, this.point.y, this.point.z);
    }
    positions.needsUpdate = true;
  }
}
