import { type Boat, CHOIR_ROUND, RING, type RingRules, ROPE_ROUND } from '@fishly/content';
import { type CourseMessage, courseTime, gateAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { GhostBoat, readTrack, type Track, Tracker, trackAt } from '../arches/GhostBoat';
import type { Effect } from '../audio/recipes';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { waveHeight } from '../water/waves';

/** From this much farther out than the gates on, the buoys are there. */
const NEAR = 110;
/** Pictures of a buoy's bobbing a second. */
const STEPS = 12;

/** One of the three rounds: its rules, what its gates are made of and what is said of it. */
export interface Round {
  rules: RingRules;
  /** The two buoys of a gate as two versions of one model, and what blinks on the next. */
  buoy: string;
  light: string;
  title: string;
  starts: string;
}
export const CROWN: Round = {
  rules: RING,
  buoy: 'ring-buoy',
  light: 'ring-light',
  title: 'Once Round the Crown',
  starts: 'The letter is off!',
};
export const BELLS: Round = {
  rules: CHOIR_ROUND,
  buoy: 'bells-buoy',
  light: 'bells-light',
  title: 'Once Round the Bells',
  starts: 'He breathes in!',
};
export const ROPE: Round = {
  rules: ROPE_ROUND,
  buoy: 'rope-buoy',
  light: 'rope-light',
  title: 'Once Round, Please',
  starts: 'He pays it out!',
};

export interface RingWorld {
  round: Round;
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
  rules: RingRules = RING,
): string[] {
  const times = rules.times[boat];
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
 * The round of the crown, of the bells or of the long rope, as this page shows it: eight pairs of buoys, the player's own run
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

  private get rules(): RingRules {
    return this.world.round.rules;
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
        const times = this.boat === undefined ? undefined : this.rules.times[this.boat];
        if (gate === 0 && times) {
          world.say(
            `${world.round.starts} Fair is ${minutes(times.fair)} in this boat, and swift ${minutes(times.swift)}.`,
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
        const lines = roundLines(boat, milliseconds, mark, before, this.rules);
        world.announce(world.round.title, time, lines);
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
    const { length } = this.rules.gates;
    const where =
      run.next === length ? 'home, through the first gate' : `gate ${run.next + 1} of ${length}`;
    return `${minutes(this.seconds - run.from, true)}  ${where}`;
  }

  /** Where the marker stands while a run is on: in the next gate. */
  get next(): THREE.Vector3 | undefined {
    if (!this.run) return undefined;
    const { x, z } = gateAt(this.rules, this.run.next);
    return this.target.set(x, 3, z);
  }

  /** Where a quest that asks for a round leads to: before the first gate. */
  start(): { x: number; z: number; reach: number } {
    const { x, z, ux, uz } = gateAt(this.rules, 0);
    return { x: x + uz * 8, z: z - ux * 8, reach: 14 };
  }

  update(
    seconds: number,
    player: { x: number; z: number },
    own: { kind: Boat['id']; at: { x: number; z: number; facing: number } } | undefined,
  ): void {
    const { rules } = this;
    this.seconds = seconds;
    this.boat = own?.kind;
    if (this.run && seconds - this.run.from > this.rules.most) this.run = undefined;
    const near = Math.hypot(player.x - rules.x, player.z - rules.z) < rules.outer + NEAR;
    this.group.visible = near && this.built === 'shown';
    if (!near) return;
    if (this.built === 'no') this.build();
    const now = Math.floor(seconds * STEPS) / STEPS;
    this.buoys.forEach(({ thing, x, z }, i) => {
      thing.position.y = waveHeight(x, z, now);
      thing.rotation.z = Math.sin(now * 1.3 + i) * 0.09;
      const isNext = this.run !== undefined && this.run.next % this.rules.gates.length === i >> 1;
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
    const { buoy, light } = this.world.round;
    if (!models.ready(buoy) || !models.ready(light)) return;
    this.built = 'made';
    this.rules.gates.forEach((_, gate) => {
      const { inner, outer } = gateAt(this.rules, gate);
      [inner, outer].forEach(({ x, z }, side) => {
        const thing = new THREE.Group();
        thing.add(models.spawn(light), models.spawn(buoy, side));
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
    const { inner, outer } = gateAt(this.rules, gate);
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
