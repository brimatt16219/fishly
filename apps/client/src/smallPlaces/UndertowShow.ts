import { type AreaId, INSIDE_ROOMS, type Note, UNDERTOW } from '@fishly/content';
import { type MidwayMessage, type MidwayRequest, undertowWater, type Voice } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { WorksEffect } from '../audio/worksRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';
import {
  BED_HATCH,
  CHAIN_HANGS,
  DECK_HEIGHT,
  goesTo,
  LINK_LONG,
  noteAt,
  PITCHES,
  shipsSeen,
  WHIRL_AT,
} from './undertow';

const { plug, tune, fleet } = UNDERTOW;
const DRAWN_WITHIN = SEEN_FAR + 34;
/** The rooms are drawn whole for whoever is in them, and nobody else is this near. */
const ROOM_WITHIN = 40;
const PIXEL = 1 / 16;
/** The whirl goes round once in so many seconds, by so many small steps. */
const WHIRL = { round: 14, steps: 96 } as const;
/** A ship takes so many seconds from one deck to the next. */
const HAUL_SECONDS = 2.6;
/** How high over the water the lines of flags hang from the ships. */
const FLAGS_UP = 8.4;
const VOICE_LIGHT = {
  low: PALETTE.paneBlue,
  middle: PALETTE.paneAmber,
  high: PALETTE.paneRose,
  chord: PALETTE.choirGoldPale,
} as const;

export interface UndertowOptions {
  models: ModelLibrary;
  rest: (name: RestEffect | WorksEffect, x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
  /** Which way the camera looks. */
  yaw: () => number;
}

interface Ship {
  group: THREE.Group;
  y: number;
}

/**
 * The Plughole, the Rehearsal and the Upright Fleet as the page draws them: the whirl, the
 * chain with as many links as fish have been landed, the pipes that light as the pool plays,
 * and the ships that go up and down. All of it follows what the room says.
 */
export class UndertowShow {
  readonly group = new THREE.Group();
  private whirl: THREE.Object3D | undefined;
  private hatch: THREE.Object3D | undefined;
  private readonly chain = new THREE.Group();
  private hung = -1;
  private readonly glows: THREE.Object3D[] = [];
  private readonly light: { mesh: THREE.Mesh; material: THREE.MeshBasicNodeMaterial };
  private readonly ships: Ship[] = [];
  private readonly flags: THREE.Object3D[] = [];

  private up = 0;
  private isOut = false;
  private voice: Voice | undefined;
  /** What the pool is playing, and since when. */
  private playing: { notes: readonly Note[]; from: number; heard: number } | undefined;
  /** When each pipe was last struck, by the page's clock. */
  private readonly struck = new Map<Note, number>();
  private decks: readonly number[] = fleet.ships.map(({ deck }) => deck);
  private isDressed = false;

  private seconds = 0;
  private readonly at = { x: 0, z: 0 };

  constructor(private readonly options: UndertowOptions) {
    this.group.name = 'undertow';
    this.light = this.voiceLight();
    this.group.add(this.chain, this.light.mesh);
  }

