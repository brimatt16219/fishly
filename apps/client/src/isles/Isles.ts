import { ORCHARD, WINCHES } from '@fishly/content';
import type { IslesMessage, IslesProblem, IslesRequest, TrapView } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { IslesEffect } from '../audio/islesRecipes';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';
import { Orchard } from './Orchard';
import { Winches } from './Winches';

const PROBLEMS: Record<IslesProblem, string> = {
  away: 'Stand closer to the tree.',
  bare: 'It has nothing left. Give it a couple of minutes.',
};

export interface IslesOptions {
  models: ModelLibrary;
  sparks: Sparks;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  sound: (name: IslesEffect, x: number, z: number) => void;
  /** The height of water lying on the land at a spot, or nothing out at sea. */
  poolLevel: (x: number, z: number) => number | undefined;
  ask: (request: IslesRequest) => void;
  say: (words: string, lasts?: number) => void;
  /** Brings an idle line in. */
  stopFishing: () => void;
  /** The player's own traps, and what the winches do with them. */
  traps: () => readonly TrapView[];
  emptyTraps: () => void;
  chooseTrap: () => void;
}

/**
 * What the small places have that nowhere else has, in one thing for the page
 * to hold: it hears the room, draws what goes on there, and says what can be
 * done from where the player stands.
 */
export class Isles {
  readonly group = new THREE.Group();
  readonly orchard: Orchard;
  readonly winches: Winches;

  constructor(private readonly options: IslesOptions) {
    this.group.name = 'isles';
    this.orchard = new Orchard({
      ...options,
      rules: ORCHARD,
      waterAt: (x, z) => options.poolLevel(x, z) ?? 0,
      ask: (tree) => {
        options.stopFishing();
        options.ask({ type: 'shake', tree });
      },
    });
    this.winches = new Winches({
      ...options,
      rules: WINCHES,
      empty: options.emptyTraps,
      choose: () => {
        options.stopFishing();
        options.chooseTrap();
      },
    });
    this.group.add(this.orchard.group, this.winches.group);
  }

  hear(message: IslesMessage, player: { x: number; z: number }): void {
    switch (message.type) {
      case 'fell': {
        this.orchard.fell(message);
        const tree = ORCHARD.trees.find(({ id }) => id === message.tree);
        const isHere = tree && Math.hypot(tree.x - player.x, tree.z - player.z) < 14;
        const fruit = ORCHARD.fruits.find(({ id }) => id === message.fruit);
        if (isHere && fruit && message.ago < 1) this.options.say(fruit.words, 5);
        break;
      }
      case 'refused':
        this.options.say(PROBLEMS[message.problem]);
        break;
    }
  }

  /** The connection is gone, and with it what the room knew. */
  left(): void {
    this.orchard.clear();
    this.winches.clear();
  }

  use(x: number, z: number): TrapUse | undefined {
    return this.orchard.use(x, z) ?? this.winches.use(x, z);
  }

  update(seconds: number, x: number, z: number): void {
    this.orchard.update(seconds, x, z);
    this.winches.update(seconds, x, z);
  }
}
