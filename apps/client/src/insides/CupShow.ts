import { CUPS, type CupCourse } from '@fishly/content';
import {
  type CupMessage,
  type CupProblem,
  type CupRequest,
  type CupSpot,
  courseOf,
  cupAt,
  legSeconds,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { waterLevel } from '../water/level';

const MODEL = 'stream-cup';
/** Times its own size: it has to be seen from the next step up. */
const SIZE = 1.4;
/** Farther from the player than this a cup is neither drawn nor heard. */
const SHOWN_WITHIN = 60;
/** A cup rocks this far, in radians, and turns once round in so many seconds. */
const ROCKS = 0.09;
const TURNS_IN = 9;
/** Seconds before it goes over the edge that its player is told to hurry. */
const HURRY = 8;
/** Seconds the last word on a cup stays in the goal line. */
const LAST_WORD = 5;

const PROBLEMS: Record<CupProblem, string> = {
  away: 'Stand by the rack at the top spring.',
  afloat: 'Your last cup is still on its way down.',
  shut: 'No cup goes that way for you yet.',
  trading: 'Finish your trade first.',
};

interface Afloat {
  course: CupCourse;
  /** When it was set down, on the page's clock. */
  from: number;
  model: THREE.Object3D | undefined;
  variant: number;
  leg: number;
  floats: boolean;
}

export interface CupShowOptions {
  models: ModelLibrary;
  sparks: Sparks;
  ownId: () => string | undefined;
  ripple: (x: number, z: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  playAt: (effect: Effect, x: number, z: number) => void;
  play: (effect: Effect) => void;
  say: (words: string) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  ask: (request: CupRequest) => void;
}

/**
 * The cups on their way down the stream of Coral Steps, everybody's. Where one
 * is follows from when it was set down (`cupAt`), as in the room.
 */
export class CupShow {
  readonly group = new THREE.Group();
  /** On how many waters of one cup's way the player has landed a fish, at their best. */
  best = 0;
  private readonly options: CupShowOptions;
  private readonly afloat = new Map<string, Afloat>();
  private readonly glint: THREE.Color[] = [0xffffff, 0xc8fff0, 0x4cc8c2].map(
    (color) => new THREE.Color(color),
  );
  private nextGlint = 0;
  private waters = 0;
  private spot: CupSpot | undefined;
  private last: { words: string; until: number } | undefined;
  private seconds = 0;

  constructor(options: CupShowOptions) {
    this.options = options;
    this.group.name = 'cups';
  }

  hear(message: CupMessage): void {
    const { options } = this;
    switch (message.type) {
      case 'cup': {
        const course = courseOf(CUPS, message.course);
        if (!course) return;
        this.drop(message.by);
        const digits = [...message.by].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
        this.afloat.set(message.by, {
          course,
          from: this.seconds - message.ago,
          model: undefined,
          variant: digits % 6,
          leg: 0,
          floats: true,
        });
        if (message.by !== options.ownId()) return;
        this.waters = 0;
        this.last = undefined;
        options.play('pickUp');
        break;
      }
      case 'beside':
        this.waters = message.waters;
        options.play('questStep');
        break;
      case 'best': {
        const first = message.best >= (CUPS.courses[0]?.legs.length ?? 0) && this.best > 0;
        if (first && message.best > this.best) {
          options.announce('A fish from every water', 'Cupbearer', [
            'A title of your own, in the quest book',
          ]);
        }
        this.best = message.best;
        break;
      }
      case 'over':
        this.last = {
          words:
            message.waters === 0
              ? 'Your cup has gone out to sea.'
              : `Your cup has gone out to sea. ${message.waters} of ${message.of} waters.`,
          until: this.seconds + LAST_WORD,
        };
        break;
      case 'refused':
        options.say(PROBLEMS[message.problem]);
        break;
    }
  }

  /** The room is left: nothing of it is known any more. */
  left(): void {
    for (const id of [...this.afloat.keys()]) this.drop(id);
    this.last = undefined;
    this.spot = undefined;
  }

  float(course: string): void {
    this.options.ask({ type: 'float', course });
  }

  /** Whether the player's own is still on its way. */
  get isAfloat(): boolean {
    return this.own !== undefined;
  }

  /** What the goal line says of the player's own cup, while it is on its way. */
  get goal(): string | undefined {
    const own = this.own;
    if (!own || !this.spot) {
      return this.last && this.seconds < this.last.until ? this.last.words : undefined;
    }
    const { leg, hidden, floats } = this.spot;
    const at = own.course.legs[leg];
    const count = `${this.waters}/${own.course.legs.length}`;
    if (!at) return undefined;
    if (hidden) return `Your cup is under the stone ${count}`;
    if (!floats) return `Your cup goes over the edge! ${count}`;
    const left = this.edgeIn(own);
    return left < HURRY && leg < own.course.legs.length - 1
      ? `Your cup leaves ${at.name} in ${Math.ceil(left)} ${count}`
      : `Your cup is at ${at.name}. Cast beside it ${count}`;
  }

  /** Where it is, for an arrow. */
  get at(): THREE.Vector3 | undefined {
    if (!this.own || !this.spot || this.spot.hidden) return undefined;
    return this.arrow.set(this.spot.x, this.spot.y + 1.1, this.spot.z);
  }
  private readonly arrow = new THREE.Vector3();

  private get own(): Afloat | undefined {
    return this.afloat.get(this.options.ownId() ?? '');
  }

  /** Seconds until it goes over the edge of the water it is on. */
  private edgeIn({ course, from }: Afloat): number {
    let left = this.seconds - from;
    for (const leg of course.legs) {
      const stays = legSeconds(CUPS, leg);
      if (left < stays) return stays - left;
      left -= stays + leg.leaves;
    }
    return 0;
  }

  private drop(id: string): void {
    this.afloat.get(id)?.model?.removeFromParent();
    this.afloat.delete(id);
  }

  update(seconds: number, player: { x: number; z: number }): void {
    this.seconds = seconds;
    const ownId = this.options.ownId();
    this.spot = undefined;
    for (const [id, cup] of this.afloat) {
      const at = cupAt(CUPS, cup.course, seconds - cup.from);
      if (!at) {
        this.drop(id);
        continue;
      }
      if (id === ownId) this.spot = at;
      const away = Math.hypot(at.x - player.x, at.z - player.z);
      const shown = !at.hidden && away < SHOWN_WITHIN;
      this.sound(cup, at, away);
      if (shown && !cup.model && this.options.models.holds('islet-coral-steps')) {
        cup.model = this.options.models.spawn(MODEL, cup.variant);
        cup.model.scale.setScalar(SIZE);
        this.group.add(cup.model);
      }
      if (!cup.model) continue;
      cup.model.visible = shown;
      if (!shown) continue;
      // In twelve steps a second, as everything small moves here.
      const beat = Math.floor(seconds / SPARK_STEP) * SPARK_STEP;
      const level = at.floats ? waterLevel(at.x, at.z, seconds) : at.y;
      cup.model.position.set(at.x, level + (at.floats ? 0.03 * Math.sin(beat * 2.3) : 0), at.z);
      cup.model.rotation.set(
        ROCKS * Math.sin(beat * 1.9),
        (beat / TURNS_IN) * Math.PI * 2,
        ROCKS * Math.cos(beat * 1.6) + (at.floats ? 0 : 0.7),
      );
      if (id === ownId && at.floats) this.shine(at, level, seconds);
    }
  }

  /** It leaves one water and lands in the next. */
  private sound(cup: Afloat, at: CupSpot, away: number): void {
    const landed = at.floats && (!cup.floats || at.leg !== cup.leg);
    cup.leg = at.leg;
    cup.floats = at.floats;
    if (!landed || away > SHOWN_WITHIN) return;
    this.options.splash(at.x, at.z, 9, 1.1);
    this.options.ripple(at.x, at.z);
    this.options.playAt('plunk', at.x, at.z);
  }

  /** The player's own has a ring of light on the water, as wide as its wake. */
  private shine({ x, z }: CupSpot, y: number, seconds: number): void {
    if (seconds < this.nextGlint) return;
    this.nextGlint = seconds + 0.16;
    const turn = seconds * 1.7;
    for (const side of [0, Math.PI]) {
      this.options.sparks.add({
        x: x + Math.cos(turn + side) * CUPS.within * 0.86,
        y: y + 0.08,
        z: z + Math.sin(turn + side) * CUPS.within * 0.86,
        life: 9 * SPARK_STEP,
        ramp: this.glint,
        shapes: ['plus', 'dot'],
      });
    }
  }
}
