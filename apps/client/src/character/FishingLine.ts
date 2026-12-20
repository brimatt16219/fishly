import * as THREE from 'three/webgpu';
import { faceted, toon } from '../render/toon';
import { waveHeight } from '../water/waves';

const LINE_POINTS = 12;
const RETURN_SECONDS = 0.45;
/** With a fish on, the line comes in slower and swings higher so the catch can be seen. */
const LANDING_SECONDS = 1.1;
const RETURN_ARC = 0.5;
const LANDING_ARC = 1.7;
/** How high the bobber arcs above a straight throw, in metres. */
const FLIGHT_ARC = 1.6;
const LINE_COLOR = 0xf4f4ee;

export type LineState = 'stowed' | 'flying' | 'floating' | 'returning';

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
  /** How far a fish has pulled the floating bobber under, in metres. */
  sink = 0;
  /** How far a fish has dragged the floating bobber from where it landed, in metres. */
  readonly drag = new THREE.Vector2();
  /** A fish on the line pulls it straight. */
  taut = false;

  private readonly line: THREE.Line;
  private readonly bobber = new THREE.Group();
  private readonly from = new THREE.Vector3();
  private readonly to = new THREE.Vector3();
  private readonly point = new THREE.Vector3();
  private progress = 0;
  private landing = false;
  private readonly flightSeconds: number;

  /** `flightSeconds` is how long a cast is in the air, which the game data sets. */
  constructor(flightSeconds: number) {
    this.flightSeconds = flightSeconds;
    const white = new THREE.Mesh(faceted(new THREE.BoxGeometry(0.14, 0.08, 0.14)), toon(0xf4f4ee));
    const red = new THREE.Mesh(faceted(new THREE.BoxGeometry(0.1, 0.1, 0.1)), toon(0xd8483a));
    red.position.y = 0.08;
    this.bobber.add(white, red);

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

  /** Where the bobber is now, in the world. */
  get bobberPosition(): THREE.Vector3 {
    return this.bobber.position;
  }

  /** Throws the bobber from the rod tip to a point on the water. */
  cast(rodTip: THREE.Vector3, x: number, z: number): void {
    this.from.copy(rodTip);
    this.to.set(x, 0, z);
    this.progress = 0;
    this.sink = 0;
    this.drag.set(0, 0);
    this.taut = false;
    this.state = 'flying';
    this.object.visible = true;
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
      const x = this.to.x + this.drag.x;
      const z = this.to.z + this.drag.y;
      bobber.set(x, waveHeight(x, z, seconds) + 0.03 - this.sink, z);
      slack = this.taut ? 0.04 : 0.45;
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

    // The line hangs in a shallow curve between the rod tip and the bobber.
    const positions = this.line.geometry.getAttribute('position');
    for (let i = 0; i < LINE_POINTS; i++) {
      const along = i / (LINE_POINTS - 1);
      this.point.lerpVectors(rodTip, bobber, along);
      this.point.y -= slack * 4 * along * (1 - along);
      positions.setXYZ(i, this.point.x, this.point.y, this.point.z);
    }
    positions.needsUpdate = true;
  }
}
