import { ARCHES, SEA, type Weather } from '@fishly/content';
import { type CourseMessage, courseTime, hummingArch, type Pose } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect, EffectOptions } from '../audio/recipes';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { waveHeight } from '../water/waves';
import { GhostBoat, readTrack, type Track, Tracker, trackAt } from './GhostBoat';
import { finishLines, gateLine } from './slate';

const PACK = 'islet-whistling-arches';
const PLACE = SEA.places.find(({ id }) => id === ARCHES.place) ?? { x: 0, z: 0, radius: 0 };
/** The foot of the vane's arm, round the middle of the place, and how high it turns. */
const VANE = { x: -10.6, y: 3.9, z: 0.2 };
/** Nearer than this to the place, it is all kept going. */
const NEAR = 90;
/** Seconds from one hum to the next, at least and at most. It is a gust, never a drone. */
const HUM_EVERY = [5, 9] as const;
/** Seconds a gust blows through the arch, and from one streak of it to the next. */
const GUST = 2.4;
const STREAK_EVERY = 0.09;
/** The vane turns by whole steps of this, in radians, so many a second. */
const VANE_STEP = Math.PI / 16;
const VANE_STEPS = 10;

export interface ArchesWorld {
  models: ModelLibrary;
  sparks: Sparks;
  ripple(x: number, z: number): void;
  playAt(effect: Effect, x: number, z: number, options?: EffectOptions): void;
  play(effect: Effect, options?: EffectOptions): void;
  say(words: string): void;
  announce(heading: string, title: string, lines: readonly string[]): void;
  /** Where the last run is kept for the next visit. */
  kept: { read(): string | null; write(track: string): void };
}

/** The player's own boat while they are at its helm. */
export interface OwnBoat {
  kind: string;
  at: Pose;
}

/**
 * The Whistling Arches as this page shows them: which one the wind is playing,
 * and the player's own run through all three, beside their last. The room
 * times the run and says how it went.
 */
export class ArchesShow {
  readonly group = new THREE.Group();
  /** The player's best times by boat, in milliseconds. */
  bests: Readonly<Record<string, number>> = {};
  private arm: THREE.Object3D | undefined;
  private readonly ghost: GhostBoat;
  /** The run under way: the gate it goes to next, and when it began, in page seconds. */
  private run: { next: number; from: number; tracker?: Tracker } | undefined;
  private last: Track | undefined;
  private readonly target = new THREE.Vector3();
  private readonly ramp = [
    new THREE.Color(PALETTE.sparkWhite),
    new THREE.Color(PALETTE.ice),
    new THREE.Color(PALETTE.fishSilver),
  ];
  private seconds = 0;
  private nextHum = 0;
  private gustUntil = 0;
  private nextStreak = 0;
  private vane = 0;
  private vaneAt = 0;

  constructor(private readonly world: ArchesWorld) {
    this.group.name = 'arches';
    this.ghost = new GhostBoat(world.models);
    this.group.add(this.ghost.group);
    this.last = readTrack(world.kept.read());
  }

  /** The room has something to say of the course. */
  hear(message: CourseMessage): void {
    const { world, seconds } = this;
    switch (message.type) {
      case 'bests':
        this.bests = message.bests;
        break;
      case 'gate': {
        const { gate, milliseconds } = message;
        const from = seconds - milliseconds / 1000;
        this.run =
          gate === 0 || !this.run ? { next: gate + 1, from } : { ...this.run, next: gate + 1 };
        this.sing(gate);
        break;
      }
      case 'off':
        this.run = undefined;
        break;
      case 'finished': {
        const { boat, milliseconds, mark, before } = message;
        this.sing(ARCHES.course.length - 1);
        world.play('courseDone');
        const track = this.run?.tracker?.track;
        this.run = undefined;
        if (track) {
          this.last = track;
          world.kept.write(JSON.stringify(track));
        }
        if (before === undefined || milliseconds < before) {
          this.bests = { ...this.bests, [boat]: milliseconds };
        }
        world.announce(
          'The Whistling Arches',
          `${courseTime(milliseconds)} seconds`,
          finishLines(boat, milliseconds, mark, before),
        );
        break;
      }
    }
  }

  /** The connection is gone, and any run with it. */
  left(): void {
    this.run = undefined;
  }

  get isRunning(): boolean {
    return this.run !== undefined;
  }

  /** The goal line while a run is on. */
  get goal(): string | undefined {
    return this.run && gateLine(this.run.next, this.seconds - this.run.from);
  }

