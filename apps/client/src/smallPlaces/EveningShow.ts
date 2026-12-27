import { EVENING, type EveningStone } from '@fishly/content';
import { bandPlays, eveningStep, type MidwayMessage, noteOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { SEEN_FAR } from '../view/seen';

const { stones, crowds, words } = EVENING;
const PACK = 'islet-everybodys-evening';
const DRAWN_WITHIN = SEEN_FAR + 22;
const TOLD_WITHIN = 20;
/** One hears the tune from so far, and no farther. */
const HEARD_WITHIN = 34;
/** Seconds that a stone is bright on a note, and that the note is seen to fly up from it. */
const BRIGHT = 0.2;
const FLIES = 1.5;
const NOTES = 28;
/** Heads that come up round the pier for each of the three crowds, and how far out. */
const HEADS = [4, 10, 18] as const;
const HEADS_OUT = 14.6;

const VOICES: Readonly<Record<EveningStone['voice'], RestEffect>> = {
  drum: 'eveDrum',
  bass: 'eveBass',
  strum: 'eveStrum',
  tune: 'eveTune',
  answer: 'eveAnswer',
  shaker: 'eveShaker',
  bell: 'eveBell',
  hum: 'eveHum',
};

type Heard = Extract<MidwayMessage, { type: 'evening' }>;

export interface EveningOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
}

/**
 * The tune of Everybody's Evening as the page plays and shows it: a stone that plays lights up
 * on each of its notes, and a note of its colour flies off it, higher for a higher one, so that
 * the tune is seen as well as heard. Who comes to listen looks out of the water.
 */
export class EveningShow {
  readonly group = new THREE.Group();
  private ahead = 0;
  private seconds = 0;
  private step = 0;
  private mine: readonly number[] = [];
  private folk: readonly number[] = [];
  private crowd = -1;
  private isTold = false;
  private wasBand: boolean | undefined;
  private joins = 0;
  private readonly lit: {
    mesh: THREE.Mesh;
    dim: THREE.Material;
    bright: THREE.Material;
    at: number;
  }[];
  private readonly notes: { group: THREE.Group; at: number; high: number; x: number; z: number }[] =
    [];
  private readonly paints: THREE.Material[];
  private next = 0;
  private players: THREE.Object3D[] = [];
  private heads: THREE.Object3D[] = [];

  constructor(private readonly options: EveningOptions) {
    this.group.name = 'everybodys-evening';
    this.group.visible = false;
    const disc = new THREE.CircleGeometry(0.86, 14).rotateX(-Math.PI / 2);
    const colour = (stone: EveningStone): number | string =>
      PALETTE[stone.colour as keyof typeof PALETTE];
    this.paints = stones.map(
      (stone) => new THREE.MeshBasicNodeMaterial({ color: colour(stone), fog: false }),
    );
    this.lit = stones.map((stone, i) => {
      const film = (opacity: number): THREE.MeshBasicNodeMaterial => {
        const material = new THREE.MeshBasicNodeMaterial({
          color: opacity > 0.5 ? PALETTE.sparkWhite : colour(stone),
          transparent: true,
          opacity,
        });
        material.depthWrite = false;
        return material;
      };
      const [dim, bright] = [film(0.45), film(0.85)];
      const mesh = new THREE.Mesh(disc, dim);
      mesh.name = `stone-${i}`;
      mesh.position.set(stone.x, stone.y + 0.13, stone.z);
      mesh.renderOrder = 2;
      mesh.visible = false;
      this.group.add(mesh);
      return { mesh, dim, bright, at: -10 };
    });
    // A note: a head, a stem, and a flag on every other one.
    const head = new THREE.BoxGeometry(0.26, 0.2, 0.2);
    const stem = new THREE.BoxGeometry(0.08, 0.52, 0.08);
    const flag = new THREE.BoxGeometry(0.22, 0.14, 0.08);
    for (let i = 0; i < NOTES; i++) {
      const group = new THREE.Group();
      const parts = [head, stem, ...(i % 2 ? [flag] : [])].map((shape) => new THREE.Mesh(shape));
      parts[1]?.position.set(0.1, 0.3, 0);
      parts[2]?.position.set(0.22, 0.48, 0);
      group.add(...parts);
      group.visible = false;
      this.group.add(group);
      this.notes.push({ group, at: -10, high: 0, x: 0, z: 0 });
    }
  }

  hear(message: Heard): void {
    const { say } = this.options;
    this.ahead = message.now - this.seconds;
    const before = this.mine.length + this.folk.length;
    if (message.folk.some((i) => !this.folk.includes(i)) && this.group.visible) {
      if (this.joins++ < 2) say(words.joins, 3);
    }
    this.mine = message.mine;
    this.folk = message.folk;
    const parts = this.mine.length + this.folk.length;
    const crowd = crowds.filter((one) => parts >= one.parts).length - 1;
    const says = crowds[crowd]?.says;
    if (crowd > this.crowd && parts > before && says) say(says, 5);
    this.crowd = crowd;
  }

