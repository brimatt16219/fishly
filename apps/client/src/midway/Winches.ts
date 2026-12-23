import type { Winch, WinchRules } from '@fishly/content';
import { hookOf, type TrapView, winchAt, winchOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { SPARK_STEP } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import type { TrapUse } from '../traps/TrapDesk';

/** Where the axle and the wheel of a winch are, from its foot, with its arm along +z. */
const AXLE = new THREE.Vector3(0, 1.12, 0);
const WHEEL = new THREE.Vector3(0, 3.1, 2.4);
/** How far under the wheel a trap stops, and the space between two on one rope. */
const UNDER_WHEEL = 1.15;
const APART = 1.0;
/** How deep the lowest trap starts, and seconds until the top one is up; then they hang a moment. */
const DEEP = 3.2;
const HAULS_FOR = 1.9;
const HANGS_FOR = 0.55;
const GOES_DOWN = 0.7;
/** Turns of the drum in a haul, moved a step at a time as heavy things are. */
const TURNS = 5;
/** Seconds between two clanks of the pawl. */
const CLANK = 0.19;

interface Standing {
  rules: Winch;
  group: THREE.Group;
  drum: THREE.Object3D;
  rope: THREE.Mesh;
  /** The painted flags on its board, one for each hook, up while the player's trap there has fish. */
  flags: readonly THREE.Mesh[];
}

interface Haul {
  winch: Standing;
  at: number;
  pots: readonly { object: THREE.Object3D; hook: number; wet: boolean }[];
  done: () => void;
  isTold: boolean;
  clanked: number;
}

export interface WinchesOptions {
  rules: WinchRules;
  models: ModelLibrary;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  sound: (name: 'winchClank' | 'winchRise', x: number, z: number) => void;
  /** The player's own traps, wherever they lie. */
  traps: () => readonly TrapView[];
  /** Empties what is in reach, once it has come up. */
  empty: () => void;
  /** Opens the list of traps, to hang one here. */
  choose: () => void;
}

/**
 * The winches of Long Legs: the drum, the rope, and what hangs on it as it is
 * hauled up. Only the player's own traps are shown, as only they know them.
 */
export class Winches {
  readonly group = new THREE.Group();
  private standing: Standing[] = [];
  private haul: Haul | undefined;
  private seconds = 0;

  constructor(private readonly options: WinchesOptions) {
    this.group.name = 'winches';
  }

  /** The winch a player stands at. */
  at(x: number, z: number): Winch | undefined {
    return winchAt(this.options.rules, x, z);
  }

  private on(winch: Winch): TrapView[] {
    const { rules, traps } = this.options;
    return traps().filter((trap) => !trap.lost && winchOf(rules, trap)?.id === winch.id);
  }

  /** Whether a trap hangs on the winch the player stands at. */
  reaches(trap: TrapView, x: number, z: number): boolean {
    const winch = this.at(x, z);
    return winch !== undefined && winchOf(this.options.rules, trap)?.id === winch.id;
  }

  use(x: number, z: number): TrapUse | undefined {
    const winch = this.at(x, z);
    if (!winch) return undefined;
    // Nothing else is offered while the rope comes up.
    if (this.haul) return { label: 'Hauling', away: -1, use: () => {} };
    const full = this.on(winch).filter(({ fish }) => fish > 0);
    const { choose } = this.options;
    if (full.length === 0) return { label: 'Hang a trap', away: -1, use: choose };
    const fish = full.reduce((sum, one) => sum + one.fish, 0);
    return {
      label: `Haul up (${fish})`,
      away: -1,
      use: () => this.start(winch, full),
      also: { label: 'The hooks', use: choose },
    };
  }

  private start(winch: Winch, full: readonly TrapView[]): void {
    const { models, rules, empty } = this.options;
    const standing = this.standing.find((one) => one.rules.id === winch.id);
    if (!standing) {
      empty();
      return;
    }
    const pots = full
      .map((trap) => ({ trap, hook: hookOf(rules, trap) ?? 0 }))
      .sort((a, b) => a.hook - b.hook)
      .map(({ trap, hook }) => {
        const model = `trap-${trap.kindId}`;
        const object = models.has(model) ? models.spawn(model) : new THREE.Group();
        object.visible = false;
        standing.group.add(object);
        return { object, hook, wet: true };
      });
    this.haul = {
      winch: standing,
      at: this.seconds,
      pots,
      done: empty,
      isTold: false,
      clanked: 0,
    };
  }

  clear(): void {
    for (const { object } of this.haul?.pots ?? []) object.removeFromParent();
    this.haul = undefined;
  }

  private build(): void {
    const { models, rules } = this.options;
    const line = new ToonMaterial({ color: PALETTE.rope });
    const flag = new ToonMaterial({ color: PALETTE.coralRed });
    this.standing = rules.winches.map((winch) => {
      const group = new THREE.Group();
      group.position.set(winch.x, winch.y, winch.z);
      group.rotation.y = (winch.turn * Math.PI) / 180;
      const drum = models.spawn('legs-winch-drum');
      drum.position.copy(AXLE);
      // From the drum up to the wheel, and from the wheel down into the sea.
      const slant = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1), line);
      slant.position.copy(AXLE).add(WHEEL).multiplyScalar(0.5);
      slant.scale.z = WHEEL.distanceTo(AXLE);
      slant.lookAt(group.localToWorld(WHEEL.clone()));
      const rope = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.07), line);
      const flags = [1.33, 1.05, 0.77].map((y) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.05), flag);
        mesh.position.set(1.42, y, 0);
        mesh.visible = false;
        return mesh;
      });
      group.add(drum, slant, rope, ...flags);
      group.updateMatrixWorld();
      slant.lookAt(group.localToWorld(WHEEL.clone()));
      this.group.add(group);
      return { rules: winch, group, drum, rope, flags };
    });
  }

  update(seconds: number, x: number, z: number): void {
    this.seconds = seconds;
    const { rules, models } = this.options;
    const [first] = rules.winches;
    if (!first) return;
    if (this.standing.length === 0) {
      if (!models.has('legs-winch-drum') || !models.holds('islet-long-legs')) return;
      this.build();
    }
    this.group.visible = Math.hypot(first.x - x, first.z - z) < 90;
    if (!this.group.visible) return;
    for (const { rules: winch, rope, flags } of this.standing) {
      // It hangs a little below the surface, and gives with the water.
      const foot = -winch.y - 0.6 + Math.sin(seconds * 0.9 + winch.x) * 0.05;
      rope.position.set(WHEEL.x, (WHEEL.y + foot) / 2, WHEEL.z);
      rope.scale.y = WHEEL.y - foot;
      const near = Math.hypot(winch.x - x, winch.z - z) < 40;
      const full = near ? this.on(winch).filter(({ fish }) => fish > 0) : [];
      flags.forEach((flag, hook) => {
        flag.visible = full.some((trap) => hookOf(rules, trap) === hook);
      });
    }
    this.pull();
  }

  private pull(): void {
    const { haul } = this;
    if (!haul) return;
    const { winch, pots } = haul;
    const { rope } = winch.rules;
    const { splash, ripple, sound } = this.options;
    const since = this.seconds - haul.at;
    const up = Math.min(1, since / HAULS_FOR);
    // The drum goes round in steps, and the rope with it.
    const steps = Math.floor(up / (SPARK_STEP / HAULS_FOR)) * (SPARK_STEP / HAULS_FOR);
    const down = Math.max(0, (since - HAULS_FOR - HANGS_FOR) / GOES_DOWN);
    const share = Math.min(1, steps) - Math.min(1, down);
    winch.drum.rotation.x = share * TURNS * Math.PI * 2;
    if (up < 1 && since - haul.clanked >= CLANK) {
      haul.clanked = since;
      sound('winchClank', winch.rules.x, winch.rules.z);
    }
    const water = -winch.rules.y;
    const top = WHEEL.y - UNDER_WHEEL;
    const lowest = pots.length - 1;
    pots.forEach((pot, i) => {
      const end = top - i * APART;
      const start = water - DEEP - (lowest - i) * 0.2;
      const height = start + (end - start) * share;
      pot.object.position.set(WHEEL.x, height, WHEEL.z);
      pot.object.rotation.y = 0.5 + i * 0.7 + Math.sin(this.seconds * 3 + i) * 0.16;
      pot.object.visible = height > water - 0.7;
      if (pot.wet && height > water && down === 0) {
        pot.wet = false;
        splash(rope.x, rope.z, 14, 1.3);
        ripple(rope.x, rope.z);
        sound('winchRise', rope.x, rope.z);
      } else if (!pot.wet && down === 0 && Math.random() < 0.2) splash(rope.x, rope.z, 1, 0.3);
    });
    if (since >= HAULS_FOR + HANGS_FOR * 0.6 && !haul.isTold) {
      haul.isTold = true;
      haul.done();
    }
    if (down >= 1) this.clear();
  }
}
