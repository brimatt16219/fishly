import { CLAMS, PARTS, SCHOOL_NET } from '@fishly/content';
import {
  type CaughtFish,
  clamAt,
  clamStands,
  type ShoreMessage,
  type ShoreProblem,
  type ShoreRequest,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { SeenFish } from '../passers/Passers';
import type { TrapUse } from '../traps/TrapDesk';

const PACK = 'shore';
const DRAWN_WITHIN = 60;
/** The hinge of a clam over its foot and behind its middle, as tools/models/shore.py has it. */
const HINGE = { y: 0.4, z: -0.5 } as const;
/** How far the lid stands open, in radians, and how fast it goes there. */
const OPEN = 1.15;
const SPEED = { open: 1.6, shut: 7 } as const;
/** The room counts a fish at the edge by where it knows the player: the page offers a little less. */
const SURE = 0.4;
/** Farther than any fish of a school is from another, as in the room. */
const WHOLE = 14;
/** Seconds of the net in the air, on the water and coming in. */
const THROW = { flies: 0.55, lies: 0.75, comes: 0.6 } as const;

const PROBLEMS: Readonly<Record<ShoreProblem, string>> = {
  away: 'Go closer to the clam.',
  shut: CLAMS.words.shut,
  had: CLAMS.words.had,
  none: 'The school has gone. Wait for the next.',
  net: 'Make a net at a workbench first.',
  wet: 'Your net is still wet.',
  rare: 'What swims there is nothing for a net.',
  bag: 'Your bag is full. Sell some fish first.',
  busy: 'Stand still first, with your line in.',
  trading: 'Finish your trade first.',
};

export interface ShoreShowOptions {
  models: ModelLibrary;
  say: (words: string, lasts?: number) => void;
  sound: (name: 'chip' | 'plunk' | 'haul', x: number, z: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  ask: (request: ShoreRequest) => void;
  stopFishing: () => void;
  /** The fish that swim about a spot, the nearest first. */
  near: (x: number, z: number, within: number) => SeenFish[];
  isLava: (x: number, z: number) => boolean;
  hasNet: () => boolean;
  /** The school is in: its card opens, and its heaviest fish is held up. */
  netted: (fish: CaughtFish[]) => void;
}

interface Shell {
  full: THREE.Object3D;
  bare: THREE.Object3D;
  lid: THREE.Object3D;
  open: number;
}

/**
 * What is taken from the shore by hand: pearls out of clams that yawn by the clock, and a
 * whole school in the net. The room decides both, and this shows them.
 */
export class ShoreShow {
  readonly group = new THREE.Group();
  /** The clams that have given this player their pearl today, and pearls until the best is sure. */
  private empty: readonly string[] = [];
  sure = CLAMS.by - 1;
  /** Milliseconds that the room's clock is ahead of the page's, and when the net is dry. */
  private ahead = 0;
  private dryAt = 0;
  private readonly shells = new Map<string, Shell>();
  private net:
    | { model: THREE.Object3D; from: THREE.Vector3; to: THREE.Vector3; age: number }
    | undefined;
  private inAt: { at: number; fish: CaughtFish[] } | undefined;

  constructor(private readonly options: ShoreShowOptions) {
    this.group.name = 'shore';
  }

  hear(message: ShoreMessage, player: THREE.Vector3): void {
    const { say, sound, ripple } = this.options;
    switch (message.type) {
      case 'shore':
        this.empty = message.empty;
        this.sure = message.sure;
        this.ahead = message.now - Date.now();
        this.dryAt = Date.now() + message.dries * 1000;
        break;
      case 'pearl': {
        const clam = CLAMS.clams.find(({ id }) => id === message.clam);
        if (clam) {
          sound('chip', clam.x, clam.z);
          ripple(clam.x, clam.z);
        }
        const name = PARTS.find(({ id }) => id === message.pearl)?.name ?? message.pearl;
        say(`${name}, for your pouch.${message.first ? ` ${CLAMS.words.first}` : ''}`, 7);
        break;
      }
      case 'netted': {
        const to = new THREE.Vector3(message.x, 0.04, message.z);
        this.throwNet(player, to);
        const seconds = this.net ? THROW.flies + THROW.lies + THROW.comes : 0;
        this.inAt = { at: seconds, fish: message.fish };
        break;
      }
      case 'refused':
        say(PROBLEMS[message.problem]);
        break;
    }
  }

  left(): void {
    this.empty = [];
    this.dryAt = 0;
    this.inAt = undefined;
  }

  clamUse(x: number, z: number): TrapUse | undefined {
    const clam = clamAt(CLAMS, x, z);
    if (!clam || this.empty.includes(clam.id) || this.stands(clam.id) <= 0) return undefined;
    return {
      label: 'Take the pearl',
      away: Math.hypot(clam.x - x, clam.z - z),
      use: () => {
        this.options.stopFishing();
        this.options.ask({ type: 'clam' });
      },
    };
  }

  /** Only over a whole school, with a net that is dry: there is nothing to press otherwise. */
  netUse(x: number, z: number): TrapUse | undefined {
    const { near, hasNet, isLava, ask, stopFishing } = this.options;
    if (!hasNet() || this.inAt || Date.now() < this.dryAt) return undefined;
    const about = near(x, z, SCHOOL_NET.reach + WHOLE);
    const many = (id: number) => about.filter((one) => one.id === id).length;
    const nearest = about.find(
      (one) =>
        one.away <= SCHOOL_NET.reach - SURE &&
        one.kind !== 'skim' &&
        !isLava(one.x, one.z) &&
        many(one.id) >= SCHOOL_NET.least,
    );
    if (!nearest) return undefined;
    return {
      label: `Throw the net (${many(nearest.id)})`,
      // A school is gone in a moment and a boat can be called later: only what one stands at goes before it.
      away: Math.min(0.5, nearest.away),
      use: () => {
        stopFishing();
        ask({ type: 'school' });
      },
    };
  }

  update(delta: number, player: THREE.Vector3): void {
    // Here by the time a net is thrown.
    if (this.options.hasNet()) this.options.models.fetch(PACK);
    for (const clam of CLAMS.clams) {
      const isNear = Math.hypot(player.x - clam.x, player.z - clam.z) < DRAWN_WITHIN;
      const shell = this.shells.get(clam.id) ?? (isNear ? this.build(clam) : undefined);
      if (!shell) continue;
      const isBare = this.empty.includes(clam.id);
      const isOpen = this.stands(clam.id) > 0;
      const goal = isOpen ? 1 : 0;
      const step = delta * (isOpen ? SPEED.open : SPEED.shut);
      const before = shell.open;
      shell.open += Math.min(step, Math.max(-step, goal - shell.open));
      if (isNear && before > 0 && shell.open === 0) this.options.ripple(clam.x, clam.z);
      shell.lid.rotation.x = -OPEN * shell.open;
      shell.full.visible = isNear && !isBare;
      shell.bare.visible = isNear && isBare;
      shell.lid.visible = isNear;
    }
    this.moveNet(delta);
  }

  /** Seconds that a clam stays open, by the room's clock; 0 or less while it is shut. */
  private stands(id: string): number {
    return clamStands(CLAMS, id, Date.now() + this.ahead);
  }

  private build({ id, x, y, z, turn }: (typeof CLAMS.clams)[number]): Shell | undefined {
    const { models } = this.options;
    if (!models.holds(PACK)) {
      models.fetch(PACK);
      return undefined;
    }
    const whole = new THREE.Group();
    const shell = {
      full: models.spawn('clam-bed', 0),
      bare: models.spawn('clam-bed', 1),
      lid: models.spawn('clam-lid'),
      open: 0,
    };
    shell.lid.position.set(0, HINGE.y, HINGE.z);
    whole.add(shell.full, shell.bare, shell.lid);
    whole.position.set(x, y, z);
    whole.rotation.y = THREE.MathUtils.degToRad(turn);
    this.group.add(whole);
    this.shells.set(id, shell);
    return shell;
  }

  private throwNet(player: THREE.Vector3, to: THREE.Vector3): void {
    const { models } = this.options;
    if (!models.holds(PACK)) {
      models.fetch(PACK);
      return;
    }
    if (this.net) this.group.remove(this.net.model);
    const model = models.spawn('net-thrown');
    const from = player.clone();
    from.y += 1.2;
    this.group.add(model);
    this.net = { model, from, to, age: 0 };
    this.moveNet(0);
  }

  private moveNet(delta: number): void {
    const { net, inAt } = this;
    if (net) {
      net.age += delta;
      const { flies, lies, comes } = THROW;
      const out = Math.min(1, net.age / flies);
      if (out >= 1 && net.age - delta < flies) {
        this.options.sound('plunk', net.to.x, net.to.z);
        this.options.splash(net.to.x, net.to.z, 24, 1.5);
      }
      const back = Math.min(1, Math.max(0, (net.age - flies - lies) / comes));
      const spread = Math.max(0.15, out * (1 - back * 0.85));
      const { position, scale } = net.model;
      position.lerpVectors(net.from, net.to, out * (1 - back));
      position.y += Math.sin(Math.PI * out) * 1.4 + Math.sin(Math.PI * back) * 0.8;
      // Drawn together it hangs down longer than it was wide.
      scale.set(spread, 1 + back * 2.5, spread);
      if (back >= 1) {
        this.group.remove(net.model);
        this.net = undefined;
      }
    }
    if (inAt) {
      inAt.at -= delta;
      if (inAt.at > 0) return;
      this.inAt = undefined;
      this.options.sound('haul', 0, 0);
      this.options.netted(inAt.fish);
    }
  }
}
