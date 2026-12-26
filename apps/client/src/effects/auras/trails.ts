import { TRAILS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { GearAuras } from './GearAuras';

/** So far off the path to the left and the right, in metres, in turn. */
const BESIDE = 0.13;
/** Farther than this in one step is no walk: they were put somewhere else. */
const LEAP = 2.5;
/** While a trail is tried on: seconds from one picture to the next, and how far round the feet they lie. */
const TRY_EVERY = 0.28;
const TRY_ROUND = 0.5;

/** What somebody leaves behind them as they walk: a little picture every so many metres. */
export class Following {
  private readonly last = new THREE.Vector3(Number.NaN, 0, 0);
  private readonly spot = new THREE.Vector3();
  private side = 1;
  private waited = 0;
  private turn = 0;

  constructor(
    private readonly auras: Pick<GearAuras, 'drop'>,
    private readonly own: boolean,
  ) {}

  /** Call every frame with where their feet are. `afoot`: seen, and on their own legs. */
  update(id: string, at: THREE.Vector3, afoot: boolean): void {
    const trail = TRAILS[id];
    if (!trail || !afoot) {
      this.last.x = Number.NaN;
      return;
    }
    const [dx, dz] = [at.x - this.last.x, at.z - this.last.z];
    const far = Math.hypot(dx, dz);
    if (Number.isNaN(far) || far > LEAP) {
      this.last.copy(at);
      return;
    }
    if (far < trail.every) return;
    this.side = -this.side;
    // Where they were, not where they are, so that it lies behind them.
    this.spot.set(
      this.last.x - (dz / far) * BESIDE * this.side,
      this.last.y,
      this.last.z + (dx / far) * BESIDE * this.side,
    );
    this.auras.drop(trail, this.spot, this.own);
    this.last.copy(at);
  }

  /** The same for somebody who stands before the wardrobe and tries one on: round their feet. */
  tryOn(id: string, at: THREE.Vector3, delta: number): void {
    const trail = TRAILS[id];
    this.last.x = Number.NaN;
    if (!trail) return;
    this.waited += delta;
    if (this.waited < TRY_EVERY) return;
    this.waited = 0;
    this.turn += 2.4;
    this.spot.set(
      at.x + Math.cos(this.turn) * TRY_ROUND,
      at.y,
      at.z + Math.sin(this.turn) * TRY_ROUND,
    );
    this.auras.drop(trail, this.spot, this.own);
  }
}
