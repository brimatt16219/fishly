import {
  type BoatPiece,
  CAVES,
  HAZARDS,
  INSIDE_ROOMS,
  type LentColour,
  type PlacedRoom,
  RODS,
} from '@fishly/content';
import {
  type CaveDeeds,
  type CaveMessage,
  type CaveProblem,
  type CaveRequest,
  coralOf,
  heldBy,
  insideAt,
  isSunk,
  NO_DEEDS,
  pieceOf,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { LampSpot } from '../sky/lamps';
import { CuttingLamps, type Walker } from './CuttingLamps';
import { LentLight, type LitBobber } from './LentLight';
import { LarderShow } from './LarderShow';
import { SpringsShow } from './SpringsShow';
import { TurtleShow } from './TurtleShow';

/** Seconds the last word on something stays in the goal line. */
const LAST_WORD = 6;
/** How high over its foot the flame of the stern lamp burns, and its light. */
const FLAME = 0.3;
const BLUE = 0x5aa0ff;
/** The floor of every cave. */
const CAVES_FLOOR = 1;
/** Which way the rope runs off from each of its knots. */
const KNOT_TURNS = [Math.PI, Math.PI * 0.9, -Math.PI * 0.75] as const;
/** How high the light of a coral hangs. */
const CORAL_LIGHT = 2;

const PROBLEMS: Record<CaveProblem, string> = {
  away: 'Stand a little nearer.',
  busy: 'Not with your hands full.',
  trading: 'Finish your trade first.',
  held: 'The root does not let go.',
  free: 'It is free already.',
  lit: 'A lamp burns there already.',
  deep: 'There is a pool on top of it.',
  unasked: 'You would not know what to do with it.',
  nothing: 'You have nothing warm with you. The slate says where to look.',
  ice: 'There is ice about it still.',
  pieces: 'Some of her is still down in the caves.',
  up: 'She is on her way already.',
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
  /** The picture shakes a little, for whoever has not turned that off. */
  tremble: () => void;
  ask: (request: CaveRequest) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  /** What the giant of Emberjaw dreams for this player, by the word for it. */
  dream: () => string | undefined;
}

/** What the page knows of the players in a cave. */
export interface CaveFrame {
  seconds: number;
  placed: PlacedRoom | undefined;
  /** The bobbers on the water, and what colour each has borrowed. */
  bobbers: readonly { x: number; z: number; own?: true; colour?: string }[];
  /** The corners of the Cuttings with a lamp on them, as bits. */
  hooks: number;
  hour: number;
  delta: number;
  player: Walker;
  /** Everybody else, wherever they are. */
  others: readonly Walker[];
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
  private readonly lent = new LentLight();
  /** The colour this player's bobber has, until the page's clock says so. */
  private loan: { colour: LentColour; until: number } | undefined;
  private readonly corals: readonly LampSpot[] = CAVES.lent.corals.map(({ x, z, color }) =>
    Object.assign(new THREE.Vector3(x, CORAL_LIGHT, z), { color }),
  );
  /** The light on the water round the player's own bobber. */
  private readonly own: LampSpot = Object.assign(new THREE.Vector3(), { color: 0xffffff });
  private isAfloat = false;
  private readonly cuttings: CuttingLamps;
  private readonly springs: SpringsShow;
  private readonly larder: LarderShow;
  readonly turtle: TurtleShow;
  /** The chain on the rudder iron while this player has hold of it. */
  private chain: { done: number; of: number; hands: number } | undefined;
  /** Whether the pool that the rudder iron lies in has sunk. */
  private isDry = false;
  /** The rope where it is made fast, for as long as this player has not untied it. */
  private readonly knots: (THREE.Object3D | undefined)[] = [];
  private room: string | undefined;
  private last: { words: string; until: number } | undefined;
  private seconds = 0;
  private nextSpark = 0;

  constructor(options: CaveShowOptions) {
    this.options = options;
    this.group.name = 'caves';
    this.cuttings = new CuttingLamps(options.models, options.sparks, options.playAt);
    this.springs = new SpringsShow(options.models, options);
    this.larder = new LarderShow(options);
    this.turtle = new TurtleShow(options);
    this.group.add(this.lent.group, this.cuttings.group, this.springs.group);
    this.group.add(this.larder.group, this.turtle.group);
  }

  hear(message: CaveMessage): void {
    this.larder.hear(message);
    this.turtle.hear(message);
    const { options } = this;
    switch (message.type) {
      case 'deeds': {
        const { type: _, ...deeds } = message;
        const { freed, tugs, hues, knots } = deeds;
        const before = this.deeds;
        this.deeds = deeds;
        if (freed.length > before.freed.length) this.last = undefined;
        if (knots.length > before.knots.length && this.room === CAVES.cuttings.room) {
          this.loosened(CAVES.cuttings.piece);
        }
        if (tugs > before.tugs && this.room === 'first-rods') this.loosened(CAVES.first.piece);
        if (hues.length > before.hues.length && this.room === 'borrowed-light') {
          this.loosened(CAVES.lent.piece);
        }
        return;
      }
      case 'lent':
        this.borrowed(message.colour, message.seconds);
        return;
      case 'shown': {
        const shown = [...RODS, ...HAZARDS.gear].find(({ id }) => id === message.rod);
        const rod = shown?.name ?? 'rod';
        const words = CAVES.doors.find(({ door }) => door === message.door)?.takes;
        if (words) options.say(words.replace('{rod}', rod));
        return;
      }
      case 'haul': {
        const { done, of, hands } = message;
        this.chain = hands > 0 ? { done, of, hands } : undefined;
        if (this.chain) options.play('ropeCreak');
        return;
      }
      case 'freed': {
        const piece = pieceOf(CAVES, message.piece);
        if (!piece) return;
        this.burst(piece);
        options.play('pickUp');
        options.read(`The ${piece.name}`, [
          ...piece.lines,
          `You take ${message.coins.toLocaleString('en')} coins and ${message.xp.toLocaleString('en')} XP.`,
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
    this.loan = undefined;
    this.chain = undefined;
    this.larder.left();
    this.turtle.left();
  }

  /** Whether this player has set Turnturtle right. */
  get isMended(): boolean {
    return this.deeds.mended;
  }

  /** The pieces that lie free, by id. */
  get freed(): readonly string[] {
    return this.deeds.freed;
  }

  /** What there is to do in the room the player is in. */
  get uses(): CaveUse[] {
    return [
      ...this.pulls,
      ...this.touches,
      ...this.corners,
      ...this.larder.uses,
      ...this.turtle.uses,
    ];
  }

  /** The corals to touch, but for the one whose light the player has. */
  private get touches(): CaveUse[] {
    if (this.room !== 'borrowed-light') return [];
    return CAVES.lent.corals
      .filter(({ id }) => id !== this.loan?.colour)
      .map(({ id, label, x, z, reach }) => ({
        label,
        x,
        z,
        reach,
        use: () => this.options.ask({ type: 'touch', coral: id }),
      }));
  }

  /** In the Cuttings: a lamp for a dark corner, and the rope where it is made fast. */
  private get corners(): CaveUse[] {
    const { room, hooks, knots, reach } = CAVES.cuttings;
    if (this.room !== room) return [];
    const { ask, playAt } = this.options;
    return [
      ...this.cuttings.dark.flatMap((hook): CaveUse[] => {
        const spot = hooks[hook];
        if (!spot) return [];
        const { x, z } = spot;
        return [{ label: 'Leave a lamp', x, z, reach, use: () => ask({ type: 'hang', hook }) }];
      }),
      ...knots
        .filter(({ id }) => !this.deeds.knots.includes(id))
        .map(({ id, x, z }) => ({
          label: 'Untie the rope',
          x,
          z,
          reach,
          use: () => {
            playAt('ropeCreak', x, z);
            ask({ type: 'untie', knot: id });
          },
        })),
    ];
  }

  private get pulls(): CaveUse[] {
    return this.pieces
      .filter(({ piece, placed }) => placed.room.id === this.room && !this.isFree(piece))
      .map(({ piece }) => {
        if (piece.id === CAVES.springs.piece) return this.haul(piece);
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

  /** The chain on the rudder iron: hauled while its pool is dry, by as many as like. */
  private haul({ x, z, reach, held }: BoatPiece): CaveUse {
    const on = this.chain === undefined;
    return {
      label: on ? 'Haul the chain' : 'Let go',
      x,
      z,
      reach,
      use: () => {
        if (this.isDry || !on) this.options.ask({ type: 'haul', on });
        else this.options.say(held);
      },
    };
  }

  /** The line that says how far a player has got, while there is something to say. */
  get goal(): string | undefined {
    const { chain, last, seconds } = this;
    if (chain) {
      const share = `The chain comes in: ${Math.floor(chain.done)}/${chain.of}.`;
      return chain.hands > 1
        ? `${share} ${chain.hands} of you pull.`
        : `${share} Two would be twice as quick.`;
    }
    if (last && seconds < last.until) return last.words;
    return this.larder.goal ?? this.turtle.goal;
  }

  /** The light of what still hangs here. */
  get lamps(): readonly LampSpot[] {
    switch (this.room) {
      case 'first-rods':
        return this.deeds.freed.includes(CAVES.first.piece) ? [] : [this.lamp];
      case 'borrowed-light':
        return this.isAfloat && this.loan ? [this.own, ...this.corals] : this.corals;
      case CAVES.cuttings.room:
        return this.cuttings.spots;
      case 'the-springs':
        return this.springs.lamps;
      case CAVES.larder.room:
        return this.larder.lamps;
      default:
        return this.turtle.lamps;
    }
  }

  /** Whether those lights are carried about, so that they go along in every frame. */
  get carriesLight(): boolean {
    return this.room === CAVES.cuttings.room;
  }

  update(frame: CaveFrame): void {
    const { seconds, placed, bobbers } = frame;
    this.seconds = seconds;
    this.room = placed?.room.id;
    this.glow(this.room === 'borrowed-light' ? bobbers : []);
    this.lightCuttings(frame);
    const { delta, hour } = frame;
    this.springs.update({ delta, hour, isHere: this.room === 'the-springs' });
    const { player } = frame;
    this.larder.update({ seconds, room: this.room, player, deeds: this.deeds });
    this.turtle.update({ seconds, player, deeds: this.deeds });
    this.isDry = isSunk(CAVES, CAVES.springs.waters[0], hour);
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

  /** The lamps of the Cuttings, and the rope in its corners. */
  private lightCuttings({ seconds, hooks, player, others }: CaveFrame): void {
    const { room, hooks: corners, knots } = CAVES.cuttings;
    const isHere = this.room === room;
    if (!isHere) this.cuttings.leave();
    else if (this.cuttings.update({ seconds, hooks, player, others })) {
      const { count } = this.cuttings;
      this.last = {
        words:
          count === corners.length
            ? 'A lamp at every corner. Bites come much sooner until dawn.'
            : `Lamps left: ${count}/${corners.length}. They burn for all until dawn.`,
        until: seconds + LAST_WORD,
      };
    }
    knots.forEach(({ id, x, z }, i) => {
      const isTied = isHere && !this.deeds.knots.includes(id);
      let knot = this.knots[i];
      if (isTied && !knot && this.options.models.holds('inside-the-cuttings')) {
        knot = this.options.models.spawn('rope-knot');
        knot.position.set(x, CAVES_FLOOR, z);
        knot.rotation.y = KNOT_TURNS[i] ?? 0;
        this.knots[i] = knot;
        this.group.add(knot);
      }
      if (knot) knot.visible = isTied;
    });
  }

  /** A coral has lent its light, or has it back. */
  private borrowed(colour: LentColour | undefined, seconds: number): void {
    const had = this.loan;
    this.loan = colour && { colour, until: this.seconds + seconds };
    const coral = coralOf(CAVES, colour);
    if (colour === had?.colour) return;
    if (coral && this.room === 'borrowed-light') {
      this.options.playAt('lampCatch', coral.x, coral.z);
      this.sparkle(coral);
      this.last = { words: `Your bobber glows ${coral.id}.`, until: this.seconds + LAST_WORD };
    } else if (had && this.room === 'borrowed-light') {
      this.last = { words: 'The light went back to its coral.', until: this.seconds + LAST_WORD };
    }
  }

  /** What a coral gives away flies up off it. */
  private sparkle({ x, z, color }: { x: number; z: number; color: number }): void {
    const ramp = [0xffffff, color, color].map((one) => new THREE.Color(one));
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this.options.sparks.add({
        x: x + Math.cos(a) * 0.5,
        y: 1.7 + (i % 4) * 0.2,
        z: z + Math.sin(a) * 0.5,
        vx: Math.cos(a) * 0.6,
        vy: 0.9 + (i % 3) * 0.4,
        vz: Math.sin(a) * 0.6,
        life: 12 * SPARK_STEP,
        ramp,
        shapes: ['plus', 'dot'],
      });
    }
  }

  /** The colour round every bobber that has one, for all to see. */
  private glow(bobbers: CaveFrame['bobbers']): void {
    const own = bobbers.find((one) => one.own);
    this.isAfloat = own !== undefined;
    const mine = coralOf(CAVES, this.loan?.colour);
    if (own && mine) {
      this.own.set(own.x, CORAL_LIGHT - 0.4, own.z);
      this.own.color = mine.color;
    }
    const lit = bobbers.flatMap((one): LitBobber[] => {
      const coral = one.own ? mine : coralOf(CAVES, one.colour);
      return coral ? [{ x: one.x, z: one.z, color: coral.color }] : [];
    });
    this.lent.show(lit, this.seconds);
  }

  /** The root has felt what the player did, and lets go a little. */
  private loosened(id: string): void {
    const piece = pieceOf(CAVES, id);
    if (!piece || this.isFree(piece)) return;
    const left = heldBy(CAVES, id, this.deeds);
    const all = heldBy(CAVES, id, NO_DEEDS);
    this.options.playAt('ropeCreak', piece.x, piece.z);
    this.last = {
      words:
        left > 0
          ? `The root gives a little. ${all - left}/${all}`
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
