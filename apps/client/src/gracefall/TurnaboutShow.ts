import { LISTENERS, TURNABOUT } from '@fishly/content';
import {
  awayFromMaze,
  hedgesOf,
  isBare,
  type MidwayMessage,
  mazeOf,
  type Stands,
  type WalkMap,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { Thicket } from '../models/Thicket';
import { SEEN_FAR } from '../view/seen';

const PACK = 'islet-gracefall';
/** From how far off its hedges and statues are drawn. */
const DRAWN_WITHIN = SEEN_FAR + 60;
const PIXEL = 1 / 16;
/** How deep a hedge goes down when a new day lays them anew, and how fast. */
const DOWN = 1.9;
const SINKS = 0.8;
/** How high a plinth is. */
const PLINTH = 0.42;

/** The hedges of one day. They come up out of the ground, and go back into it. */
interface Laid {
  day: number;
  hedges: Thicket;
  /** 0 when it stands, 1 when nothing of it is to be seen. */
  down: number;
}

export interface TurnaboutOptions {
  models: ModelLibrary;
  rest: (name: 'ropeCreak' | 'chip', x: number, z: number) => void;
}

/**
 * What the room says of Gracefall: which day's maze the player walks in, and on which plinths the
 * Listeners stand. The hedges follow from the day by the rule the room has as well.
 */
export class TurnaboutShow {
  readonly group = new THREE.Group();
  private day: number | undefined;
  private stands: Stands | undefined;
  private laid: Laid | undefined;
  private going: Laid[] = [];
  private statues: THREE.Object3D[] = [];

  constructor(private readonly options: TurnaboutOptions) {
    this.group.name = 'turnabout';
    this.group.visible = false;
  }

  hear(message: MidwayMessage): boolean {
    if (message.type === 'maze') this.day = message.day;
    else if (message.type === 'listeners') {
      this.stands = message.stands;
      this.place();
    } else return false;
    return true;
  }

  clear(): void {
    this.day = undefined;
    this.stands = undefined;
  }

  /** The map with the hedges on it that the player walks between. */
  on(walk: WalkMap): WalkMap {
    const { day } = this;
    if (day === undefined) return walk;
    return walk.laidWith(`maze ${day}`, () => hedgesOf(TURNABOUT, mazeOf(TURNABOUT, day)));
  }

  /** Whether nobody stands on a plinth, as far as this page knows. */
  isBare(plinth: string): boolean {
    return this.stands !== undefined && isBare(LISTENERS, this.stands, plinth);
  }

  /** What changes with the statues, in a word. */
  get now(): string {
    return this.stands?.join() ?? '';
  }

  private place(): void {
    for (const [i, statue] of this.statues.entries()) {
      const plinth = LISTENERS.plinths[this.stands?.[i] ?? -1];
      statue.visible = plinth !== undefined;
      if (!plinth) continue;
      statue.position.set(plinth.x, plinth.y + PLINTH, plinth.z);
      statue.rotation.y = (plinth.faces * Math.PI) / 180;
    }
  }

  update(delta: number, player: THREE.Vector3): void {
    const { models, rest } = this.options;
    const { x, z } = TURNABOUT;
    this.group.visible =
      awayFromMaze(TURNABOUT, player.x, player.z) < DRAWN_WITHIN && models.holds(PACK);
    if (!this.group.visible) return;
    if (this.statues.length === 0) {
      this.statues = Array.from({ length: LISTENERS.statues }, (_, i) =>
        models.spawn('grace-listener', i),
      );
      this.group.add(...this.statues);
      this.place();
    }
    const { day } = this;
    if (day !== undefined && this.laid?.day !== day) {
      const isFirst = this.laid === undefined;
      if (this.laid) this.going.push(this.laid);
      const hedges = new Thicket(models);
      const placed = hedgesOf(TURNABOUT, mazeOf(TURNABOUT, day));
      for (const _ of hedges.plant('maze', placed));
      this.group.add(hedges.group);
      this.laid = { day, hedges, down: isFirst ? 0 : 1 };
      if (!isFirst) rest('ropeCreak', x, z);
    }
    for (const one of this.going) this.move(one, one.down + (SINKS / DOWN) * delta, player);
    for (const { hedges } of this.going.filter(({ down }) => down >= 1)) {
      hedges.clear('maze');
      this.group.remove(hedges.group);
      hedges.group.traverse((part) => {
        if (part instanceof THREE.InstancedMesh) part.dispose();
      });
    }
    this.going = this.going.filter(({ down }) => down < 1);
    // The new ones come up once the old ones are gone.
    if (this.laid) {
      const step = this.going.length > 0 ? 0 : (SINKS / DOWN) * delta;
      this.move(this.laid, this.laid.down - step, player);
    }
  }

  private move(one: Laid, down: number, player: THREE.Vector3): void {
    one.down = Math.min(1, Math.max(0, down));
    one.hedges.group.position.y = -Math.round((one.down * DOWN) / PIXEL) * PIXEL;
    one.hedges.group.visible = one.down < 1;
    one.hedges.update(player.x, player.z, SEEN_FAR);
  }
}
