import { type BoatPiece, CAVES, INSIDE_ROOMS, type PlacedRoom, RODS } from '@fishly/content';
import {
  type CaveDeeds,
  type CaveMessage,
  type CaveProblem,
  type CaveRequest,
  heldBy,
  insideAt,
  NO_DEEDS,
  pieceOf,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { LampSpot } from '../sky/lamps';

/** Seconds the last word on something stays in the goal line. */
const LAST_WORD = 6;
/** How high over its foot the flame of the stern lamp burns, and its light. */
const FLAME = 0.3;
const BLUE = 0x5aa0ff;

const PROBLEMS: Record<CaveProblem, string> = {
  away: 'Stand a little nearer.',
  busy: 'Not with your hands full.',
  trading: 'Finish your trade first.',
  held: 'The root does not let go.',
  free: 'It is free already.',
};

/** What a player can do where they stand, for a button. */
export interface CaveUse {
  label: string;
  x: number;
  z: number;
  reach: number;
  use: () => void;
}

export interface CaveShowOptions {
  models: ModelLibrary;
  sparks: Sparks;
  play: (effect: Effect) => void;
  playAt: (effect: Effect, x: number, z: number) => void;
  say: (words: string) => void;
  /** Opens a sheet with something to read on it. */
  read: (title: string, lines: readonly string[]) => void;
  ask: (request: CaveRequest) => void;
}

interface Shown {
  piece: BoatPiece;
  placed: PlacedRoom;
  model: THREE.Object3D | undefined;
}

/**
 * The caves under the old islands, as the page has them: the pieces of a great
 * boat that the root still holds for this player, and what is done to have it
 * let go. The room says all of it.
 */
export class CaveShow {
  readonly group = new THREE.Group();
  private readonly options: CaveShowOptions;
  private deeds: CaveDeeds = NO_DEEDS;
  private readonly pieces: readonly Shown[] = CAVES.pieces.flatMap((piece) => {
    const placed = insideAt(INSIDE_ROOMS, piece.at.x, piece.at.z);
    return placed ? [{ piece, placed, model: undefined }] : [];
  });
  private readonly lamp: LampSpot = Object.assign(new THREE.Vector3(), { color: BLUE });
  private readonly blue = [0xffffff, 0xb8dcff, BLUE, 0x2c4c9c].map((one) => new THREE.Color(one));
  private room: string | undefined;
  private last: { words: string; until: number } | undefined;
  private seconds = 0;
  private nextSpark = 0;

  constructor(options: CaveShowOptions) {
    this.options = options;
    this.group.name = 'caves';
  }

  hear(message: CaveMessage): void {
    const { options } = this;
    switch (message.type) {
      case 'deeds': {
        const { freed, opened, tugs } = message;
        const more = tugs > this.deeds.tugs && this.room === 'first-rods';
        this.deeds = { freed, opened, tugs };
        if (more) this.tugged();
        return;
      }
      case 'shown': {
        const rod = RODS.find(({ id }) => id === message.rod)?.name ?? 'rod';
        const words = CAVES.doors.find(({ door }) => door === message.door)?.takes;
        if (words) options.say(words.replace('{rod}', rod));
        return;
      }
      case 'freed': {
        const piece = pieceOf(CAVES, message.piece);
        if (!piece) return;
        this.burst(piece);
        options.play('pickUp');
        options.read(`The ${piece.name}`, [
          ...piece.lines,
          `You take ${message.coins} coins and ${message.xp} XP.`,
        ]);
        return;
      }
      case 'refused':
        options.say(PROBLEMS[message.problem]);
    }
  }

  /** The room is left: nothing of it is known any more. */
  left(): void {
    this.deeds = NO_DEEDS;
    this.last = undefined;
  }

  /** The pieces that lie free, by id. */
  get freed(): readonly string[] {
    return this.deeds.freed;
  }

  /** What there is to do in the room the player is in. */
  get uses(): CaveUse[] {
    return this.pieces
      .filter(({ piece, placed }) => placed.room.id === this.room && !this.isFree(piece))
      .map(({ piece }) => {
        const holds = heldBy(CAVES, piece.id, this.deeds) > 0;
        return {
          label: holds ? `Pull at the ${piece.name}` : `Take the ${piece.name}`,
          x: piece.x,
          z: piece.z,
          reach: piece.reach,
          use: () => {
            if (!holds) {
              this.options.ask({ type: 'pull', piece: piece.id });
              return;
            }
            this.options.playAt('ropeCreak', piece.x, piece.z);
            this.options.say(piece.held);
          },
        };
      });
  }

  /** The line that says how far a player has got, while there is something to say. */
  get goal(): string | undefined {
    return this.last && this.seconds < this.last.until ? this.last.words : undefined;
  }

  /** The light of what still hangs here. */
  get lamps(): readonly LampSpot[] {
    return this.room === 'first-rods' && !this.deeds.freed.includes(CAVES.first.piece)
      ? [this.lamp]
      : [];
  }

  update(seconds: number, placed: PlacedRoom | undefined): void {
    this.seconds = seconds;
    this.room = placed?.room.id;
    for (const shown of this.pieces) {
      const { piece, placed: home } = shown;
      const isHere = home === placed && !this.isFree(piece);
      if (isHere && !shown.model && this.options.models.holds(`inside-${home.inside.pack}`)) {
        shown.model = this.options.models.spawn(piece.model);
        shown.model.position.set(piece.at.x, piece.at.y, piece.at.z);
        shown.model.rotation.y = (piece.at.turn * Math.PI) / 180;
        this.group.add(shown.model);
      }
      if (shown.model) shown.model.visible = isHere;
      if (isHere && piece.id === CAVES.first.piece) this.flicker(piece);
    }
  }

  private isFree({ id }: BoatPiece): boolean {
    return this.deeds.freed.includes(id);
  }

  /** One more fish on a first rod, and the root felt it. */
  private tugged(): void {
    const { tugs, piece: id } = CAVES.first;
    const piece = pieceOf(CAVES, id);
    if (!piece) return;
    const left = tugs - this.deeds.tugs;
    this.options.playAt('ropeCreak', piece.x, piece.z);
    this.last = {
      words:
        left > 0
          ? `The root gives a little. ${this.deeds.tugs}/${tugs}`
          : `The root has let go of the ${piece.name}. Take it.`,
      until: this.seconds + LAST_WORD * (left > 0 ? 1 : 2),
    };
  }

  /** The one blue flame, and what goes up from it. */
  private flicker({ at }: BoatPiece): void {
    this.lamp.set(at.x - 0.5, at.y + FLAME + 0.3, at.z + 0.4);
    if (this.seconds < this.nextSpark) return;
    this.nextSpark = this.seconds + 0.5;
    this.options.sparks.add({
      x: at.x + (Math.random() - 0.5) * 0.2,
      y: at.y + 0.9,
      z: at.z + (Math.random() - 0.5) * 0.2,
      vx: 0,
      vy: 0.5,
      vz: 0,
      life: 9 * SPARK_STEP,
      ramp: this.blue,
      shapes: ['dot'],
    });
  }

  private burst({ at }: BoatPiece): void {
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      this.options.sparks.add({
        x: at.x + Math.cos(a) * 0.3,
        y: at.y + 0.4,
        z: at.z + Math.sin(a) * 0.3,
        vx: Math.cos(a) * 1.3,
        vy: 1 + (i % 3) * 0.5,
        vz: Math.sin(a) * 1.3,
        life: 12 * SPARK_STEP,
        ramp: this.blue,
        shapes: ['plus', 'dot'],
      });
    }
  }
}