  /** The colour of the loud voice, flat over the pool. */
  private voiceLight() {
    const at = INSIDE_ROOMS.find(({ room }) => room.id === tune.room);
    const pool = Object.values(at?.room.shape.pools ?? {})[0];
    const geometry = new THREE.ShapeGeometry(
      new THREE.Shape((pool?.outline ?? []).map(([x, z]) => new THREE.Vector2(x, -z))),
    );
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0.34 });
    material.depthWrite = false;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(at?.sea.x ?? 0, (pool?.y ?? 0) + PIXEL / 2, at?.sea.z ?? 0);
    mesh.renderOrder = 1;
    mesh.visible = false;
    return { mesh, material };
  }

  // ------------------------------------------------------------ what the room says

  /** False if it is about something else. */
  hear(message: MidwayMessage): boolean {
    const { say, rest } = this.options;
    switch (message.type) {
      case 'chain': {
        const before = { up: this.up, isOut: this.isOut };
        this.up = message.up;
        this.isOut = message.stays !== undefined;
        if (this.away(plug.chain) > ROOM_WITHIN && !this.isInBed) return true;
        if (message.by !== undefined) {
          rest('drains', plug.chain.x, plug.chain.z);
          say(plug.words.out, 7);
        } else if (message.warns) say(plug.words.warns, 6);
        else if (message.over) rest('fills', plug.chain.x, plug.chain.z);
        else if (message.up > before.up && !before.isOut) {
          rest('chip', plug.chain.x, plug.chain.z);
          say(message.up >= plug.links ? plug.words.ready : plug.words.link, 5);
        }
        return true;
      }
      case 'washed':
        say(message.to === 'fleet' ? plug.words.through : plug.words.back, 7);
        return true;
      case 'tune':
        this.heardTune(message.notes, message.heard);
        return true;
      case 'struck':
        this.sound(message.note);
        return true;
      case 'voice':
        this.playing = undefined;
        if (message.voice) say(tune.words[message.voice], 6);
        else if (this.voice && this.isAtPipes) say(tune.words.over, 5);
        this.voice = message.voice;
        return true;
      case 'fleet':
        this.sail(message);
        return true;
      default:
        return false;
    }
  }

  private heardTune(notes: readonly Note[], heard: 'asks' | 'right' | 'wrong' | 'forgotten') {
    if (heard === 'right' || heard === 'forgotten') {
      if (heard === 'forgotten') this.playing = undefined;
      return;
    }
    // After the note that they have just struck has died away.
    this.playing = { notes, from: this.seconds + (heard === 'wrong' ? 1.4 : 1), heard: 0 };
    this.options.say(tune.words[heard], 5);
  }

  private sail(message: Extract<MidwayMessage, { type: 'fleet' }>): void {
    this.decks = message.decks;
    const { hauled } = message;
    this.isDressed = message.stays !== undefined;
    const ship = hauled === undefined ? undefined : fleet.ships[hauled];
    if (this.away(fleet.ships[1] ?? { x: 0, z: 0 }) > ROOM_WITHIN) return;
    if (ship) this.options.rest('ropeCreak', ship.x, ship.z);
    if (this.isDressed) this.options.say(fleet.words.dressed, 7);
    else if (message.over) this.options.say(fleet.words.over, 6);
    else if (hauled !== undefined && ship && this.away(ship.capstan) < 9) {
      const deck = fleet.decks[message.decks[hauled] ?? 0]?.name ?? '';
      this.options.say(fleet.words.hauled.replace('{deck}', deck), 3.5);
    }
  }

  clear(): void {
    this.up = 0;
    this.isOut = false;
    this.voice = undefined;
    this.playing = undefined;
    this.isDressed = false;
    this.decks = fleet.ships.map(({ deck }) => deck);
  }

  // ------------------------------------------------------------ what the page asks

  private away({ x, z }: { x: number; z: number }): number {
    return Math.hypot(x - this.at.x, z - this.at.z);
  }

  private get isInBed(): boolean {
    return this.away(plug.drain) < ROOM_WITHIN;
  }

  private get isAtPipes(): boolean {
    return this.away(tune.pipes[1] ?? { x: 0, z: 0 }) < ROOM_WITHIN;
  }

  /** Whether the last stair of the Plughole is dry. */
  get isPlugOut(): boolean {
    return this.isOut;
  }

  /** What a water of the map is now, by the rule the room keeps. */
  water<W extends { area: AreaId; habitat: string }>(water: W, spot: { x: number; z: number }): W {
    return undertowWater(UNDERTOW, water, spot, {
      ...(this.voice && { voice: this.voice }),
      decks: this.decks,
      isDressed: this.isDressed,
    });
  }

  /** What there is to do where the player stands. */
  use(x: number, z: number): TrapUse | undefined {
    const { ask, say, stopFishing } = this.options;
    const from = (at: { x: number; z: number }) => Math.hypot(at.x - x, at.z - z);
    const chain = from(plug.chain);
    if (chain <= plug.chain.reach) {
      if (!this.isOut && this.up >= plug.links) {
        return this.does('Pull the plug', chain, { type: 'plug' });
      }
      const label = this.isOut ? 'Look at the chain' : `The chain: ${this.up} of ${plug.links}`;
      const words = this.isOut ? 'It hangs down quite loose. The plug is out.' : plug.words.short;
      return { label, away: chain, use: () => say(words, 6) };
    }
    const drain = from(plug.drain);
    if (drain <= plug.drain.reach) return this.does('Down the hole', drain, { type: 'down' });
    const [pipe] = [...tune.pipes].sort((a, b) => from(a) - from(b));
    if (pipe && from(pipe) <= pipe.reach) {
      const { note } = pipe;
      return {
        label: `${note[0]?.toUpperCase()}${note.slice(1)} pipe`,
        away: from(pipe),
        use: () => {
          stopFishing();
          this.playing = undefined;
          this.sound(note);
          ask({ type: 'strike', note });
        },
      };
    }
    const ship = fleet.ships.find(({ capstan }) => from(capstan) <= capstan.reach);
    if (!ship) return undefined;
    const label = `Haul ${ship.name.replace(/^the /, '')}`;
    if (!this.isDressed) return this.does(label, from(ship.capstan), { type: 'haul' });
    return {
      label,
      away: from(ship.capstan),
      use: () => say('They hang level. Leave them so.', 5),
    };
  }

  private does(label: string, away: number, request: MidwayRequest): TrapUse {
    return {
      label,
      away,
      use: () => {
        this.options.stopFishing();
        this.options.ask(request);
      },
    };
  }

  private sound(note: Note): void {
    const pipe = tune.pipes.find((one) => one.note === note);
    if (!pipe) return;
    this.struck.set(note, this.seconds);
    this.options.rest('crystalRing', pipe.x, pipe.z, PITCHES[note]);
  }

  /** How it all stands, for tests and for looking at it. */
  get state() {
    const { up, isOut, voice, decks, isDressed } = this;
    return { up, isOut, voice, decks, isDressed, asks: this.playing?.notes };
  }

  // ------------------------------------------------------------ a frame

  update(seconds: number, delta: number, player: THREE.Vector3): void {
    this.seconds = seconds;
    this.at.x = player.x;
    this.at.z = player.z;
    this.drawWhirl(seconds);
    this.drawChain();
    this.drawPipes(seconds);
    this.drawFleet(seconds, delta);
  }

  private drawWhirl(seconds: number): void {
    const isNear = this.away(WHIRL_AT) < DRAWN_WITHIN;
    if (!this.whirl) {
      if (!isNear || !this.options.models.ready('plug-whirl')) return;
      this.whirl = this.options.models.spawn('plug-whirl');
      this.whirl.position.set(WHIRL_AT.x, WHIRL_AT.y, WHIRL_AT.z);
      this.group.add(this.whirl);
    }
    this.whirl.visible = isNear;
    const step = Math.floor((seconds / WHIRL.round) * WHIRL.steps) % WHIRL.steps;
    this.whirl.rotation.y = (step / WHIRL.steps) * Math.PI * 2;
  }

  private drawChain(): void {
    const { models } = this.options;
    const isNear = this.away(plug.chain) < ROOM_WITHIN;
    this.chain.visible = isNear;
    if (this.hatch) this.hatch.visible = isNear && !this.isOut;
    if (!isNear || !models.ready('plug-link')) return;
    if (!this.hatch) {
      this.hatch = models.spawn('plug-stair-water');
      this.hatch.position.set(BED_HATCH.x, BED_HATCH.y + 0.24, BED_HATCH.z);
      this.hatch.rotation.y = BED_HATCH.turn;
      this.group.add(this.hatch);
    }
    // While the plug is out the whole of it hangs there, slack.
    const links = this.isOut ? plug.links : this.up;
    if (links === this.hung) return;
    this.hung = links;
    this.chain.clear();
    this.chain.position.set(CHAIN_HANGS.x, CHAIN_HANGS.y, CHAIN_HANGS.z);
    for (let i = 0; i < links; i++) {
      const link = models.spawn('plug-link');
      link.position.y = -i * LINK_LONG;
      link.rotation.y = (i % 2) * (Math.PI / 2);
      this.chain.add(link);
    }
    const ring = models.spawn('plug-ring');
    ring.position.y = -links * LINK_LONG;
    this.chain.add(ring);
  }

  private drawPipes(seconds: number): void {
    const { models } = this.options;
    const { mesh, material } = this.light;
    const isHere = this.isAtPipes;
    mesh.visible = isHere && this.voice !== undefined;
    if (this.voice) material.color.set(VOICE_LIGHT[this.voice]);
    if (isHere && this.playing) {
      const { notes, from, heard } = this.playing;
      const now = noteAt(seconds - from, notes.length);
      const note = now === undefined ? undefined : notes[now];
      if (now !== undefined && now >= heard && note) {
        this.playing.heard = now + 1;
        this.sound(note);
      }
    }
    if (this.glows.length === 0 && isHere && models.ready('reh-glow')) {
      tune.pipes.forEach(({ x, z }, i) => {
        const glow = models.spawn('reh-glow', i);
        glow.position.set(x, 1.02, z);
        this.glows.push(glow);
        this.group.add(glow);
      });
    }
    tune.pipes.forEach(({ note }, i) => {
      const glow = this.glows[i];
      if (!glow) return;
      const since = seconds - (this.struck.get(note) ?? Number.NEGATIVE_INFINITY);
      glow.visible = isHere && since < 0.45;
      // Up a step and up another, and gone.
      glow.position.y = 1.02 + Math.floor(Math.max(0, since) / 0.15) * 2 * PIXEL;
    });
  }

  private drawFleet(seconds: number, delta: number): void {
    const { models } = this.options;
    const middle = fleet.ships[1];
    // From behind, the ships would stand before everything one is there for.
    const isSeen =
      middle !== undefined && this.away(middle) < ROOM_WITHIN && shipsSeen(this.options.yaw());
    if (this.ships.length === 0) {
      if (!isSeen || !models.ready('fleet-ship') || !models.ready('fleet-flags')) return;
      this.buildFleet();
    }
    this.ships.forEach((ship, i) => {
      ship.group.visible = isSeen;
      const at = fleet.ships[i];
      if (!isSeen || !at) return;
      const to = goesTo(this.decks[i] ?? 0);
      const most = ((DECK_HEIGHT * delta) / HAUL_SECONDS) * (Math.abs(to - ship.y) > 4 ? 2 : 1);
      const isMoving = Math.abs(to - ship.y) > 0.001;
      ship.y += Math.max(-most, Math.min(most, to - ship.y));
      // Each on her own anchor: a pixel up, a pixel down.
      const sways = Math.round(Math.sin(seconds * 0.6 + i * 2)) * PIXEL;
      ship.group.position.y = Math.round(ship.y / PIXEL) * PIXEL + sways;
      if (isMoving && Math.random() < delta * 5) {
        const x = at.x + (Math.random() - 0.5) * 7;
        this.options.splash(x, at.z + 2.6, 4, 0.5);
        this.options.ripple(x, at.z + 3.2);
      }
    });
    this.flags.forEach((flag, i) => {
      flag.visible = isSeen && this.isDressed;
      flag.position.y = FLAGS_UP + Math.round(Math.sin(seconds * 1.3 + i) * 1.5) * PIXEL;
    });
  }

  private buildFleet(): void {
    const { models } = this.options;
    fleet.ships.forEach(({ x, z }, i) => {
      const group = models.spawn('fleet-ship', i);
      const y = goesTo(this.decks[i] ?? 0);
      group.position.set(x, y, z);
      this.ships.push({ group, y });
      this.group.add(group);
      const next = fleet.ships[i + 1];
      if (!next) return;
      const flag = models.spawn('fleet-flags');
      flag.position.set((x + next.x) / 2, FLAGS_UP, z + 1.2);
      this.flags.push(flag);
      this.group.add(flag);
    });
  }
}
