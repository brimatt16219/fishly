import { OFFERINGS, type Offering } from '@fishly/content';
import type { RodMessage, RodRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { MomentEffect } from '../audio/momentRecipes';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';

const DRAWN_WITHIN = 40;
/** The door, by its hinge, and what lies in the locker, from the locker's own middle. */
const HINGE = { x: -0.75, y: 0.14, z: 0.32 } as const;
/** Where the fingers sit on the door, from its hinge: four, and the thumb. */
const FINGERS = [
  { x: 0.57, y: 1.04, lean: 0.12 },
  { x: 0.69, y: 1.07, lean: 0.04 },
  { x: 0.81, y: 1.07, lean: -0.04 },
  { x: 0.93, y: 1.04, lean: -0.12 },
  { x: 0.99, y: 0.78, lean: -0.95 },
] as const;
/** How far it swings, and seconds that it takes. */
const OPENS = 1.95;
const SWINGS = 1.4;
/** The rod that hangs in it. */
const INSIDE = 'old-hand-rod';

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
  /** Each finger twice, open and shut. */
  fingers: { open: THREE.Object3D; shut: THREE.Object3D }[];
  rod: THREE.Object3D;
}

/**
 * Doors that ask for something and then stand open for everybody near (`OFFERINGS`, task
 * 5.136): a wooden hand whose fingers shut one by one over what is laid in it.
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

  /** What a refused offer means here. */
  get nothing(): string {
    return OFFERINGS[0]?.words.none ?? '';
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
      this.options.sound('momentHand', x, z);
      this.options.sound('special', x, z);
    } else if (wasOpen && message.open === undefined) {
      this.options.say(door.words.shut, 5);
      this.options.sound('momentHand', x, z);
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
      stands.leaf.rotation.y = -OPENS * now * now * (3 - 2 * now);
      stands.rod.visible = now > 0;
      const laid = this.told.get(door.id)?.laid ?? [];
      stands.fingers.forEach(({ open, shut }, i) => {
        shut.visible = goal === 1 || laid.includes(i);
        open.visible = !shut.visible;
      });
    }
  }

  private build(door: Offering): Door | undefined {
    const { models } = this.options;
    if (!models.has('compromise-locker-door') || !models.ready('compromise-locker-door')) return;
    const group = new THREE.Group();
    group.position.set(door.door.x, door.y, door.door.z);
    group.rotation.y = (door.door.turn * Math.PI) / 180;
    const leaf = new THREE.Group();
    leaf.position.set(HINGE.x, HINGE.y, HINGE.z);
    leaf.add(models.spawn('compromise-locker-door'));
    const fingers = FINGERS.map(({ x, y, lean }) => {
      const both = [0, 1].map((version) => {
        const finger = models.spawn('compromise-locker-finger', version);
        finger.position.set(x, y, 0.16);
        finger.rotation.z = lean;
        leaf.add(finger);
        return finger;
      });
      const [open = new THREE.Group(), shut = new THREE.Group()] = both;
      return { open, shut };
    });
    const rod = models.spawn(INSIDE);
    rod.position.set(0.05, 0.25, 0);
    rod.rotation.set(-Math.PI / 2, 0, 0);
    rod.rotation.order = 'YXZ';
    rod.rotation.y = Math.PI / 2;
    group.add(leaf, rod);
    this.group.add(group);
    const built = { door, group, leaf, fingers, rod };
    this.doors.set(door.id, built);
    return built;
  }
}
