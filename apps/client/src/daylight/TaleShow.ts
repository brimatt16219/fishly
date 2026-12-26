import type { DaylightRules } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

const PACK = 'islet-old-daylight';
/** The steps of the tale (`daylightTale.ts`) from which the egg lies in the grass and is open, and in which one carries the lamp. */
export const TALE = { lies: 6, opens: 12, carries: 9, stands: 10 } as const;
const GROUND = 1;
/** The part of an hour in which the small one goes over to its place in the ring. */
const GOES = 0.2;

/** What the page shows of the tale of Old Daylight to whoever is in it: the egg, the lamp, and who came out. */
export class TaleShow {
  readonly group = new THREE.Group();
  private readonly held = new Map<string, THREE.Object3D>();

  constructor(
    private readonly rules: DaylightRules,
    private readonly models: ModelLibrary,
  ) {
    this.group.name = 'old-daylight-tale';
  }

  isCarrying(tale: number): boolean {
    return tale >= TALE.carries && tale <= TALE.stands;
  }

  update(tale: number, hour: number, player: THREE.Vector3, seconds: number): void {
    const { hollow, hours } = this.rules;
    const isOpen = tale >= TALE.opens;
    const egg = { ...this.rules.egg, y: GROUND, turn: 0.3 };
    this.put('day-egg-warm', tale >= TALE.lies && !isOpen, egg);
    this.put('day-shell', isOpen, egg);
    const bobs = Math.round(Math.sin(seconds * 2) * 2) * 0.02;
    this.put('day-lake-lamp', this.isCarrying(tale), {
      x: player.x + 0.55,
      y: player.y + 0.7 + bobs,
      z: player.z + 0.1,
      turn: 0,
    });
    // In the evening it has a place to be. Else it is about the grass it came out in.
    const from = { x: egg.x + 1.5, z: egg.z + 1.2 };
    const to = { x: hollow.x + 1.5, z: hollow.z - 0.6 };
    const isComing = hour < hours.rises;
    const gone = isComing ? (hour - hours.sinks) / GOES : 1 - (hour - hours.rises) / GOES;
    const share = Math.min(1, Math.max(0, gone));
    const isWalking = share > 0 && share < 1;
    const way = Math.atan2(to.x - from.x, to.z - from.z) + (isComing ? 0 : Math.PI);
    this.put('day-hatchling', isOpen, {
      x: from.x + (to.x - from.x) * share,
      y: GROUND + (isWalking ? Math.abs(Math.sin(seconds * 9)) * 0.12 : 0),
      z: from.z + (to.z - from.z) * share,
      // In the ring it looks at the light, and by day at whatever there is.
      turn: isWalking ? way : share === 1 ? Math.PI : Math.sin(seconds * 0.4) * 0.5,
    });
  }

  private put(
    name: string,
    shows: boolean,
    { x, y, z, turn }: { x: number; y: number; z: number; turn: number },
  ): void {
    let one = this.held.get(name);
    if (!one && shows && this.models.holds(PACK)) {
      one = this.models.spawn(name, 0);
      this.held.set(name, one);
      this.group.add(one);
    }
    if (!one) return;
    one.visible = shows;
    one.position.set(x, y, z);
    one.rotation.y = turn;
  }
}
