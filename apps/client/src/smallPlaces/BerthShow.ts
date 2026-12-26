import { BERTH_VISITORS, VISITOR_BOAT } from '@fishly/content';
import { staysNow } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

const PACK = 'berth-guests';
const DRAWN_WITHIN = 90;

/** What lies at the guest berth of Lanternquay beside Mr Boat's own: the boat of whoever visits these days. */
export class BerthShow {
  readonly group = new THREE.Group();
  private shown: { boat: string; model: THREE.Object3D } | undefined;

  constructor(private readonly models: ModelLibrary) {
    this.group.name = 'guest-berth';
    this.group.position.set(VISITOR_BOAT.x, 0, VISITOR_BOAT.z);
    this.group.rotation.y = THREE.MathUtils.degToRad(VISITOR_BOAT.turn);
  }

  /** `today`: milliseconds since 1970, by the room. */
  update(seconds: number, player: THREE.Vector3, today: number): void {
    const { x, z } = VISITOR_BOAT;
    this.group.visible = Math.hypot(player.x - x, player.z - z) < DRAWN_WITHIN;
    if (!this.group.visible) return;
    const boat = BERTH_VISITORS.find(({ stays }) => staysNow(stays, today))?.boat;
    if (boat !== this.shown?.boat) this.lay(boat);
    // It rides a little on the harbour's swell.
    this.group.position.y = Math.sin(seconds * 1.1) * 0.04;
    this.group.rotation.z = Math.sin(seconds * 0.8) * 0.02;
  }

  private lay(boat: string | undefined): void {
    if (boat && !this.models.holds(PACK)) {
      this.models.fetch(PACK);
      return;
    }
    if (this.shown) this.group.remove(this.shown.model);
    this.shown = boat ? { boat, model: this.models.spawn(boat, 0) } : undefined;
    if (this.shown) this.group.add(this.shown.model);
  }
}
