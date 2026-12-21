import type { FishSpecies } from '@fishly/content';
import type * as THREE from 'three/webgpu';
import { designOf } from './design';
import { FishModel } from './FishModel';
import { FishPortraits } from './FishPortraits';

/**
 * Still portraits of whole species, for the book: each is drawn once, the
 * first time it is asked for, and kept. They are drawn one at a time with a
 * portrait maker of their own, so the catch card's is never disturbed.
 */
export class PortraitShelf {
  private readonly portraits: FishPortraits;
  private readonly kept = new Map<string, Promise<ImageData | undefined>>();
  private queue: Promise<unknown> = Promise.resolve();

  constructor(renderer: THREE.WebGPURenderer) {
    this.portraits = new FishPortraits(renderer);
  }

  /** The portrait of a species, plain and still. Nothing if it could not be drawn. */
  get(species: FishSpecies): Promise<ImageData | undefined> {
    let found = this.kept.get(species.id);
    if (!found) {
      found = this.queue.then(() => this.draw(species));
      this.queue = found.catch(() => undefined);
      this.kept.set(species.id, found);
    }
    return found;
  }

  private async draw(species: FishSpecies): Promise<ImageData | undefined> {
    const model = new FishModel(designOf(species));
    try {
      this.portraits.setFish(model);
      return await this.portraits.capture();
    } finally {
      this.portraits.setFish(undefined);
      model.dispose();
    }
  }
}
