import { OFFERINGS, type Offering } from '@fishly/content';
import type { RodMessage, RodRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { MomentEffect } from '../audio/momentRecipes';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';

const DRAWN_WITHIN = 40;
/** Seconds that a door takes to swing. */
const SWINGS = 1.4;

/** How a door is put together. Places are from its own middle, and those on the leaf from its hinge. */
interface Look {
  leaf: string;
  hinge: { x: number; y: number; z: number };
  /** The axis it swings about, and how far. */
  axis: 'x' | 'y';
  opens: number;
  /** What shows that one of the fish is in: its first version without, its second with it. */
  mark: string;
  marks: readonly { x: number; y: number; z: number; rx?: number; rz?: number }[];
  /** The rod that is in there, and how it lies. */
  rod: {
    id: string;
    at: readonly [number, number, number];
    turn: readonly [number, number, number];
  };
  sound: MomentEffect;
}
/** How far the window of the skylight leans, and where its five keyholes are, along its lower rail. */
const LEANS = 0.43;
const LOOKS: Readonly<Record<string, Look>> = {
  // A hand, whose four fingers and thumb shut over what is laid in it.
  'hold-locker': {
    leaf: 'compromise-locker-door',
    hinge: { x: -0.75, y: 0.14, z: 0.32 },
    axis: 'y',
    opens: -1.95,
    mark: 'compromise-locker-finger',
    marks: [
      { x: 0.57, y: 1.04, z: 0.16, rz: 0.12 },
      { x: 0.69, y: 1.07, z: 0.16, rz: 0.04 },
      { x: 0.81, y: 1.07, z: 0.16, rz: -0.04 },
      { x: 0.93, y: 1.04, z: 0.16, rz: -0.12 },
      { x: 0.99, y: 0.78, z: 0.16, rz: -0.95 },
    ],
    rod: { id: 'old-hand-rod', at: [0.05, 0.25, 0], turn: [-Math.PI / 2, Math.PI / 2, 0] },
    sound: 'momentHand',
  },
  // A window with five keyholes. The rod stands up through it once it is open.
  skylight: {
    leaf: 'gable-skylight-leaf',
    hinge: { x: 0, y: 1.08, z: -0.62 },
    axis: 'x',
    opens: -1.45,
    mark: 'gable-skylight-key',
    marks: [-0.6, -0.3, 0, 0.3, 0.6].map((x) => ({ x, y: -0.44, z: 1.14, rx: LEANS })),
    rod: { id: 'day-job-rod', at: [0, 0.4, 0.1], turn: [-1.42, Math.PI / 2, 0] },
    sound: 'momentGrapnel',
  },
  // The Cloakroom of Gracefall: a hook for each guest, and in there the foil among the umbrellas.
  'coat-door': {
    leaf: 'gracefall-coat-door-leaf',
    hinge: { x: -0.75, y: 0.08, z: 0.22 },
    axis: 'y',
    opens: -1.9,
    mark: 'gracefall-coat-door-hook',
    marks: [0.19, 0.47, 0.75, 1.03, 1.31].map((x) => ({ x, y: 1.36, z: 0.08 })),
    rod: { id: 'fine-point-rod', at: [0.05, 0.3, 0.1], turn: [-1.42, Math.PI / 2, 0] },
    sound: 'momentPinned',
  },
};

type DoorMessage = Extract<RodMessage, { type: 'door' }>;

export interface LockerShowOptions {
  models: ModelLibrary;
  ask: (request: RodRequest) => void;
  say: (words: string, lasts?: number) => void;
  sound: (name: RestEffect | MomentEffect | 'special', x: number, z: number) => void;
  stopFishing: () => void;
}

interface Door {
  door: Offering;
  group: THREE.Group;
  leaf: THREE.Group;
  look: Look;
  /** Each mark twice, without its fish and with it. */
  marks: { open: THREE.Object3D; shut: THREE.Object3D }[];
  rod: THREE.Object3D;
}

/**
 * Doors that ask for something and then stand open for everybody near (`OFFERINGS`, task
 * 5.136): a wooden hand whose fingers shut one by one over what is laid in it, and a window
 * with five keyholes.
 */
export class LockerShow {
  readonly group = new THREE.Group();
  private readonly told = new Map<string, DoorMessage & { until: number }>();
  private readonly doors = new Map<string, Door>();
  private readonly swung = new Map<string, number>();

  constructor(private readonly options: LockerShowOptions) {
    this.group.name = 'offerings';
  }

  /** What stands at a shut door: a button to lay something in. */
  get uses(): {
    label: string;
    places: { area: 'lanternquay'; x: number; z: number; reach: number }[];
    use: () => void;
  }[] {
    const { isOpen } = this;
    return OFFERINGS.map((door) => ({
      label: door.words.key,
      get places() {
        const { id, x, z, reach } = door;
        return isOpen(id) ? [] : [{ area: 'lanternquay' as const, x, z, reach }];
      },
      use: () => {
        this.options.stopFishing();
        const lies = this.told.get(door.id)?.laid.length ?? 0;
        this.options.say(`${door.words.near} (${lies} of ${door.fish.length})`, 5);
        this.options.ask({ type: 'offer', door: door.id });
      },
    }));
  }

  readonly isOpen = (id: string): boolean => (this.told.get(id)?.until ?? 0) > performance.now();

  /** Whether somebody stands at one of them. */
  isNear({ x, z }: { x: number; z: number }): boolean {
    return OFFERINGS.some((door) => Math.hypot(x - door.x, z - door.z) <= door.reach + 0.5);
  }

  /** What a refused offer means at the door that somebody stands at. */
  nothing({ x, z }: { x: number; z: number }): string {
    const off = (door: Offering): number => Math.hypot(x - door.x, z - door.z);
    return [...OFFERINGS].sort((a, b) => off(a) - off(b))[0]?.words.none ?? '';
  }

  hear(message: DoorMessage): void {
    const door = OFFERINGS.find(({ id }) => id === message.door);
    if (!door) return;
    const before = this.told.get(message.door);
    const wasOpen = this.isOpen(message.door);
    this.told.set(message.door, {
      ...message,
      until: message.open === undefined ? 0 : performance.now() + message.open * 1000,
    });
    // Not when one has just come: what it was before is not known.
    if (!before || !this.doors.get(door.id)?.group.visible) return;
    const { x, z } = door.door;
    if (message.open !== undefined && !wasOpen) {
      this.options.say(door.words.open, 6);
      this.options.sound(LOOKS[door.id]?.sound ?? 'momentHand', x, z);
      this.options.sound('special', x, z);
    } else if (wasOpen && message.open === undefined) {
      this.options.say(door.words.shut, 5);
      this.options.sound(LOOKS[door.id]?.sound ?? 'momentHand', x, z);
    } else if (message.laid.length > before.laid.length) {
      const who = message.by === undefined ? '' : `${message.by}: `;
      this.options.say(
        `${who}${door.words.laid} (${message.laid.length} of ${door.fish.length})`,
        4,
      );
      this.options.sound('momentCaught', x, z);
    }
  }

  update(delta: number, player: THREE.Vector3): void {
    for (const door of OFFERINGS) {
      const isNear = Math.hypot(player.x - door.x, player.z - door.z) < DRAWN_WITHIN;
      const stands = this.doors.get(door.id) ?? (isNear ? this.build(door) : undefined);
      if (!stands) continue;
      stands.group.visible = isNear;
      if (!isNear) continue;
      const goal = this.isOpen(door.id) ? 1 : 0;
      const was = this.swung.get(door.id) ?? goal;
      const now = was + Math.max(-delta / SWINGS, Math.min(delta / SWINGS, goal - was));
      this.swung.set(door.id, now);
      stands.leaf.rotation[stands.look.axis] = stands.look.opens * now * now * (3 - 2 * now);
      stands.rod.visible = now > 0;
      const laid = this.told.get(door.id)?.laid ?? [];
      stands.marks.forEach(({ open, shut }, i) => {
        shut.visible = goal === 1 || laid.includes(i);
        open.visible = !shut.visible;
      });
    }
  }

  private build(door: Offering): Door | undefined {
    const { models } = this.options;
    const look = LOOKS[door.id];
    if (!look || !models.has(look.leaf) || !models.ready(look.leaf)) return undefined;
    const group = new THREE.Group();
    group.position.set(door.door.x, door.y, door.door.z);
    group.rotation.y = (door.door.turn * Math.PI) / 180;
    const leaf = new THREE.Group();
    leaf.position.set(look.hinge.x, look.hinge.y, look.hinge.z);
    leaf.add(models.spawn(look.leaf));
    const marks = look.marks.map(({ x, y, z, rx = 0, rz = 0 }) => {
      const both = [0, 1].map((version) => {
        const mark = models.spawn(look.mark, version);
        mark.position.set(x, y, z);
        mark.rotation.set(rx, 0, rz);
        leaf.add(mark);
        return mark;
      });
      const [open = new THREE.Group(), shut = new THREE.Group()] = both;
      return { open, shut };
    });
    const rod = models.spawn(look.rod.id, look.rod.id === 'day-job-rod' ? 1 : 0);
    rod.position.set(...look.rod.at);
    rod.rotation.set(...look.rod.turn, 'YXZ');
    group.add(leaf, rod);
    this.group.add(group);
    const built = { door, look, group, leaf, marks, rod };
    this.doors.set(door.id, built);
    return built;
  }
}