  clear(): void {
    this.mine = [];
    this.folk = [];
    this.crowd = -1;
  }

  /** How it stands, for tests and for looking at it. */
  get state() {
    const { mine, folk, crowd } = this;
    return { mine, folk, crowd };
  }

  private build(): boolean {
    if (this.players.length > 0) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    this.players = stones.map(({ x, y, z }, i) => {
      const player = models.spawn('evening-player', i);
      player.position.set(x, y + 0.1, z);
      // They face the others, across the pier.
      player.rotation.y = Math.atan2(EVENING.x - x, EVENING.z - z);
      return player;
    });
    const all = HEADS[HEADS.length - 1] ?? 0;
    this.heads = Array.from({ length: all }, (_, i) => {
      const head = models.spawn('evening-head', i % 3);
      const way = i * 2.399 + 0.4;
      const out = HEADS_OUT + (i % 4) * 0.8;
      head.position.set(EVENING.x + Math.sin(way) * out, 0, EVENING.z + Math.cos(way) * out);
      head.rotation.y = way + Math.PI;
      return head;
    });
    this.group.add(...this.players, ...this.heads);
    return true;
  }

  update(seconds: number, hour: number, player: THREE.Vector3): void {
    this.seconds = seconds;
    const away = Math.hypot(player.x - EVENING.x, player.z - EVENING.z);
    this.group.visible = away < DRAWN_WITHIN && this.build();
    if (!this.group.visible) {
      this.isTold = false;
      this.wasBand = undefined;
      return;
    }
    const isBand = bandPlays(EVENING, hour);
    if (away < TOLD_WITHIN) this.tells(isBand);
    const now = seconds + this.ahead;
    const step = eveningStep(EVENING, now);
    // After a page was asleep only the last step sounds, and not all that it missed.
    if (step !== this.step) this.sounds(step, away < HEARD_WITHIN);
    this.step = step;
    const beat = (((now / (EVENING.step * 4)) % 1) + 1) % 1;
    const up = beat < 0.5 ? 0.06 : 0;
    this.lit.forEach(({ mesh, dim, bright, at }, i) => {
      mesh.visible = this.mine.includes(i) || this.folk.includes(i);
      mesh.material = seconds - at < BRIGHT ? bright : dim;
      const folk = this.players[i];
      if (!folk) return;
      folk.visible = this.folk.includes(i);
      folk.position.y = (stones[i]?.y ?? 0) + 0.1 + (i % 2 ? up : 0.06 - up);
    });
    const come = HEADS[this.crowd] ?? 0;
    this.heads.forEach((head, i) => {
      // They come up one after another, and sink again when the tune does.
      const to = i < come ? (i % 2 ? up : 0.06 - up) : -1.1;
      head.position.y += Math.max(-0.05, Math.min(0.05, to - head.position.y));
      head.visible = head.position.y > -1;
    });
    for (const note of this.notes) {
      const share = (seconds - note.at) / FLIES;
      note.group.visible = share < 1;
      if (share >= 1) continue;
      const sway = Math.sin(share * 5 + note.high) * 0.25;
      note.group.position.set(note.x + sway, 1.6 + note.high * 0.05 + share * 1.9, note.z);
      note.group.scale.setScalar(share > 0.85 ? 0.6 : 1);
    }
  }

  private tells(isBand: boolean): void {
    const { say } = this.options;
    if (!this.isTold) {
      this.isTold = true;
      say(`${words.near} ${isBand ? '' : words.day}`.trim(), 9);
    } else if (this.wasBand !== undefined && this.wasBand !== isBand) {
      say(isBand ? words.band : words.over, 6);
    }
    this.wasBand = isBand;
  }

  private sounds(step: number, isHeard: boolean): void {
    for (const i of [...this.mine, ...this.folk]) {
      const stone = stones[i];
      const lit = this.lit[i];
      const paint = this.paints[i];
      const high = stone && noteOf(EVENING, stone, step);
      if (!stone || !lit || !paint || high === undefined) continue;
      lit.at = this.seconds;
      if (isHeard) this.options.rest(VOICES[stone.voice], stone.x, stone.z, high);
      const note = this.notes[this.next];
      this.next = (this.next + 1) % NOTES;
      if (!note) continue;
      Object.assign(note, { at: this.seconds, high, x: stone.x, z: stone.z });
      for (const part of note.group.children) (part as THREE.Mesh).material = paint;
    }
    if (this.crowd < 0 || step % 8 !== 0) return;
    const head = this.heads[Math.floor(Math.random() * (HEADS[this.crowd] ?? 1))];
    if (head) this.options.ripple(head.position.x, head.position.z);
  }
}
