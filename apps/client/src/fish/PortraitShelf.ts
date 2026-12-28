import type { FishSpecies, TimeOfDay } from '@fishly/content';
import type { FishVariant } from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import { designOf } from './design';
import { FishModel } from './FishModel';
import { FishPortraits, type PortraitSize } from './FishPortraits';

/**
 * Still portraits of whole species, for the book: each is drawn once, the
 * first time it is asked for, and kept. They are drawn one at a time with a
 * portrait maker of their own, so the catch card's is never disturbed.
 */
export class PortraitShelf {
  private readonly portraits: FishPortraits;
  private readonly kept = new Map<string, Promise<ImageData | undefined>>();
  private queue: Promise<unknown> = Promise.resolve();

  constructor(renderer: THREE.WebGPURenderer, size?: PortraitSize) {
    this.portraits = new FishPortraits(renderer, size);
  }

  /** The portrait of a species, still, plain or as a variant, and at an hour if one is given. Nothing if it could not be drawn. */
  get(
    species: FishSpecies,
    variant: FishVariant = {},
    time?: TimeOfDay,
  ): Promise<ImageData | undefined> {
    const { shiny, blessed, coat } = variant;
    const key = JSON.stringify([species.id, shiny, blessed, coat, species.look.byHour && time]);
    let found = this.kept.get(key);
    if (!found) {
      found = this.queue.then(() => this.draw(species, variant, time));
      this.queue = found.catch(() => undefined);
      this.kept.set(key, found);
    }
    return found;
  }

  private async draw(
    species: FishSpecies,
    variant: FishVariant,
    time?: TimeOfDay,
  ): Promise<ImageData | undefined> {
    const model = new FishModel(designOf(species, time), variant);
    try {
      this.portraits.setFish(model);
      return await this.portraits.capture();
    } finally {
      this.portraits.setFish(undefined);
      model.dispose();
    }
  }
}
