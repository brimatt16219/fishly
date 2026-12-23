import { type Boat, NETS } from '@fishly/content';
import { deckHeight } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/** How wide each net is as it hangs, in metres, as tools/models/traps.py builds them. */
const WIDTHS = [0.9, 1.5, 2] as const;
/** The top of a boat's stern over its deck, about. */
const RAIL = 0.38;

/**
 * The net of one boat: folded over its stern, or in the water behind it as a half ring
 * of floats. It is a part of the boat and moves with it.
 */
export class SternNet {
  readonly root = new THREE.Group();
  private readonly hung: THREE.Object3D;
  private readonly towed: THREE.Object3D;

  constructor(boat: Boat, netId: string, models: ModelLibrary) {
    const index = Math.max(
      0,
      NETS.kinds.findIndex(({ id }) => id === netId),
    );
    const stern = -boat.length / 2 + 0.15;
    const deck =
      deckHeight(boat, 0, stern + 0.5, 0.8) ?? deckHeight(boat, boat.helm.x, boat.helm.z) ?? 0.4;
    this.hung = models.spawn(`net-${NETS.kinds[index]?.id ?? 'hand-net'}`);
    this.hung.position.set(0, deck + RAIL, stern);
    // No wider than the stern it hangs from.
    this.hung.scale.x = Math.min(1, (boat.beam * 0.85) / (WIDTHS[index] ?? 1));
    this.towed = models.spawn('net-towed', index);
    this.towed.position.z = stern;
    this.towed.visible = false;
    this.root.add(this.hung, this.towed);
  }

  set isTowed(down: boolean) {
    this.hung.visible = !down;
    this.towed.visible = down;
  }
}
