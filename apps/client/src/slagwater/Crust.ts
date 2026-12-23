import { CRUST, type CrustCrack, type SeaPlace } from '@fishly/content';
import { CUT, inCut } from '@fishly/content/lanternquay';
import { type CrackState, crackAt, crackState, dripAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Sparks } from '../effects/Sparks';
import type { IsleEvents, IsleShow, IslesFrame } from '../isles/IslesShow';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { ringLava, runLava } from '../water/Lava';

/** The top of a lid lies this far under that of the crust round it, which it slides into. */
const LID_TOP = CUT.crust - 0.06;
/** How high its top is over its model's own origin. */
const LID_HEIGHT = 0.2;
/** Seconds the two halves take to part, and to clap shut. */
const PARTS = 1.5;
const CLAPS = 0.5;
/** How far a crack has crept shut again by the end of its dull moments. */
const CREEPS = 0.4;
/** Things of stone move in steps, so many a second and by whole pixels. */
const STEPS = 12;
const PIXEL = 1 / 16;
/** Sparks a second along the seam of a small crack that is about to part, and out of one that is open. */
const GLOWS = 11;
const BURNS = 3;
/** Farther than this from the player nothing small is thrown. */
const WITHIN = 24;
/** The player is told of the Grin on the path, and hears a crack from nearer. */
const TOLD_WITHIN = 32;
/** Puffs of steam a second off the sea while it is warm, and off a runnel at any time. */
const STEAMS = 13;
const WISPS = 0.7;
/** Seconds a drop takes from the lip of a runnel to the sea. */
const FALLS = 0.42;
/** Real seconds to an hour of the day. */
const HOUR = 60;
/** Where the smoke leaves the spout behind the field. */
const SPOUT = { ...inCut(-11.4, -18), y: 9.2 };

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
const EMBER = ramp('coralYellow', 'coralOrange', 'paintRed', 'roofDark');
const BURST = ramp('sparkWhite', 'coralYellow', 'coralOrange', 'roofDark');

interface Lid {
  crack: CrustCrack;
  /** The half on the far side, and the one nearer the sea. */
  halves: readonly [THREE.Object3D, THREE.Object3D];
  was: CrackState['state'] | undefined;
  /** How far open it is drawn: 0 shut, 1 as wide as it goes. */
  open: number;
}

/**
 * What moves at Slagwater Cut, all of it by the hour as the room reckons it: the
 * lids of the cracks, the sparks before they part, the slag that drips into the
 * sea and the steam of it, and the smoke of the spout.
 */
