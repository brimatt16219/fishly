import {
  BONES,
  BRUSHWORK,
  CLOAKROOM,
  FLEETING,
  FORTS,
  GEMS,
  GEODE,
  HALF_MADE,
  HEARTH,
  LANTERN_DRIFT,
  LENDING,
  MOTHS,
  ORCHARD,
  UNDERTOW,
  WINCHES,
} from '@fishly/content';
import type { MidwayMessage, MidwayProblem, MidwayRequest, TrapView } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { MidwayEffect } from '../audio/midwayRecipes';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';
import { Moths } from './Moths';
import { Orchard } from './Orchard';
import { Winches } from './Winches';

const PROBLEMS: Record<MidwayProblem, string> = {
  away: 'Stand closer.',
  baked: 'The cake wants no more fish.',
  unbaked: 'It is not done yet.',
  kind: 'That one is in it already, or would not do.',
  share: 'Leave some for the others. You may put in another in a minute.',
  had: 'You have had yours.',
  mended: 'It stands already.',
  rests: 'Let somebody else carry that one for a minute.',
  net: 'You need a net for that. Eudora Wane lends them.',
  bare: 'It has nothing left. Give it a couple of minutes.',
  empty: 'You have no wood in your arms. There is a pile of it outside.',
  full: HEARTH.words.full,
  runs: GEODE.words.busy,
  lies: GEODE.words.others,
  hammer: GEMS.words.hammer,
  dry: FLEETING.bowls.words.dry,
  stopped: 'Somebody has put the stopper in already.',
  spare: 'You have no fish with you that would do for it.',
  hums: 'It is on its way already. Say the next one after this.',
  settles: BRUSHWORK.words.rests,
  lone: BRUSHWORK.words.lone,
  fished: BRUSHWORK.words.fished,
  tea: FORTS.words.shut,
  chipped: GEMS.words.bare,
  emptied: BONES.words.empty,
  hole: BONES.words.hole,
  few: BONES.words.few,
  whole: BONES.words.again,
  pegs: CLOAKROOM.words.none,
  swims: CLOAKROOM.words.out,
  trading: 'Finish the trade first.',
  short: UNDERTOW.plug.words.short,
  pulled: 'The plug is out already. The last stair is dry.',
  suit: UNDERTOW.plug.words.suit,
  busy: 'Land your fish first.',
  landing: UNDERTOW.fleet.words.others,
  dressed: 'They hang level. Leave them so.',
  enough: HALF_MADE.words.enough,
  lit: LANTERN_DRIFT.words.again,
  out: 'One book at a time. Bring the other one back first.',
  'none-out': LENDING.words.none,
  early: LENDING.bang.words.early,
  said: LENDING.bang.words.said,
};

export interface MidwayOptions {
  models: ModelLibrary;
  sparks: Sparks;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  sound: (name: MidwayEffect, x: number, z: number) => void;
  /** The height of water lying on the land at a spot, or nothing out at sea. */
  poolLevel: (x: number, z: number) => number | undefined;
  ask: (request: MidwayRequest) => void;
  say: (words: string, lasts?: number) => void;
  /** Brings an idle line in. */
  stopFishing: () => void;
  /** The player's own traps, and what the winches do with them. */
  traps: () => readonly TrapView[];
  emptyTraps: () => void;
  chooseTrap: () => void;
  groundAt: (x: number, z: number) => number | undefined;
  /** Whether a quest was ever taken. */
  hasTaken: (quest: string) => boolean;
  facing: () => number;
  /** Turns the player, and swings the net in their hand. */
  swing: (facing: number) => void;
  swingOther: (id: string) => void;
  whereIs: (id: string) => { x: number; y: number; z: number } | undefined;
}

/**
 * What the small places have that nowhere else has, in one thing for the page
 * to hold: it hears the room, draws what goes on there, and says what can be
 * done from where the player stands.
 */
export class Midway {
  readonly group = new THREE.Group();
  readonly orchard: Orchard;
  readonly winches: Winches;
  readonly moths: Moths;

  constructor(private readonly options: MidwayOptions) {
    this.group.name = 'midway';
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
    this.moths = new Moths({
      ...options,
      rules: MOTHS,
      hasNet: () => options.hasTaken(MOTHS.quest),
      ask: (facing) => {
        options.stopFishing();
        options.ask({ type: 'swing', facing });
      },
    });
    this.group.add(this.orchard.group, this.winches.group, this.moths.group);
  }

  hear(message: MidwayMessage, player: { x: number; z: number }): void {
    switch (message.type) {
      case 'fell': {
        this.orchard.fell(message);
        const tree = ORCHARD.trees.find(({ id }) => id === message.tree);
        const isHere = tree && Math.hypot(tree.x - player.x, tree.z - player.z) < 14;
        const fruit = ORCHARD.fruits.find(({ id }) => id === message.fruit);
        if (isHere && fruit && message.ago < 1) this.options.say(fruit.words, 5);
        break;
      }
      case 'moths':
      case 'fly':
        this.moths.hear(message.moths, message.type === 'moths');
        break;
      case 'gone':
        this.moths.gone(message.ids, message.by);
        break;
      case 'swung':
        this.moths.swung(message.by);
        break;
      case 'caught': {
        this.moths.caught();
        const names = message.kinds.map(
          (kind) => MOTHS.kinds.find(({ id }) => id === kind)?.name ?? 'Moth',
        );
        const words = names.length > 1 ? `${names.length} at once! ${names.join(', ')}` : names[0];
        this.options.say(message.kept > 0 ? `${words}` : `${words}, but the jar is full.`, 2.5);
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
    this.moths.clear();
  }

  use(x: number, z: number): TrapUse | undefined {
    return this.orchard.use(x, z) ?? this.winches.use(x, z) ?? this.moths.use();
  }

  update(seconds: number, delta: number, player: THREE.Vector3): void {
    const { x, z } = player;
    this.orchard.update(seconds, x, z);
    this.winches.update(seconds, x, z);
    this.moths.update(seconds, delta, player);
  }
}
