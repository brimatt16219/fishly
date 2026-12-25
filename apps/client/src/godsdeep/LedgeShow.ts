import { inRoom, type LedgeRules, SLEEPERS } from '@fishly/content';
import {
  isInRow,
  type LedgeMessage,
  type LedgeProblem,
  type LedgeRequest,
  rowAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import type { ModelLibrary } from '../models/ModelLibrary';

const PACK = 'inside-godsdeep';
/** Where the lamp of a sleeper hangs, by its own middle: over its nose. */
const LAMP = { y: 4.4, z: 2.9 } as const;
/** For so long before the hush the lamps blink, in seconds, and how often. */
const WARNS = 1.1;
const BLINKS = 4;

const PROBLEMS: Record<LedgeProblem, string> = {
  away: 'You are too far from the corner.',
  busy: 'Not with a line in the water.',
  trading: 'Finish your trade first.',
  blows: 'It blows as hard as it can already.',
};

export interface LedgeFrame {
  delta: number;
  hour: number;
  /** The room below that the player is in, if they are in one. */
  room: string | undefined;
  player: { x: number; z: number };
}

export interface LedgeHooks {
  say: (words: string, seconds?: number) => void;
  play: (effect: Effect) => void;
  ask: (request: LedgeRequest) => void;
  /** Whether the blanket is tucked in. */
  isTucked: () => boolean;
}

/**
 * The Draught and the Dormitory below the Godsdeep, as the page shows them: seven lamps
 * that burn as long as their sleepers snore, what one should do about it, and the corner
 * of a blanket. When they snore follows from the hour, and the room alone says who was
 * heard (`apps/server/src/room/Ledges.ts`).
 */
export class LedgeShow {
  readonly group = new THREE.Group();
  /** What to do just now in the row, where the goal's line stands. */
  goal: string | undefined;
  private readonly lamps: THREE.Object3D[] = [];
  private isUp = false;
  private room: string | undefined;
  private wasLoud: boolean | undefined;

  constructor(
    private readonly rules: LedgeRules,
    private readonly models: ModelLibrary,
    private readonly hooks: LedgeHooks,
  ) {
    this.group.visible = false;
  }

  update({ hour, room, player, delta }: LedgeFrame): void {
    const { row, draught } = this.rules;
    if (room !== this.room) {
      this.room = room;
      this.wasLoud = undefined;
      if (room === row.room) {
        this.hooks.say(
          'Seven of them, asleep. Walk while they snore, and stand while they do not.',
          7,
        );
      } else if (room === draught.room && !this.hooks.isTucked()) {
        this.hooks.say('It blows. Fish here bite soon, and begin with a head start.', 6);
      }
    }
    this.goal = undefined;
    this.group.visible = room === row.room;
    if (!this.group.visible) return;
    this.hang();
    const { isLoud, left } = rowAt(this.rules, hour);
    const warns = isLoud && left <= WARNS;
    const isLit = isLoud && (!warns || Math.floor(left * BLINKS * 2) % 2 === 0);
    this.lamps.forEach((lamp, i) => {
      lamp.visible = isLit;
      // They swing a little with each breath.
      lamp.rotation.z +=
        (Math.sin(hour * 60 * 1.4 + i) * 0.12 - lamp.rotation.z) * Math.min(1, delta * 8);
    });
    if (this.wasLoud !== isLoud) {
      if (this.wasLoud !== undefined || isLoud) this.hooks.play(isLoud ? 'rowSnores' : 'rowHushes');
      this.wasLoud = isLoud;
    }
    if (!isInRow(this.rules, player.x)) this.goal = 'Walk while they snore';
    else if (!isLoud) this.goal = 'Hush! Stand still';
    else this.goal = warns ? 'Stand...' : 'They snore: walk';
  }

  /** What there is to do at the loose corner, once the rest is tucked in. */
  use(x: number, z: number): { label: string; away: number; use: () => void } | undefined {
    const { corner, room } = this.rules.draught;
    if (this.room !== room || !this.hooks.isTucked()) return undefined;
    const away = Math.hypot(corner.x - x, corner.z - z);
    if (away > corner.reach) return undefined;
    return {
      label: this.isUp ? 'Lay the corner down' : 'Lift the corner',
      away,
      use: () => this.hooks.ask({ type: 'corner' }),
    };
  }

  hear(message: LedgeMessage): void {
    if (message.type === 'refused') {
      this.hooks.say(PROBLEMS[message.problem]);
    } else if (message.type === 'heard') {
      this.hooks.play('rowHeard');
      this.hooks.say('One of them opens an eye, and sighs. You are back at the door.', 5);
    } else {
      this.isUp = message.isUp;
      this.hooks.play('draughtBlows');
      this.hooks.say(
        message.isUp
          ? 'The draught is in again. The fish sit up, all of them, and are cross.'
          : 'Smooth. The water lies down again.',
        5,
      );
    }
  }

  left(): void {
    this.isUp = false;
    this.room = undefined;
    this.goal = undefined;
  }

  private hang(): void {
    if (this.lamps.length > 0 || !this.models.holds(PACK)) return;
    for (const { x, z, turn } of SLEEPERS) {
      const lamp = this.models.spawn('deep-night-lamp');
      const at = inRoom(this.rules.row.room, x, z);
      const angle = (turn * Math.PI) / 180;
      lamp.position.set(at.x + Math.sin(angle) * LAMP.z, LAMP.y, at.z + Math.cos(angle) * LAMP.z);
      this.lamps.push(lamp);
      this.group.add(lamp);
    }
  }
}
