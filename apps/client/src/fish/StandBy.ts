import type * as THREE from 'three/webgpu';
import type { HeldAura, WorldAuras } from '../aura/WorldAuras';
import type { FishDesign } from './design';
import { FishModel } from './FishModel';
import type { FishPortraits } from './FishPortraits';

/** Frames for which the stand-ins are drawn after the shaders change. */
const FRAMES = 3;
/** Small enough to be nothing on the screen. */
const TINY = 0.001;
/** How far under the ground the stand-in light lies, in metres. */
const BURIED = 3;
/** Between them these use every shader a fish can have: plain, with lit eyes, and see-through. */
const LOOKS = [{}, { coat: 'electric' }, { coat: 'spectral' }] as const;

/**
 * Fish kept ready, never seen. The graphics card builds a shader the first
 * time something is drawn with it, which can stop the picture for a second:
 * here that is done as the page loads and when the quality level changes, not
 * at the moment a special fish is revealed. They are kept for good, because
 * a shader nothing uses is thrown away.
 */
export class StandBy {
  private readonly fish: FishModel[];
  private readonly sitters: FishModel[];
  private readonly aura: HeldAura;
  private left = FRAMES;

  constructor(
    design: FishDesign,
    private readonly auras: WorldAuras,
  ) {
    this.fish = LOOKS.map((look) => new FishModel(design, look, true));
    this.sitters = LOOKS.map((look) => new FishModel(design, look));
    for (const { root } of this.fish) {
      root.scale.setScalar(TINY);
      auras.group.add(root);
    }
    this.aura = auras.add({ layers: [], power: 3 }, new FishModel(design).sideView(), 1);
  }

  /** Call when anything that changes shaders has changed, such as the quality level. */
  renew(): void {
    this.left = FRAMES;
  }

  /** Call every frame with a spot that is in the picture. */
  update(at: THREE.Vector3): void {
    if (this.left < 0) return;
    const drawn = this.left > 0;
    this.left--;
    for (const { root } of this.fish) {
      root.visible = drawn;
      root.position.copy(at);
    }
    this.auras.show(this.aura, drawn);
    this.aura.at.copy(at);
    this.aura.feet.copy(at);
    this.aura.feet.y -= BURIED;
  }

  /** Draws the same for portraits, whose light is their own. `free` says nobody else needs them. */
  async readyPortraits(portraits: FishPortraits, free: () => boolean): Promise<void> {
    for (const sitter of this.sitters) {
      if (!free()) return;
      portraits.setFish(sitter);
      await portraits.capture();
      if (free()) portraits.setFish(undefined);
    }
  }
}