export class Crust implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly lids: Lid[];
  private readonly steam = new Steam(120, 0xf4f7f4);
  private readonly smoke = new Steam(46, PALETTE.rockDark);
  private readonly drop: THREE.Mesh;
  private due = { wisps: 0, steam: 0, smoke: 0, embers: 0 };
  private wasDripping: number | undefined;
  private nextBubble = 0;
  private nextRing = 0;

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
    private readonly events: IsleEvents,
    private readonly sparks: Sparks,
  ) {
    this.place = at.id;
    this.group.name = 'crust';
    this.lids = CRUST.cracks.map((crack) => {
      const model = crack.kind === 'grin' ? 'grin-lid' : 'crust-lid';
      const halves = [models.spawn(model, 0), models.spawn(model, 1)] as const;
      for (const half of halves) {
        half.rotation.y = crack.turn;
        half.position.set(crack.x, LID_TOP - LID_HEIGHT, crack.z);
        this.group.add(half);
      }
      return { crack, halves, was: undefined, open: 0 };
    });
    this.drop = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26),
      new THREE.MeshBasicNodeMaterial({ color: PALETTE.coralOrange }),
    );
    this.drop.scale.y = 1.7;
    this.drop.raycast = () => {};
    this.drop.visible = false;
    this.group.add(this.drop, this.steam.mesh, this.smoke.mesh);
  }

  update(frame: IslesFrame): void {
    const { delta, seconds, hour, player, dark, lines } = frame;
    runLava(seconds, 0.92 + 0.08 * Math.sin(seconds * 0.7), dark);
    for (const lid of this.lids) {
      const away = Math.hypot(lid.crack.x - player.x, lid.crack.z - player.z);
      // A line with a fish on keeps the lid from shutting on it, in the picture as in the room.
      const held = lines.some(({ x, z }) => crackAt(CRUST, x, z) === lid.crack);
      this.move(lid, hour, delta, away, held);
      if (away < WITHIN) this.glow(lid, hour, delta);
    }
    this.drip(frame);
    this.bubble(seconds, player);
    for (this.due.smoke += 5 * delta; this.due.smoke >= 1; this.due.smoke--) {
      this.smoke.add({
        x: SPOUT.x + (Math.random() - 0.5) * 0.6,
        y: SPOUT.y,
        z: SPOUT.z + (Math.random() - 0.5) * 0.6,
        vx: 0.5 + Math.random() * 0.3,
        vy: 1.1 + Math.random() * 0.5,
        vz: -0.4 - Math.random() * 0.3,
        life: 3 + Math.random() * 1.6,
        from: 0.24,
        to: 1.1,
      });
    }
    this.steam.update(delta);
    this.smoke.update(delta);
  }

  /** Slides a lid to where it should be, and marks each change of its crack. */
  private move(lid: Lid, hour: number, delta: number, away: number, held: boolean): void {
    const { crack, halves, was } = lid;
    const now = crackState(CRUST, crack, hour);
    const isOpen = now.state === 'open' || now.state === 'dulls';
    if (now.state !== was) {
      lid.was = now.state;
      if (was === undefined) lid.open = isOpen ? 1 : 0;
      else this.changed(crack, now.state, away);
    }
    const aim = isOpen
      ? 1 - (now.state === 'dulls' ? CREEPS * now.share : 0)
      : held
        ? 1 - CREEPS
        : 0;
    const step = aim > lid.open ? delta / PARTS : delta / CLAPS;
    lid.open += Math.max(-step, Math.min(step, aim - lid.open));
    // Before it parts it trembles, a pixel at a time.
    const shiver = now.state === 'glows' && Math.floor(hour * HOUR * 6) % 2 ? now.share : 0;
    const share = Math.round(lid.open * STEPS * PARTS) / (STEPS * PARTS);
    const reach = crack.wide / 2 + 0.12;
    const out = Math.round((share * reach + (shiver > 0.3 ? PIXEL : 0)) / PIXEL) * PIXEL;
    halves.forEach((half, side) => {
      const by = side === 0 ? -out : out;
      half.position.x = crack.x + Math.sin(crack.turn) * by;
      half.position.z = crack.z + Math.cos(crack.turn) * by;
    });
  }

  private changed(crack: CrustCrack, state: CrackState['state'], away: number): void {
    const isGrin = crack.kind === 'grin';
    const size = isGrin ? 2 : 1;
    if (away > TOLD_WITHIN) return;
    if (state === 'glows') {
      this.events.playAt('crustCreak', crack.x, crack.z, 0, size);
      if (isGrin) this.events.say('The Grin begins to glow. It opens in half a minute.');
    } else if (state === 'open') {
      this.events.playAt('crustParts', crack.x, crack.z, 0, size);
      if (isGrin) {
        this.events.say('It grins! Cast into it now.');
        this.events.tremble?.();
      }
      for (let i = this.sparks.howMany(isGrin ? 34 : 14); i > 0; i--) {
        this.spark(crack, 1.4 + Math.random() * 2, BURST);
      }
    } else if (state === 'shut') {
      this.events.playAt('crustShuts', crack.x, crack.z, 0, size);
      for (let i = 0; i < (isGrin ? 8 : 4); i++) {
        const { x, z } = this.along(crack);
        this.puff(x, CUT.crust, z, 0.16);
      }
    }
  }

  /** A spot on the middle line of a crack. */
  private along({ x, z, turn, long, bend }: CrustCrack): { x: number; z: number } {
    const share = Math.random() * 1.8 - 0.9;
    const [u, v] = [(share * long) / 2, -bend * share * share];
    return {
      x: x + u * Math.cos(turn) + v * Math.sin(turn),
      z: z + v * Math.cos(turn) - u * Math.sin(turn),
    };
  }

  private spark(crack: CrustCrack, up: number, colours: readonly THREE.Color[]): void {
    const { x, z } = this.along(crack);
    this.sparks.add({
      x,
      y: CUT.crust,
      z,
      vx: (Math.random() - 0.5) * 0.9,
      vy: up,
      vz: (Math.random() - 0.5) * 0.9,
      gravity: 1.4,
      life: 0.6 + Math.random() * 0.7,
      ramp: colours,
      shapes: ['plus', 'dot', 'dot'],
    });
  }

  /** Sparks off a seam that will part, more and more of them, a few out of an open crack, and smoke off a dull one. */
  private glow({ crack, was }: Lid, hour: number, delta: number): void {
    const now = crackState(CRUST, crack, hour);
    const size = crack.long / 5;
    if (was === 'dulls') {
      if (Math.random() < 5 * size * delta) {
        const { x, z } = this.along(crack);
        this.smoke.add({
          x,
          y: CUT.crust,
          z,
          vx: (Math.random() - 0.5) * 0.3,
          vy: 0.8 + Math.random() * 0.4,
          vz: (Math.random() - 0.5) * 0.3,
          life: 1.2 + Math.random() * 0.6,
          from: 0.12,
          to: 0.42,
        });
      }
      return;
    }
    const rate =
      now.state === 'glows' ? GLOWS * (0.4 + now.share) : now.state === 'open' ? BURNS : 0;
    if (Math.random() < rate * size * delta * this.sparks.share) {
      this.spark(crack, 0.8 + Math.random() * 1.2, EMBER);
    }
  }

  private puff(x: number, y: number, z: number, from: number): void {
    this.steam.add({
      x: x + (Math.random() - 0.5) * 0.9,
      y,
      z: z + (Math.random() - 0.5) * 0.9,
      vx: 0.2 + (Math.random() - 0.5) * 0.3,
      vy: 0.9 + Math.random() * 0.6,
      vz: -0.15 + (Math.random() - 0.5) * 0.3,
      life: 1.5 + Math.random() * 0.9,
      from,
      to: from * 3.4,
    });
  }

  /** Slag runs out over the sea at one spot after another, and the sea there says what it thinks of it. */
  private drip({ delta, seconds, hour, player }: IslesFrame): void {
    const { spot, since, warm } = dripAt(CRUST, hour);
    const at = CRUST.drips.spots[spot];
    if (!at) return;
    const near = Math.hypot(at.x - player.x, at.z - player.z) < TOLD_WITHIN;
    const fallen = (since * HOUR) / FALLS;
    this.drop.visible = fallen < 1;
    if (this.drop.visible) {
      const high = CUT.path * (1 - fallen * fallen);
      this.drop.position.set(at.x, Math.round(high / PIXEL) * PIXEL, at.z);
    }
    if (fallen >= 1 && this.wasDripping !== spot) {
      if (this.wasDripping !== undefined && near) {
        this.events.playAt('quench', at.x, at.z);
        this.events.splash(at.x, at.z, 9, 1);
        for (let i = 0; i < 9; i++) this.puff(at.x, 0.1, at.z, 0.2);
      }
      this.wasDripping = spot;
    }
    // Most at first, and less and less as it cools.
    const rate = warm && near && fallen >= 1 ? STEAMS * (1.15 - since / CRUST.drips.warm) : 0;
    for (this.due.steam += rate * delta; this.due.steam >= 1; this.due.steam--) {
      this.puff(at.x, 0.1, at.z, 0.18);
    }
    if (rate > 0 && seconds >= this.nextRing) {
      this.nextRing = seconds + 0.5 + Math.random() * 0.4;
      const [dx, dz] = [(Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6];
      this.events.ripple(at.x + dx, at.z + dz);
    }
    for (this.due.wisps += WISPS * delta; this.due.wisps >= 1; this.due.wisps--) {
      const other = CRUST.drips.spots[Math.floor(Math.random() * CRUST.drips.spots.length)];
      if (other && Math.hypot(other.x - player.x, other.z - player.z) < WITHIN) {
        this.puff(other.x, 0.1, other.z, 0.12);
      }
    }
  }

  /** Now and then a bubble comes up in an open crack. */
  private bubble(seconds: number, player: THREE.Vector3): void {
    if (seconds < this.nextBubble) return;
    this.nextBubble = seconds + 0.8 + Math.random() * 1.4;
    const open = this.lids.filter(
      ({ crack, open: share }) =>
        share > 0.8 && Math.hypot(crack.x - player.x, crack.z - player.z) < WITHIN,
    );
    const lid = open[Math.floor(Math.random() * open.length)];
    if (!lid) return;
    const { x, z } = this.along(lid.crack);
    ringLava(x, z);
    this.events.splash(x, z, 3, 0.6);
    if (Math.random() < 0.3) this.events.playAt('gulp', x, z);
  }
}
