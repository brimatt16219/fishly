import type { PintCorks as Corks } from '@fishly/content';
import { type PintBump, sincePintBump } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { Spot } from './state';

/** Long enough to be drawn at once with what is seen at the rim of the window. */
const PAST_WINDOW = 5;
/** They go by whole steps, so many in a second, as everything that swims does. */
const STEPS = 10;
/** How far one nods when it is bumped, in radians, and how many seconds until it has done. */
const NODS = 0.62;
const DONE = 4;

/**
 * The floats of the giants' net (`packages/content/src/halfPintCorks.ts`), at this page: those
 * near the window, each on its rope, and nodding outwards as a bump goes by.
 */
export class PintCorks {
  readonly group = new THREE.Group();
  private readonly shown = new Map<number, THREE.Group>();
  private readonly axis = new THREE.Vector3();

  constructor(
    private readonly corks: Corks,
    private readonly models: ModelLibrary,
  ) {}

  update(at: Spot, sees: number, bump: PintBump | undefined, now: number, seconds: number): void {
    const beat = Math.floor(seconds * STEPS) / STEPS;
    this.corks.spots.forEach(([x, z], i) => {
      let cork = this.shown.get(i);
      const isNear = Math.hypot(x - at.x, z - at.z) < sees + PAST_WINDOW;
      if (!isNear) {
        if (cork) cork.visible = false;
        return;
      }
      if (!cork) {
        cork = this.models.spawn(this.corks.model, (i * 7) % this.corks.variants);
        cork.position.set(x, 0, z);
        this.shown.set(i, cork);
        this.group.add(cork);
      }
      cork.visible = true;
      const since = sincePintBump(this.corks, bump, Math.floor(now * STEPS) / STEPS, { x, z });
      if (!bump || since === undefined || since > DONE) {
        // It strains at its rope, and the sea leans on it a little.
        this.axis.set(Math.cos(i), 0, Math.sin(i));
        cork.quaternion.setFromAxisAngle(this.axis, Math.sin(beat * 0.9 + i * 1.7) * 0.05);
        return;
      }
      const out = Math.hypot(x - bump.x, z - bump.z) || 1;
      // Away from where the bump began, back, and less far each time.
      const nod = NODS * Math.sin(since * 5 + 0.6) * Math.exp(-since * 0.9);
      this.axis.set((z - bump.z) / out, 0, -(x - bump.x) / out);
      cork.quaternion.setFromAxisAngle(this.axis, nod);
    });
  }
}
