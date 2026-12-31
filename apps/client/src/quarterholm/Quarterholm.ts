import { QUARTERS, type Season, WEATHER } from '@fishly/content';
import { BASIN, VANE } from '@fishly/content/lanternquay';
import type { YearMessage } from '@fishly/shared';
import { vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { QuarterEffect } from '../audio/quarterholmRecipes';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { glows } from '../render/glow';
import { LIES, MIDDLE, SEEN_WITHIN, seasonHere } from './seasons';

/** The stones of the lid in the order of their model's versions. The same again, lit, come after them. */
const STONES = ['spring', 'summer', 'autumn', 'winter'] as const;
/** How far a stone that has been fished stands up from the rest, and how far all four sink to open, in metres. */
const LIT_STANDS = 0.12;
const SINKS = 0.62;
/** Metres a second a stone moves, and seconds from one stone going down to the next. */
const STONE_SPEED = 0.55;
const ONE_AFTER_ANOTHER = 0.28;
/** Seconds after a catch before the lid answers, so that the fish is seen first. */
const AFTER_CATCH = 1.6;
/**
 * Small lights on the rim: three come on for each season fished, and all of them
 * burn while the basin is open and go out one by one.
 */
const LIGHTS = 12;
const PER_SEASON = LIGHTS / STONES.length;
const LIGHTS_OUT = 2.57;
/** With this many seconds left the player is told. */
const NEARLY = 30;
/** So far out a line between two seasons gives its note. */
const STEPS_WITHIN = 100;
/** Within this of the middle a player hears of the lid. */
const TOLD_WITHIN = 26;
/** Seconds between two sparks that go round over the open basin, and between two notes of the lines. */
const SPARK_EVERY = 0.16;
const NOTE_REST = 0.5;
/** How quickly the hare on the vane comes round, as the share of the way in a second. */
const VANE_RATE = 1.4;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
const SPARKS: Readonly<Record<Season, THREE.Color[]>> = {
  spring: ramp('sparkWhite', 'blossomLight', 'blossom'),
  summer: ramp('sparkWhite', 'oddGold', 'sunGold'),
  autumn: ramp('oddGold', 'mapleOrange', 'maple'),
  winter: ramp('sparkWhite', 'snow', 'iceBlue'),
};

export interface QuarterholmOptions {
  models: ModelLibrary;
  sparks: Sparks;
  sound: (name: QuarterEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
}

const nameOf = (season: Season): string =>
  WEATHER.seasons.find(({ id }) => id === season)?.name ?? season;

/**
 * What moves on Quarterholm: the lid of the basin, whose stones light one by
 * one as the player fishes their way round the year and sink when they have,
 * the hare on the vane, which runs to the season of the world, and the note
 * that a line gives as somebody steps over it. The lid is each player's own.
 */
export class Quarterholm {
  readonly group = new THREE.Group();
  private built:
    | {
        stones: { season: Season; plain: THREE.Group; lit: THREE.Group; holder: THREE.Group }[];
        vane: THREE.Group;
        lights: THREE.InstancedMesh;
      }
    | undefined;
  private lit: readonly Season[] = [];
  /** When the basin shuts, in page seconds, if it is open. */
  private until: number | undefined;
  private waiting: { message: YearMessage; at: number } | undefined;
  private told = false;
  private stood: Season | undefined;
  private notedAt = 0;
  private nextSpark = 0;
  /** Which lights burn on the rim now. */
  private burning = '';
  /** The time of the last frame, in page seconds. */
  private now = 0;
  /** When the lid last began to open or to shut, for the stones to follow one another. */
  private turnedAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly options: QuarterholmOptions) {
    this.group.name = 'quarterholm';
  }

  /** Whether the basin is open to this player. */
  get open(): boolean {
    return this.until !== undefined;
  }

  /** Whether a spot is over the basin. */
  holds({ x, z }: { x: number; z: number }): boolean {
    return Math.hypot(x - MIDDLE.x, z - MIDDLE.z) < BASIN.rim;
  }

  /** The room says how far round the player is. The first word of it is no news. */
  hear(message: YearMessage): void {
    if (!this.told) {
      this.told = true;
      this.apply(message, this.now, false);
      return;
    }
    this.waiting = { message, at: this.now };
  }

  /** The connection is gone. The room will say again how things stand. */
  left(): void {
    this.told = false;
    this.waiting = undefined;
    this.lit = [];
    this.until = undefined;
  }

  private apply(message: YearMessage, heardAt: number, news: boolean): void {
    this.lit = message.lit;
    const wasOpen = this.open;
    this.until = message.left === undefined ? undefined : heardAt + message.left;
    if (this.open !== wasOpen) this.turnedAt = heardAt + (news ? AFTER_CATCH : 0);
    if (!news) return;
    const { say, sound } = this.options;
    if (this.open) {
      sound('lidOpens', MIDDLE.x, MIDDLE.z);
      say('All four! The lid goes down. For three minutes the odd day is yours.', 6);
      return;
    }
    const last = this.lit.at(-1);
    if (!last) return;
    const { order } = QUARTERS;
    const next = order[(order.indexOf(last) + 1) % order.length] as Season;
    sound('seasonLit', MIDDLE.x, MIDDLE.z, order.indexOf(last));
    say(`${nameOf(last)} is in the basin. Next comes ${nameOf(next).toLowerCase()}.`, 4);
  }

  /** `lineIn` is whether this player's line lies in the basin, which holds the lid until it is in. */
  update(
    seconds: number,
    delta: number,
    player: THREE.Vector3,
    real: Season,
    lineIn: boolean,
  ): void {
    this.now = seconds;
    if (this.waiting && seconds >= this.waiting.at + AFTER_CATCH) {
      const { message, at } = this.waiting;
      this.waiting = undefined;
      this.apply(message, at, true);
    }
    const away = Math.hypot(player.x - MIDDLE.x, player.z - MIDDLE.z);
    this.shutInTime(seconds, away, lineIn);
    this.group.visible = away < SEEN_WITHIN;
    if (!this.group.visible) {
      this.stood = undefined;
      return;
    }
    this.built ??= this.build();
    if (!this.built) return;
    this.stepOver(seconds, player, away);
    this.moveStones(seconds, delta);
    const { vane, lights } = this.built;
    const off = LIES[real] - vane.rotation.y;
    vane.rotation.y +=
      Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, delta * VANE_RATE) +
      Math.sin(seconds * 0.9) * 0.0006;
    const left = this.until === undefined ? 0 : (this.until - seconds) / QUARTERS.odd.lasts;
    this.burn(lights, Math.ceil(left * LIGHTS));
    this.whirl(seconds);
  }

  private shutInTime(seconds: number, away: number, lineIn: boolean): void {
    if (this.until === undefined) return;
    const left = this.until - seconds;
    const { say, sound } = this.options;
    const near = away < TOLD_WITHIN;
    if (left <= 0) {
      if (lineIn) return;
      this.until = undefined;
      this.turnedAt = seconds;
      if (near) {
        sound('lidShuts', MIDDLE.x, MIDDLE.z);
        say('The odd day is over. Go round the year again, and there will be another.', 5);
      }
    } else if (near && left < NEARLY && left + 0.1 >= NEARLY - 0.1) {
      say('The odd day is nearly over.', 3);
    }
  }

  private build(): Quarterholm['built'] {
    const { models } = this.options;
    if (!models.holds('islet-quarterholm')) return undefined;
    const stones = STONES.map((season, version) => {
      const holder = new THREE.Group();
      const angle = LIES[season];
      holder.position.set(
        MIDDLE.x + Math.sin(angle) * BASIN.rim,
        BASIN.lid,
        MIDDLE.z + Math.cos(angle) * BASIN.rim,
      );
      holder.rotation.y = angle;
      const plain = models.spawn('odd-lid', version);
      const lit = models.spawn('odd-lid', version + STONES.length);
      holder.add(plain, lit);
      this.group.add(holder);
      return { season, plain, lit, holder };
    });
    const vane = models.spawn('season-vane-arrow');
    vane.position.set(MIDDLE.x + VANE.x, VANE.top, MIDDLE.z + VANE.z);
    vane.scale.setScalar(1.35);
    const material = new THREE.MeshBasicNodeMaterial();
    material.fog = false;
    material.colorNode = vec3(1, 0.7, 0.26);
    glows(material, vec3(0.9, 0.62, 0.24));
    const lights = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.17), material, LIGHTS);
    lights.frustumCulled = false;
    this.group.add(vane, lights);
    this.group.traverse((part) => {
      part.raycast = () => {};
    });
    return { stones, vane, lights };
  }

  /** Lights the rim: those of each season fished, or as many as the basin has twelfths of its time left. */
  private burn(lights: THREE.InstancedMesh, left: number): void {
    const lit = this.open ? `${left}` : this.lit.join(' ');
    if (lit === this.burning) return;
    this.burning = lit;
    const spot = new THREE.Matrix4();
    let count = 0;
    QUARTERS.order.forEach((season, turn) => {
      for (let i = 0; i < PER_SEASON; i++) {
        if (this.open ? turn * PER_SEASON + i >= left : !this.lit.includes(season)) continue;
        const angle = LIES[season] + ((i - 1) / LIGHTS) * Math.PI * 2;
        spot.makeTranslation(
          MIDDLE.x + Math.sin(angle) * LIGHTS_OUT,
          BASIN.lid + 0.13,
          MIDDLE.z + Math.cos(angle) * LIGHTS_OUT,
        );
        lights.setMatrixAt(count++, spot);
      }
    });
    lights.count = count;
    lights.visible = count > 0;
    lights.instanceMatrix.needsUpdate = true;
  }

  private moveStones(seconds: number, delta: number): void {
    this.built?.stones.forEach(({ season, plain, lit, holder }, i) => {
      const isLit = this.lit.includes(season);
      lit.visible = isLit || (this.open && holder.position.y > BASIN.lid - 0.1);
      plain.visible = !lit.visible;
      const turned = seconds >= this.turnedAt + i * ONE_AFTER_ANOTHER;
      const down = turned ? this.open : !this.open;
      const aim = BASIN.lid + (down ? -SINKS : isLit ? LIT_STANDS : 0);
      const step = STONE_SPEED * delta;
      holder.position.y += Math.max(-step, Math.min(step, aim - holder.position.y));
      // Far enough down it is under the bed of the basin, and nothing of it is seen.
      holder.visible = holder.position.y > BASIN.lid - SINKS + 0.02;
    });
  }

  /** A line gives a note as it is stepped over: each season its own, so that a walk round is a tune. */
  private stepOver(seconds: number, player: THREE.Vector3, away: number): void {
    const here = away < STEPS_WITHIN ? seasonHere(player.x, player.z) : undefined;
    const before = this.stood;
    this.stood = here;
    if (!here || !before || here === before || seconds < this.notedAt + NOTE_REST) return;
    this.notedAt = seconds;
    this.options.sound('seasonStep', player.x, player.z, QUARTERS.order.indexOf(here));
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      this.options.sparks.add({
        x: player.x,
        y: player.y + 0.12,
        z: player.z,
        vx: Math.cos(angle) * 1.1,
        vy: 0.9 + Math.random() * 0.6,
        vz: Math.sin(angle) * 1.1,
        gravity: 2.4,
        life: 0.5 + Math.random() * 0.3,
        ramp: SPARKS[here],
        shapes: ['plus', 'dot'],
      });
    }
  }

  /** All four seasons go round over the open basin at once. */
  private whirl(seconds: number): void {
    if (!this.open || seconds < this.nextSpark) return;
    this.nextSpark = seconds + SPARK_EVERY;
    if (Math.random() > this.options.sparks.share) return;
    const angle = Math.random() * Math.PI * 2;
    const out = 0.7 + Math.random() * 1.5;
    const season = STONES[Math.floor(Math.random() * STONES.length)] as Season;
    this.options.sparks.add({
      x: MIDDLE.x + Math.sin(angle) * out,
      y: BASIN.water + 0.1,
      z: MIDDLE.z + Math.cos(angle) * out,
      vx: Math.cos(angle) * 1.1,
      vy: 0.7 + Math.random() * 0.5,
      vz: -Math.sin(angle) * 1.1,
      life: 1.2 + Math.random() * 0.8,
      ramp: SPARKS[season],
      shapes: ['star', 'plus', 'dot'],
    });
  }
}
