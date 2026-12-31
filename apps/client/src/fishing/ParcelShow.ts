import type { ParcelView } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';

/** Seconds that a parcel is in the air, as the room has it, and from how high it comes. */
const FALLS = 3;
const FROM = 11;
/** The last seconds that it lies there, it blinks. */
const LAST = 8;
/** Seconds between two sparks over one that lies there. */
const SPARK_EVERY = 0.5;
const SPARKS = (['sparkWhite', 'oddGold', 'sunGold'] as const).map(
  (paint) => new THREE.Color(PALETTE[paint]),
);

interface Lying {
  root: THREE.Group;
  chute: THREE.Object3D;
  x: number;
  z: number;
  /** In page seconds: when it is down, and when somebody else has it. */
  lands: number;
  until: number;
}

export interface ParcelShowOptions {
  models: ModelLibrary;
  sparks: Sparks;
  heightAt: (x: number, z: number) => number;
  landed: (x: number, z: number) => void;
}

/** The parcels of the rod Left With a Neighbour: they come down on the shore, and lie there for their player. */
export class ParcelShow {
  readonly group = new THREE.Group();
  private readonly lying = new Map<number, Lying>();
  private views: { view: ParcelView; since: number }[] = [];
  private sparkled = 0;

  constructor(private readonly options: ParcelShowOptions) {
    this.group.name = 'parcels';
  }

  /** What the room says lies there, at `seconds` of the page. */
  set(all: readonly ParcelView[], seconds = performance.now() / 1000): void {
    this.views = all.map((view) => ({ view, since: seconds }));
    for (const [id, { root }] of this.lying) {
      if (all.some((one) => one.id === id)) continue;
      root.removeFromParent();
      this.lying.delete(id);
    }
  }

  update(seconds = performance.now() / 1000): void {
    const { models, heightAt, landed, sparks } = this.options;
    for (const { view, since } of this.views) {
      if (this.lying.has(view.id) || !models.ready('moment-chute')) continue;
      const root = new THREE.Group();
      const chute = models.spawn('moment-chute');
      root.add(models.spawn('moment-letter'), chute);
      this.group.add(root);
      const { id, x, z, left } = view;
      this.lying.set(id, { root, chute, x, z, lands: since + FALLS, until: since + left / 1000 });
    }
    const isSpark = seconds - this.sparkled > SPARK_EVERY;
    if (isSpark) this.sparkled = seconds;
    for (const [id, one] of this.lying) {
      const { root, chute, x, z, lands, until } = one;
      const left = until - seconds;
      if (left <= 0) {
        root.removeFromParent();
        this.lying.delete(id);
        this.views = this.views.filter(({ view }) => view.id !== id);
        continue;
      }
      const up = Math.max(0, (lands - seconds) / FALLS);
      const sway = up > 0 ? Math.sin(seconds * 2.2) : 0;
      root.position.set(x + sway * 0.4 * up, heightAt(x, z) + 0.04 + up * FROM, z);
      root.rotation.set(0, 0.5, sway * 0.1);
      if (up === 0 && chute.visible) landed(x, z);
      chute.visible = up > 0;
      root.visible = left > LAST || Math.floor(left * 3) % 3 !== 0;
      if (up > 0 || !isSpark) continue;
      sparks.add({
        x: x + (Math.random() - 0.5) * 0.7,
        y: root.position.y + 0.5,
        z: z + (Math.random() - 0.5) * 0.7,
        vy: 0.8,
        life: 0.9,
        ramp: SPARKS,
        shapes: ['star', 'plus'],
      });
    }
  }

  clear(): void {
    this.set([]);
  }
}
