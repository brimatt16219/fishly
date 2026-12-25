import { type Boat, RING } from '@fishly/content';
import { type CourseMessage, courseTime, gateAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { GhostBoat, readTrack, type Track, Tracker, trackAt } from '../arches/GhostBoat';
import type { Effect } from '../audio/recipes';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { waveHeight } from '../water/waves';

/** From this near the middle of the isles on, the buoys are there. */
const NEAR = RING.outer + 110;
/** Pictures of a buoy's bobbing a second. */
const STEPS = 12;

export interface RingWorld {
  models: ModelLibrary;
  sparks: Sparks;
  play(effect: Effect, options?: { note?: number }): void;
  say(words: string, lasts?: number): void;
  announce(heading: string, title: string, lines: readonly string[]): void;
  prepare(thing: THREE.Object3D): Promise<void>;
  /** Where the last round is kept for the next visit. */
  kept: { read(): string | null; write(track: string): void };
}

/** "3:27", or "3:27.4" where a tenth can matter. */
export const minutes = (seconds: number, tenths = false): string => {
  const whole = Math.floor(seconds);
  const rest = String(whole % 60).padStart(2, '0');
  const tenth = tenths ? `.${Math.floor((seconds - whole) * 10)}` : '';
  return `${Math.floor(whole / 60)}:${rest}${tenth}`;
};

/** The lines of the banner at the end of a round. */
export function roundLines(
  boat: string,
  milliseconds: number,
  mark: 'fair' | 'swift' | undefined,
  before: number | undefined,
): string[] {
  const times = RING.times[boat];
  const best = (time: number): string => minutes(Number(courseTime(time)), true);
  const beats =
    before === undefined
      ? 'Your first round in this boat.'
      : milliseconds < before
        ? `Your best. It was ${best(before)}.`
        : `Your best is ${best(before)}.`;
  const next = mark === 'swift' || !times ? undefined : mark ? times.swift : times.fair;
  return [
    ...(mark ? [`A ${mark} time for this boat.`] : []),
    beats,
    ...(next === undefined
      ? []
      : [`${mark ? 'Swift' : 'Fair'} is ${minutes(next)} or less in this boat.`]),
  ];
}

/**
 * The round of the crown as this page shows it: eight pairs of buoys, the player's own run
 * and the pale boat of their last. The room times it (`Ring.ts` there).
 */
export class RingShow {
  readonly group = new THREE.Group();
  private readonly buoys: { thing: THREE.Group; x: number; z: number }[] = [];
  private readonly ghost: GhostBoat;
  private run: { next: number; from: number; tracker?: Tracker } | undefined;
  private last: Track | undefined;
  private built: 'no' | 'made' | 'shown' = 'no';
  private seconds = 0;
  private boat: string | undefined;
  private readonly target = new THREE.Vector3();
  private readonly ramp = [
    new THREE.Color(PALETTE.sparkWhite),
    new THREE.Color(PALETTE.lampYellow),
    new THREE.Color(PALETTE.crownGold),
  ];

  constructor(private readonly world: RingWorld) {
    this.group.name = 'ring';
    this.group.visible = false;
    this.ghost = new GhostBoat(world.models);
    this.group.add(this.ghost.group);
    this.last = readTrack(world.kept.read());
  }

  hear(message: CourseMessage): void {
    const { world, seconds } = this;
    switch (message.type) {
      case 'bests':
        return;
      case 'gate': {
        const { gate, milliseconds } = message;
        const from = seconds - milliseconds / 1000;
        this.run =
          gate === 0 || !this.run ? { next: gate + 1, from } : { ...this.run, next: gate + 1 };
        this.greet(gate);
        const times = this.boat === undefined ? undefined : RING.times[this.boat];
        if (gate === 0 && times) {
          world.say(
            `The letter is off! Fair is ${minutes(times.fair)} in this boat, and swift ${minutes(times.swift)}.`,
            5,
          );
        }
        return;
      }
      case 'off':
        this.run = undefined;
        return;
      case 'finished': {
        const { boat, milliseconds, mark, before } = message;
        this.greet(0);
        world.play('courseDone');
        const track = this.run?.tracker?.track;
        this.run = undefined;
        if (track) {
          this.last = track;
          world.kept.write(JSON.stringify(track));
        }
        const time = minutes(Number(courseTime(milliseconds)), true);
        world.announce('Once Round the Crown', time, roundLines(boat, milliseconds, mark, before));
      }
    }
  }

  left(): void {
    this.run = undefined;
  }

  get isRunning(): boolean {
    return this.run !== undefined;
  }

  /** The goal line while a run is on. */
  get goal(): string | undefined {
    const { run } = this;
    if (!run) return undefined;
    const { length } = RING.gates;
    const where =
      run.next === length ? 'home, through the first gate' : `gate ${run.next + 1} of ${length}`;
    return `${minutes(this.seconds - run.from, true)}  ${where}`;
  }

  /** Where the marker stands while a run is on: in the next gate. */
  get next(): THREE.Vector3 | undefined {
    if (!this.run) return undefined;
    const { x, z } = gateAt(RING, this.run.next);
    return this.target.set(x, 3, z);
  }

  /** Where a quest that asks for a round leads to: before the first gate. */
  start(): { x: number; z: number; reach: number } {
    const { x, z, ux, uz } = gateAt(RING, 0);
    return { x: x + uz * 8, z: z - ux * 8, reach: 14 };
  }

  update(
    seconds: number,
    player: { x: number; z: number },
    own: { kind: Boat['id']; at: { x: number; z: number; facing: number } } | undefined,
  ): void {
    this.seconds = seconds;
    this.boat = own?.kind;
    if (this.run && seconds - this.run.from > RING.most) this.run = undefined;
    const near = Math.hypot(player.x - RING.x, player.z - RING.z) < NEAR;
    this.group.visible = near && this.built === 'shown';
    if (!near) return;
    if (this.built === 'no') this.build();
    const now = Math.floor(seconds * STEPS) / STEPS;
    this.buoys.forEach(({ thing, x, z }, i) => {
      thing.position.y = waveHeight(x, z, now);
      thing.rotation.z = Math.sin(now * 1.3 + i) * 0.09;
      const isNext = this.run !== undefined && this.run.next % RING.gates.length === i >> 1;
      const light = thing.children[0];
      if (light) light.visible = isNext && Math.floor(seconds * 3) % 2 === 0;
    });
    const { run, last } = this;
    if (run && own) {
      run.tracker ??= new Tracker(own.kind);
      run.tracker.add(seconds - run.from, own.at);
    }
    const at = run && last && trackAt(last, seconds - run.from);
    this.ghost.show(last?.boat ?? '', at, at ? waveHeight(at.x, at.z, seconds) : 0);
  }

  private build(): void {
    const { models } = this.world;
    if (!models.ready('ring-buoy') || !models.ready('ring-light')) return;
    this.built = 'made';
    RING.gates.forEach((_, gate) => {
      const { inner, outer } = gateAt(RING, gate);
      [inner, outer].forEach(({ x, z }, side) => {
        const thing = new THREE.Group();
        thing.add(models.spawn('ring-light'), models.spawn('ring-buoy', side));
        thing.position.set(x, 0, z);
        this.buoys.push({ thing, x, z });
        this.group.add(thing);
      });
    });
    this.world.prepare(this.group).then(() => {
      this.built = 'shown';
    });
  }

  /** The two buoys of a gate are pleased. */
  private greet(gate: number): void {
    this.world.play('archSung', { note: gate % 3 });
    const { inner, outer } = gateAt(RING, gate);
    for (const { x, z } of [inner, outer]) {
      for (let i = 0; i < 6; i++) {
        this.world.sparks.add({
          x,
          y: 1.4 + i * 0.5,
          z,
          vy: 1.6,
          life: 0.7,
          delay: i * 0.05,
          ramp: this.ramp,
          shapes: ['star', 'plus', 'dot'],
        });
      }
    }
  }
}
