import { LAMP_ROUND, type OldLamp } from '@fishly/content';
import {
  burns,
  type LampMessage,
  type LampProblem,
  type LampRequest,
  lampsOf,
  townLit,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';

/** Farther from what the camera looks at than this a flame is not drawn. */
const SHOWN_WITHIN = 60;
/** Farther from the player than this nobody hears a lamp catch. */
const HEARD_WITHIN = 26;
/** How high over the ground the glass of an old lamp is. */
const GLASS = 2.6;
/** Seconds left of a flame from which it gutters, and is said to. */
const LOW = 7;
/** Seconds the last word on a round stays in the goal line. */
const LAST_WORD = 6;

const PROBLEMS: Record<LampProblem, string> = {
  away: 'Stand a little nearer.',
  out: "You have no flame. The pole is on the lamplighter's barrow.",
  lit: 'This flame has been there already.',
  busy: 'Not with your hands full.',
  trading: 'Finish your trade first.',
  unknown: 'There is nothing to light.',
};

/** Seconds as a clock says them: 1:07. */
const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export interface LampShowOptions {
  models: ModelLibrary;
  sparks: Sparks;
  playAt: (effect: Effect, x: number, z: number) => void;
  play: (effect: Effect) => void;
  say: (words: string) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  ask: (request: LampRequest) => void;
  /** Whether the player has found the lamp that nobody counts. */
  knowsTenth: () => boolean;
}

interface Run {
  /** When the flame goes out and how long it lasts, on the page's clock. */
  until: number;
  whole: number;
  from: number;
  lit: readonly number[];
}

/**
 * The lamplighter's round of Lanternquay: the old lamps that burn, for
 * everybody, and the flame that this player carries. The room says all of it.
 */
export class LampShow {
  readonly group = new THREE.Group();
  /** Their best round, in seconds. */
  best: number | undefined;
  private readonly options: LampShowOptions;
  private readonly lamps: readonly OldLamp[] = lampsOf(LAMP_ROUND);
  private readonly flames: (THREE.Object3D | undefined)[] = [];
  private bits: number | undefined;
  private run: Run | undefined;
  private last: { words: string; until: number } | undefined;
  private seconds = 0;
  private nextSpark = 0;
  private warned = false;
  private player = { x: 0, z: 0 };
  private readonly gold = [0xfff8e2, 0xffd27a, 0xf79a3e, 0xb8502e].map((c) => new THREE.Color(c));
  private readonly arrow = new THREE.Vector3();

  constructor(options: LampShowOptions) {
    this.options = options;
    this.group.name = 'old lamps';
  }

  /** Whether the player carries a flame, in place of their rod. */
  get carries(): boolean {
    return this.run !== undefined;
  }

  take(): void {
    this.options.ask(this.run ? { type: 'leave' } : { type: 'take' });
  }

  light(lamp: number): void {
    this.options.ask({ type: 'light', lamp });
  }

  /** The lamps to be offered: those this flame has not been to. */
  get open(): { lamp: OldLamp; index: number }[] {
    const { run } = this;
    if (!run) return [];
    return this.lamps
      .map((lamp, index) => ({ lamp, index }))
      .filter(
        ({ index }) =>
          !run.lit.includes(index) &&
          (index < LAMP_ROUND.lamps.length || this.options.knowsTenth()),
      );
  }

  hear(message: LampMessage): void {
    const { options, seconds } = this;
    switch (message.type) {
      case 'round':
        if (!this.run) {
          options.play('lampCatch');
          this.last = undefined;
        }
        this.warned = false;
        this.run = {
          until: seconds + message.left,
          whole: message.whole,
          from: seconds - message.since,
          lit: message.lit,
        };
        break;
      case 'done': {
        this.run = undefined;
        const time = clock(message.seconds);
        const better = message.best === undefined || message.seconds < message.best;
        options.announce(
          message.quick ? 'A quick round' : 'The town is lit',
          `Nine lamps, ${time}`,
          [
            message.coins > 0
              ? `${message.coins} coins and ${message.xp} XP`
              : `The next wage is in ${message.rest ?? 0} min`,
            better && message.best !== undefined
              ? `Your best was ${clock(message.best)}`
              : 'Fish bite sooner while they burn',
          ],
        );
        break;
      }
      case 'out':
        this.run = undefined;
        options.play('lampOut');
        this.last = {
          words: message.put
            ? 'You put the flame out.'
            : `The flame is out. ${message.lit}/${LAMP_ROUND.lamps.length} lamps.`,
          until: seconds + LAST_WORD,
        };
        break;
      case 'best':
        this.best = message.best;
        break;
      case 'refused':
        options.say(PROBLEMS[message.problem]);
        break;
    }
  }

  /** The room is left: nothing of it is known any more. */
  left(): void {
    this.run = undefined;
    this.last = undefined;
    this.bits = undefined;
  }

  /** What the goal line says while a round is on. */
  get goal(): string | undefined {
    const { run, last, seconds } = this;
    if (!run) return last && seconds < last.until ? last.words : undefined;
    const nine = LAMP_ROUND.lamps.length;
    const count = run.lit.filter((lamp) => lamp < nine).length;
    const left = Math.max(0, Math.ceil(run.until - seconds));
    const next = this.nearest;
    return `Flame ${left}  Lamps ${count}/${nine}${next ? `  Next: ${next.name}` : ''}`;
  }

  /** The lamp nearest the player that the round still wants. */
  private get nearest(): OldLamp | undefined {
    const away = ({ x, z }: OldLamp): number => Math.hypot(x - this.player.x, z - this.player.z);
    return this.open
      .filter(({ index }) => index < LAMP_ROUND.lamps.length)
      .map(({ lamp }) => lamp)
      .sort((a, b) => away(a) - away(b))[0];
  }

  /** Where it stands, for an arrow. */
  get at(): THREE.Vector3 | undefined {
    const lamp = this.nearest;
    return lamp && this.arrow.set(lamp.x, lamp.y + GLASS + 1, lamp.z);
  }

  /** Where the light of those that burn falls, for the lamps of the picture. */
  get spots(): THREE.Vector3[] {
    const { bits = 0 } = this;
    return this.lamps
      .filter((_, i) => burns(bits, i))
      .map(({ x, y, z }) => new THREE.Vector3(x, y + GLASS, z));
  }

  /** Whether all nine burn, so that fish bite sooner. */
  get isLit(): boolean {
    return townLit(LAMP_ROUND, this.bits ?? 0);
  }

  update(
    seconds: number,
    bits: number,
    player: { x: number; z: number },
    focus: { x: number; z: number },
    tip: THREE.Vector3 | undefined,
  ): void {
    this.seconds = seconds;
    this.player = { x: player.x, z: player.z };
    const { options, run } = this;
    if (run && seconds > run.until + 1.5) this.run = undefined;
    // What burnt already as the page came in has not just been lit.
    const before = this.bits ?? bits;
    this.bits = bits;
    this.lamps.forEach((lamp, i) => {
      const on = burns(bits, i);
      let flame = this.flames[i];
      if (on && !flame) {
        flame = options.models.spawn('old-lamp-flame');
        flame.position.set(lamp.x, lamp.y, lamp.z);
        this.flames[i] = flame;
        this.group.add(flame);
      }
      if (flame) {
        flame.visible = on && Math.hypot(lamp.x - focus.x, lamp.z - focus.z) < SHOWN_WITHIN;
      }
      if (
        on !== burns(before, i) &&
        Math.hypot(lamp.x - player.x, lamp.z - player.z) < HEARD_WITHIN
      ) {
        options.playAt(on ? 'lampCatch' : 'lampOut', lamp.x, lamp.z);
        if (on) this.burst(lamp);
      }
    });
    if (!run || !tip) return;
    const left = run.until - seconds;
    if (left < LOW && !this.warned) {
      this.warned = true;
      options.play('lampLow');
    }
    if (seconds < this.nextSpark) return;
    // It smokes and spits more as it burns down.
    this.nextSpark = seconds + (left < LOW ? 0.07 : 0.2);
    options.sparks.add({
      x: tip.x + (Math.random() - 0.5) * 0.12,
      y: tip.y + 0.12,
      z: tip.z + (Math.random() - 0.5) * 0.12,
      vx: (Math.random() - 0.5) * 0.3,
      vy: 0.7 + Math.random() * 0.5,
      vz: (Math.random() - 0.5) * 0.3,
      life: 7 * SPARK_STEP,
      ramp: this.gold,
      shapes: ['dot'],
    });
  }

  private burst({ x, y, z }: OldLamp): void {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      this.options.sparks.add({
        x: x + Math.cos(a) * 0.2,
        y: y + GLASS,
        z: z + Math.sin(a) * 0.2,
        vx: Math.cos(a) * 1.1,
        vy: 0.9 + (i % 3) * 0.4,
        vz: Math.sin(a) * 1.1,
        life: 10 * SPARK_STEP,
        ramp: this.gold,
        shapes: ['plus', 'dot'],
      });
    }
  }
}