  /** Where the marker stands while a run is on: in the next arch. */
  get next(): THREE.Vector3 | undefined {
    const gate = this.run && ARCHES.course[this.run.next];
    const arch = gate && ARCHES.arches[gate.arch];
    return arch && this.target.set((arch.left + arch.right) / 2, 3, arch.z);
  }

  update(
    seconds: number,
    player: { x: number; z: number },
    sky: { weather: Weather; hour: number },
    own: OwnBoat | undefined,
  ): void {
    this.seconds = seconds;
    if (this.run && seconds - this.run.from > ARCHES.most) this.run = undefined;
    const near = Math.hypot(player.x - PLACE.x, player.z - PLACE.z) < NEAR;
    this.group.visible = near;
    if (!near) return;
    this.writeDown(seconds, own);
    this.sailLast(seconds);
    const hums = hummingArch(ARCHES, sky.weather, sky.hour);
    this.turnVane(seconds, hums);
    this.blow(seconds, hums);
  }

  /** The run, written down as it goes, for the pale boat of the next one. */
  private writeDown(seconds: number, own: OwnBoat | undefined): void {
    const { run } = this;
    if (!run || !own) return;
    run.tracker ??= new Tracker(own.kind);
    run.tracker.add(seconds - run.from, own.at);
  }

  private sailLast(seconds: number): void {
    const { run, last } = this;
    const at = run && last && trackAt(last, seconds - run.from);
    this.ghost.show(last?.boat ?? '', at, at ? waveHeight(at.x, at.z, seconds) : 0);
  }

  /** The brass fish swims towards the arch that hums, round by whole steps. */
  private turnVane(seconds: number, hums: number): void {
    if (!this.arm) {
      if (!this.world.models.holds(PACK)) return;
      this.arm = this.world.models.spawn('arch-vane-arm');
      this.arm.position.set(PLACE.x + VANE.x, VANE.y, PLACE.z + VANE.z);
      this.group.add(this.arm);
    }
    const arch = ARCHES.arches[hums];
    if (!arch || seconds < this.vaneAt) return;
    this.vaneAt = seconds + 1 / VANE_STEPS;
    const x = (arch.left + arch.right) / 2 - (PLACE.x + VANE.x);
    const wanted = Math.round(Math.atan2(x, arch.z - (PLACE.z + VANE.z)) / VANE_STEP);
    const full = Math.round((Math.PI * 2) / VANE_STEP);
    const off = ((((wanted - this.vane) % full) + full * 1.5) % full) - full / 2;
    // In a gust it cannot keep quite still.
    const shake = off === 0 && seconds < this.gustUntil ? (Math.random() < 0.3 ? 1 : 0) : 0;
    this.vane += Math.sign(off);
    this.arm.rotation.y = (this.vane + shake) * VANE_STEP;
  }

  /** The wind plays the arch: a hum, streaks of air through it, and rings on the water under it. */
  private blow(seconds: number, hums: number): void {
    const arch = ARCHES.arches[hums];
    if (!arch) return;
    const wide = arch.right - arch.left;
    if (seconds >= this.nextHum) {
      const [least, most] = HUM_EVERY;
      this.nextHum = seconds + least + Math.random() * (most - least);
      this.gustUntil = seconds + GUST;
      this.world.playAt('archHum', (arch.left + arch.right) / 2, arch.z, { note: hums });
    }
    if (seconds >= this.gustUntil || seconds < this.nextStreak) return;
    this.nextStreak = seconds + STREAK_EVERY;
    const x = arch.left + (0.1 + Math.random() * 0.8) * wide;
    const y = 1 + Math.random() * (arch.clear - 2.5);
    this.world.sparks.add({
      x,
      y,
      z: arch.z - 4,
      vx: 0.6,
      vz: 9,
      life: 0.9,
      ramp: this.ramp,
      shapes: ['dot', 'pair', 'dot'],
    });
    if (Math.random() < 0.35)
      this.world.ripple(x, arch.z + (Math.random() - 0.5) * ARCHES.under * 2);
  }

  private sing(gate: number): void {
    const { arch: index } = ARCHES.course[gate] ?? { arch: 0 };
    const arch = ARCHES.arches[index];
    if (!arch) return;
    this.world.play('archSung', { note: index });
    for (const x of [arch.left + 0.6, arch.right - 0.6]) {
      for (let i = 0; i < 5; i++) {
        this.world.sparks.add({
          x,
          y: 0.6 + i * 1.5,
          z: arch.z,
          vy: 1.4,
          life: 0.7,
          delay: i * 0.05,
          ramp: this.ramp,
          shapes: ['star', 'plus', 'dot'],
        });
      }
    }
  }
}
