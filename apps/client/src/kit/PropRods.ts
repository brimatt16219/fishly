import { readProp } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Bobbers } from '../character/Bobbers';
import { FishingLine } from '../character/FishingLine';
import type { ModelLibrary } from '../models/ModelLibrary';

/** The butt of the rod on its rest, how it leans, and how long a rod is from there to its tip. */
const BUTT = { z: -0.62, y: 0.38 };
const LEAN = 0.38;
const LONG = 1.9;
/** Metres from the foot of the rest to where the line goes in. */
const OUT = 3.4;
const DRAWN_WITHIN = 60;
const LOOK_EVERY = 0.3;

interface Stood {
  text: string;
  root: THREE.Group;
  line: FishingLine;
  tip: THREE.Vector3;
}

export interface PropRodsWorld {
  models: ModelLibrary;
  bobbers: Bobbers;
  flightSeconds: number;
  ground: (x: number, z: number) => number | undefined;
}

/** The second rods that stand propped up at the water, everybody's, with a line out. */
export class PropRods {
  readonly group = new THREE.Group();
  private readonly stood = new Map<string, Stood>();
  private lookedAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly world: PropRodsWorld) {
    this.group.name = 'propped-rods';
  }

  update(
    delta: number,
    seconds: number,
    player: { x: number; z: number },
    players: Iterable<[string, { propped?: string }]>,
  ): void {
    if (seconds - this.lookedAt >= LOOK_EVERY) {
      this.lookedAt = seconds;
      const seen = new Set<string>();
      for (const [id, { propped = '' }] of players) {
        const prop = readProp(propped);
        if (!prop || Math.hypot(prop.x - player.x, prop.z - player.z) > DRAWN_WITHIN) continue;
        seen.add(id);
        if (this.stood.get(id)?.text === propped) continue;
        this.take(id);
        this.stand(id, propped, prop);
      }
      for (const id of [...this.stood.keys()]) if (!seen.has(id)) this.take(id);
    }
    for (const { line, tip } of this.stood.values()) line.update(delta, seconds, tip);
  }

  clear(): void {
    for (const id of [...this.stood.keys()]) this.take(id);
  }

  private stand(
    id: string,
    text: string,
    { rodId, x, z, facing }: { rodId: string; x: number; z: number; facing: number },
  ): void {
    const { models, bobbers, flightSeconds, ground } = this.world;
    const root = new THREE.Group();
    const y = ground(x, z) ?? 0.4;
    root.position.set(x, y, z);
    root.rotation.y = facing;
    const rod = models.spawn(models.has(rodId) ? rodId : 'driftwood-rod');
    rod.position.set(0, BUTT.y, BUTT.z);
    rod.rotation.x = -LEAN;
    root.add(models.spawn('rod-rest'), rod);
    const reach = BUTT.z + Math.cos(LEAN) * LONG;
    const [sin, cos] = [Math.sin(facing), Math.cos(facing)];
    const tip = new THREE.Vector3(
      x + sin * reach,
      y + BUTT.y + Math.sin(LEAN) * LONG,
      z + cos * reach,
    );
    const line = new FishingLine(flightSeconds, bobbers);
    line.cast(tip, x + sin * OUT, z + cos * OUT);
    this.group.add(root, line.object);
    this.stood.set(id, { text, root, line, tip });
  }

  private take(id: string): void {
    const one = this.stood.get(id);
    if (!one) return;
    one.root.removeFromParent();
    one.line.object.removeFromParent();
    this.stood.delete(id);
  }
}
