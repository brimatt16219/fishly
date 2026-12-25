import type { LateRules } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { doorNow, type LateState } from './state';

const PACK = 'islet-toll-rock';
/** How high a lid lies when it is up, how far down it goes, in how many seconds, and in how many steps: it is stone. */
const LID = { up: 0.86, down: -0.5, takes: 1.8, steps: 10 } as const;

/** The five doors of the Toll Rock, as they lie for the player at this page. */
export class TollShow {
  readonly group = new THREE.Group();
  private readonly lids: { lid: THREE.Object3D; id: string; sunk: number }[] = [];

  constructor(
    private readonly rules: LateRules,
    private readonly models: ModelLibrary,
    private readonly state: LateState,
    private readonly grinds: (x: number, z: number) => void,
  ) {
    this.group.name = 'toll-doors';
  }

  update(delta: number, seconds: number): void {
    if (this.lids.length === 0) {
      if (!this.models.holds(PACK)) return;
      this.rules.toll.doors.forEach(({ id, x, z }, i) => {
        const lid = this.models.spawn('toll-lid', i);
        lid.position.set(x, LID.up, z);
        lid.rotation.y = Math.PI / 4;
        this.group.add(lid);
        this.lids.push({ lid, id, sunk: 0 });
      });
    }
    const down = doorNow(this.state, seconds)?.id;
    for (const one of this.lids) {
      const wanted = one.id === down ? 1 : 0;
      if (one.sunk === wanted) continue;
      if (one.sunk === 1 - wanted) this.grinds(one.lid.position.x, one.lid.position.z);
      const step = delta / LID.takes;
      one.sunk += Math.max(-step, Math.min(step, wanted - one.sunk));
      const share = Math.round(one.sunk * LID.steps) / LID.steps;
      one.lid.position.y = LID.up + (LID.down - LID.up) * share;
      one.lid.visible = one.sunk < 1;
    }
  }
}
