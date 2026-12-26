import { POD, SWALLOW } from '@fishly/content';
import { type PodMessage, type PodNow, PodRoad } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { DawdlerClock } from '../dawdler/Clock';
import type { SwallowSeaWorld } from '../swallow/SwallowShow';
import type { SeaMark } from '../ui/SeaMarks';
import { BREATHS, dipOf, lieOf, STEPS } from './state';

const PACK = 'islet-pod';
/** Metres from the player at which they are drawn, and at which they are heard. */
const DRAWN_WITHIN = 90;
const NEAR = 45;
/** The arrow to them, for a boat's crew: from so far off, until they are in view. */
const POINTED_WITHIN = 220;
const IN_VIEW = 26;
/** Metres between the middle of a whale of size 1 and the joint of her flukes, and her blowhole. */
const FLUKES_AT = -3.65;
const BLOWS_AT = 2.5;
/** Metres between the middle of one of size 1 and the end of her. */
const REACHES = 4.6;
/** How much of her way down she goes in a second, for a boat. */
const DIPS = 0.45;

export interface PodWorld extends SwallowSeaWorld {
  say(words: string): void;
  /** Metres from a spot to the nearest side of a boat, a carrier or a great fish. */
  room(x: number, z: number): number;
}

interface Drawn {
  root: THREE.Group;
  flukes: THREE.Object3D;
  breaths: THREE.Object3D[];
  /** How far down she is for whatever is over her, from 0 to 1. */
  dip: number;
  breath: number | undefined;
}

/**
 * The travelling whales on this page (`packages/content/src/pod.ts`): where the room's clock
 * has them, each beating her flukes and breathing in her own time. One with a boat over her
 * goes under it, so nothing ever runs into them.
 */
export class PodShow {
  readonly group = new THREE.Group();
  readonly road = new PodRoad(POD, SWALLOW);
  /** Whole minutes the player has kept them company, as the room says. */
  minutes = 0;
  private readonly clock = new DawdlerClock(this.road.seconds);
  private readonly drawn: Drawn[] = [];
  private now: PodNow | undefined;
  private step = -1;
  /** The crossing whose words have been said. */
  private told: number | undefined;

  constructor(private readonly world: PodWorld) {
    this.group.name = 'pod';
    this.group.visible = false;
  }

  /** The room says how far into their clock they are. */
  hear(seconds: number, now: number): void {
    this.clock.hear(seconds, now);
  }

  hearMinutes({ minutes, passed }: PodMessage): void {
    this.minutes = minutes;
    if (!passed) return;
    const words = minutes === 1 ? 'one minute' : `${minutes} minutes`;
    this.world.say(`You have kept ${POD.name} company for ${words}.`);
  }

  /** Where they are on the chart, while they are up. */
  get spots(): { x: number; z: number; name: string; sign: 'whale' }[] {
    const { now } = this;
    if (!now) return [];
    return [{ ...this.road.spot(now.crossing, now.metres), name: POD.name, sign: 'whale' }];
  }

  /** The arrow to them at the edge of the screen. */
  ahead(x: number, z: number): SeaMark[] {
    const [spot] = this.spots;
    if (!spot) return [];
    const away = Math.hypot(spot.x - x, spot.z - z);
    if (away <= IN_VIEW || away > POINTED_WITHIN) return [];
    return [{ name: POD.name, x: spot.x, z: spot.z, away }];
  }

  update(seconds: number, now: number, player: THREE.Vector3, aboard: boolean): void {
    const clock = this.clock.at(now);
    this.now = clock === undefined ? undefined : this.road.at(clock);
    const { now: swims, world } = this;
    const whales = swims ? this.road.whales(swims) : [];
    const away = Math.min(...whales.map((at) => Math.hypot(at.x - player.x, at.z - player.z)));
    const isNear = away < DRAWN_WITHIN;
    if (isNear && this.drawn.length === 0) {
      if (world.models.holds(PACK)) this.build();
      else world.models.fetch(PACK);
    }
    this.group.visible = isNear && this.drawn.length > 0;
    if (!swims || !this.group.visible) return;
    if (aboard && away < POD.told && this.told !== swims.crossing && swims.sunk < 0.3) {
      this.told = swims.crossing;
      world.say(POD.words);
    }
    const step = Math.floor(seconds * STEPS);
    const isNew = step !== this.step;
    this.step = step;
    const moves = swims.phase !== 'rests';
    whales.forEach((at, i) => {
      const one = this.drawn[i];
      const size = POD.whales[i]?.size ?? 1;
      if (!one) return;
      if (isNew) {
        const wanted = dipOf(world.room(at.x, at.z) - REACHES * size);
        one.dip += Math.max(-DIPS / STEPS, Math.min(DIPS / STEPS, wanted - one.dip));
      }
      const lie = lieOf(seconds, i, size, moves, Math.max(swims.sunk, one.dip));
      one.root.position.set(at.x, lie.y, at.z);
      one.root.rotation.set(lie.pitch, at.facing, 0);
      one.flukes.rotation.x = lie.flukes;
      if (!isNew) return;
      /** A spot of the sea beside her, from her own middle. */
      const beside = (aside: number, along: number): [number, number] => {
        const [sin, cos] = [Math.sin(at.facing), Math.cos(at.facing)];
        return [
          at.x + (sin * along + cos * aside) * size,
          at.z + (cos * along - sin * aside) * size,
        ];
      };
      this.breathe(one, lie.breath, () => {
        const [x, z] = beside(0, BLOWS_AT);
        if (away < NEAR) world.playAt('whaleBlow', x, z, { size: 0.35 + size * 0.2 });
      });
      if (lie.y < -0.9 * size) return;
      // White water behind her as she goes, and rings as she lies.
      const stirs = step + i * 3;
      const side = stirs % 8 < 4 ? 1 : -1;
      if (moves && stirs % 4 === 0) {
        world.foam(...beside(side * 0.7, -3.4), 0.5 * size, 2 * size, 3.2);
      } else if (!moves && stirs % 14 === 0) world.ripple(...beside(side * 1.6, 1));
    });
  }

  private build(): void {
    const { models } = this.world;
    POD.whales.forEach(({ size }, i) => {
      const root = new THREE.Group();
      root.rotation.order = 'YXZ';
      root.scale.setScalar(size);
      root.add(models.spawn('pod-whale', i === POD.whales.length - 1 ? 1 : 0));
      const flukes = models.spawn('pod-flukes');
      flukes.position.set(0, 0, FLUKES_AT);
      root.add(flukes);
      const breaths = Array.from({ length: BREATHS }, (_, k) => {
        const part = models.spawn('pod-breath', k);
        part.position.set(0, 0.95, BLOWS_AT);
        part.visible = false;
        root.add(part);
        return part;
      });
      this.group.add(root);
      this.drawn.push({ root, flukes, breaths, dip: 0, breath: undefined });
    });
  }

  private breathe(one: Drawn, breath: number | undefined, begins: () => void): void {
    if (breath === one.breath) return;
    one.breath = breath;
    one.breaths.forEach((part, i) => {
      part.visible = i === breath;
    });
    if (breath === 0) begins();
  }
}
