import { type Boat, WEATHERBACK } from '@fishly/content';
import {
  type BossMessage,
  hookAt,
  type Mark,
  onSeaWall,
  onSeaWater,
  type Pose,
  RoomClock,
  type Sailing,
  type Steer,
  type Swim,
  seaAt,
  towed,
  towOf,
  type Waters,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { BossEffect } from '../audio/bossRecipes';
import type { Boats } from '../boats/Boats';
import { PALETTE } from '../models/palette';
import type { CameraRig } from '../render/CameraRig';
import { crownShare } from '../stormcrown/look';
import type { TrapUse } from '../traps/TrapDesk';
import { type BossFrame, type BossHooks, BossShow, type MarkSounds } from './BossShow';
import { RAY_PACK, Ray } from './Ray';
import { RAY_ART } from './rayArt';
import { SeaMarks } from './SeaMarks';
import type { SerpentMood } from './view';

const { arena, tow, bell, forks, foam } = WEATHERBACK;
/** Metres from the middle of its way within which any of it is drawn. */
const NEAR = 190;
/** And within which an arrow shows a boat the way to it. */
const SIGNS = 500;
/** What the bow sees of the water ahead, as a share of the way between them, and at the most on the screen. */
const LEADS = 0.5;
const SQUEEZED = 0.63;
/** The camera turns once it has swum so far off the way up a phone, in radians, for so long. */
const ASIDE = Math.PI / 5;
const ASIDE_SECONDS = 1;

const SOUNDS: MarkSounds = {
  circle: { warns: 'bossWells', before: 1.2, lands: 'bossSpout' },
  point: { warns: 'rayGrinds', before: 1.6, lands: 'rayTooth' },
  bolt: { warns: 'rayCrackles', before: 1.5, lands: 'rayBolt' },
  foam: { warns: 'rayRoars', before: 3, lands: 'bossSpout' },
};
/** What stands in for the sounds that every boss has. */
const VOICES: Partial<Record<BossEffect, BossEffect>> = {
  bossCalled: 'rayCalled',
  bossRises: 'rayRises',
  bossVoice: 'rayVoice',
  bossLoose: 'rayLoose',
  bossShatter: 'rayTurns',
  bossWon: 'rayFlies',
  bossSinks: 'raySinks',
};
const own = (effect: BossEffect): BossEffect => VOICES[effect] ?? effect;

/** How still the Isles are in each of its weathers. */
const STILLS = [1, 0.4, 0.7];

const oneTurn = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

export interface RayHooks extends BossHooks {
  boats: Pick<Boats, 'of' | 'deckAt' | 'wake'>;
  ownId: () => string | undefined;
}

/**
 * The Weatherback as a page shows it. It swims where the room's clock says, so
 * that a boat with a line on it is towed on its own page without waiting for
 * word; the helm only leans. On the wall there are forks and a bell to see to.
 */
export class RayShow extends BossShow {
  readonly ray: Ray;
  readonly marks: SeaMarks;
  /** Where the stick or the keys push, over the sea, up to 1 long. */
  readonly push = { x: 0, z: 0 };

  private readonly clock = new RoomClock();
  private swim: Swim | undefined;
  private tows: readonly { id: string; slot: number }[] = [];
  private readonly ropes = new Map<string, THREE.Mesh>();
  private readonly hemp = new THREE.MeshBasicNodeMaterial({ color: PALETTE.rope });
  private readonly from = new THREE.Vector3();
  private readonly to = new THREE.Vector3();
  /** The boat the player is aboard, and whether they are at its wheel. */
  private boat: BossFrame['boat'];
  private hot: { forks: readonly number[]; until: number } = { forks: [], until: 0 };
  private rungFor = -1;
  /** Where it was when the last line on it was let go, and when. */
  private leaves: { at: Pose; since: number } | undefined;
  private player = new THREE.Vector3();
  private foamed = new Set<number>();
  private readonly led = new THREE.Vector2();
  private asideFor = 0;
  /** How far the storm over the Isles has died down, 0 to 1: it is out, on the back of its beast. */
  stills = 0;

  constructor(private readonly sea: RayHooks) {
    super(
      {
        ...sea,
        play: (effect) => sea.play(own(effect)),
        playAt: (effect, x, z) => sea.playAt(own(effect), x, z),
      },
      WEATHERBACK,
      RAY_ART,
      {
        where: 'off Lee Harbour',
        waits: 'The sea is as flat as a plate. Something is under it.',
        out: 'Your last flame is out. For a moment you lie still.',
        woke: 'You are up again with your flames lit. It is still there.',
        loose: 'It is loose! Keep your bow to the waves.',
        beaten: 'Flown home',
        gone: 'It has better weather elsewhere',
      },
      SOUNDS,
    );
    this.ray = new Ray(sea.models, {
      foam: (x, z) => sea.boats.wake.add(x, z, 0, 0, 0.8, 2.4, 1.8),
    });
    this.marks = new SeaMarks(this.landed);
    this.group.add(this.ray.group, this.ray.light, this.marks.group);
  }

  // -------------------------------------------------------------- where it is

  private pose(now = this.now): Pose | undefined {
    const { leaves } = this;
    if (leaves) {
      // Let go, it hangs there for a moment and then goes slowly on, up and away.
      const gone = Math.max(0, now - leaves.since) * 1.6;
      const { x, z, facing } = leaves.at;
      return { x: x + Math.sin(facing) * gone, z: z + Math.cos(facing) * gone, facing };
    }
    return this.swim && seaAt(WEATHERBACK, this.swim, this.clock.at(now));
  }

  private awayFrom(at: Pose | undefined): number {
    return at ? Math.hypot(at.x - this.player.x, at.z - this.player.z) : 0;
  }

  private slotOf(id: string | undefined): number | undefined {
    return this.tows.find((one) => one.id === id)?.slot;
  }

  private hookOf(slot: number, now: number) {
    const { swim } = this;
    if (!swim) return undefined;
    const { hook } = towOf(WEATHERBACK, slot);
    return hookAt(tow, hook, (at) => seaAt(WEATHERBACK, swim, at), this.clock.at(now));
  }

  /** Where the player's line goes: to their boat's own place on it, or its back. */
  headAt(out: THREE.Vector3): THREE.Vector3 {
    const slot = this.slotOf(this.boat?.id);
    const hook = slot === undefined ? this.pose() : this.hookOf(slot, this.now);
    const { x, z } = hook ?? arena;
    return out.set(x, Math.max(0.3, this.ray.height + 0.6), z);
  }

  protected override takesPart({ boat, onFoot, player }: BossFrame): boolean {
    if (boat) return onSeaWater(WEATHERBACK, player);
    return onFoot && onSeaWall(WEATHERBACK, player);
  }

  protected meter({ x, z }: THREE.Vector3): string | undefined {
    return crownShare(x, z) > 0.4 ? 'The storm dies down:' : undefined;
  }

  protected override get hint(): string {
    if (!this.boat) return 'Throw your line at it!';
    const far = this.awayFrom(this.pose());
    return far > tow.reach ? 'Sail up to it!' : 'Throw your line at it!';
  }

  /** From a boat it has to be near, and somebody has to be at the wheel. */
  protected override instead(): boolean {
    if (!this.boat) return false;
    const far = this.awayFrom(this.pose());
    if (far <= tow.reach) return false;
    this.hooks.say('It is too far off. Sail up to it.', 2);
    return true;
  }

  /** For the arrows at the edge of the picture: which way it is, for whoever is near the Isles. */
  signs(x: number, z: number): { name: string; x: number; z: number; away: number }[] {
    const at = this.mood === 'called' ? arena : this.pose();
    if (!at || !this.awake || this.mood === 'won' || this.mood === 'sunk') return [];
    const away = Math.hypot(at.x - x, at.z - z);
    return away < SIGNS ? [{ name: WEATHERBACK.name, x: at.x, z: at.z, away }] : [];
  }

  protected override shakes({ kind }: Mark): number {
    return kind === 'bolt' || kind === 'point' ? 2 : kind === 'foam' ? 0 : 1;
  }

  protected override struckGround({ kind, x, z }: Mark): void {
    const { hooks, ray, now } = this;
    if (kind === 'point') {
      ray.tooth(x, z, now);
      hooks.splash(x, z, 26, 2.8);
    } else if (kind === 'bolt') {
      ray.bolt(x, 0, z, now);
      hooks.splash(x, z, 16, 2);
    } else if (kind === 'circle') hooks.splash(x, z, 14, 1.8);
  }

  protected override turned(_was: SerpentMood, mood: SerpentMood): void {
    const last = this.pose();
    this.leaves = mood === 'won' && last ? { at: last, since: this.now } : undefined;
    if (mood === 'shatter' || mood === 'entrance' || mood === 'sunk') {
      const at = this.pose();
      if (!at) return;
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        this.hooks.splash(at.x + Math.sin(angle) * 11, at.z + Math.cos(angle) * 8, 10, 2.4);
      }
    }
    if (mood === 'asleep') {
      this.swim = undefined;
      this.tows = [];
    }
  }

  protected override get endsAfter(): number {
    return 9;
  }

  // -------------------------------------------------------------- what the room says

  override receive(message: BossMessage): void {
    switch (message.type) {
      case 'swims':
        this.clock.hear(message.now, this.now);
        this.swim = message.swim;
        return;
      case 'tows':
        this.tows = message.boats;
        return;
      case 'off':
        this.line.letGo();
        this.hooks.bringIn();
        this.hooks.say(
          this.boat ? 'The line has run out. Sail up, and throw again.' : 'Your line came off.',
          3,
        );
        return;
      case 'forks':
        this.hot = { forks: message.hot, until: this.now + message.seconds };
        return;
      case 'caught': {
        const at = forks.at[message.fork];
        this.hot = { ...this.hot, forks: this.hot.forks.filter((one) => one !== message.fork) };
        if (!at) return;
        this.ray.bolt(at[0], arena.wallY + 3.6, at[1], this.now);
        this.sea.playAt('rayBolt', at[0], at[1]);
        if (message.by === this.sea.ownId()) this.hooks.say('Caught! That one hurt it.', 2.5);
        return;
      }
      case 'rung':
        this.sea.playAt('rayRings', bell.x, bell.z);
        if (message.by !== this.sea.ownId() && this.boat) {
          this.hooks.say('The bell! The wave falls lower.', 2);
        }
        return;
      default:
        super.receive(message);
    }
  }

  override clear(): void {
    super.clear();
    this.swim = undefined;
    this.tows = [];
    this.hot = { forks: [], until: 0 };
  }

  // -------------------------------------------------------------- the player's own boat

  /** Whether the wheel answers though a line is out: a towed boat has to be leaned. */
  get steers(): boolean {
    return this.isFighting && !this.isDown && this.boat?.atHelm === true;
  }

  /** Sails the player's own boat while it is towed. Whoever is knocked out at the wheel lies still. */
  sails(boat: Boat, at: Sailing, seconds: number, sea: Waters): Sailing | undefined {
    if (this.isFighting && this.isDown) return { ...at, vx: 0, vz: 0, spin: 0 };
    const slot = this.slotOf(this.sea.ownId());
    if (slot === undefined || this.mood !== 'line') return undefined;
    const hook = this.hookOf(slot, this.now);
    if (!hook) return undefined;
    const { rules } = towOf(WEATHERBACK, slot);
    return towed(rules, boat, at, this.leaning(at, hook), hook, seconds, sea);
  }

  /** The push over the sea, as leaning to one side of the line, or holding back against it. */
  private leaning(at: Pose, hook: { x: number; z: number }): Steer {
    const { x, z } = this.push;
    if (!this.steers || Math.hypot(x, z) < 0.05) return { ahead: 0, turn: 0 };
    const far = Math.max(0.1, Math.hypot(hook.x - at.x, hook.z - at.z));
    const [ux, uz] = [(hook.x - at.x) / far, (hook.z - at.z) / far];
    // To the right of a heading (x, z) is (-z, x).
    const aside = z * ux - x * uz;
    return { ahead: x * ux + z * uz, turn: Math.max(-1, Math.min(1, aside * 1.3)) };
  }

  /** What there is to do on the wall: a fork a bolt comes down by, or the bell before a wave. */
  use(x: number, z: number): TrapUse | undefined {
    if (!this.isFighting || this.isDown || this.boat) return undefined;
    const near = this.hot.until > this.now ? this.hot.forks : [];
    for (const fork of near) {
      const at = forks.at[fork];
      if (!at) continue;
      const away = Math.hypot(at[0] - x, at[1] - z);
      if (away > forks.reach) continue;
      return { label: 'Hold it up', away: -1, use: () => this.work('fork') };
    }
    const wave = this.marks.nextFoam(this.now, arena);
    if (!wave || wave.mark.id === this.rungFor) return undefined;
    if (Math.hypot(bell.x - x, bell.z - z) > bell.reach) return undefined;
    if (wave.left > bell.before) return undefined;
    const use = (): void => {
      this.rungFor = wave.mark.id;
      this.work('ring');
    };
    return { label: 'Ring for the wave', away: -1, use };
  }

  private work(what: 'fork' | 'ring'): void {
    if (this.line.isOut) {
      this.line.letGo();
      this.hooks.bringIn();
    }
    this.hooks.ask({ type: 'work', what });
  }

  // -------------------------------------------------------------- the camera

  /** It goes round: the camera stands between it and the player, and never in the middle of its way. */
  override focus(): void {}

  /** Moves the camera towards it, as far as both stay in the picture. */
  lead(focus: THREE.Vector3, rig: Pick<CameraRig, 'span' | 'yawAngle'>, delta: number): void {
    const at = this.pose();
    const isMet = this.isFighting || (this.mood === 'won' && this.awayFrom(at) < NEAR / 3);
    const { span, yawAngle } = rig;
    const [sin, cos] = [Math.sin(yawAngle), Math.cos(yawAngle)];
    let [right, up] = [0, 0];
    if (at && isMet && this.mood !== 'called') {
      const [dx, dz] = [at.x - this.player.x, at.z - this.player.z];
      const within = (value: number, most: number): number =>
        Math.max(-most, Math.min(most, value * LEADS));
      right = within(dx * cos - dz * sin, span.width * 0.27);
      up = within(-dx * sin - dz * cos, (span.height / SQUEEZED) * 0.16);
    }
    const drawn = Math.min(1, delta * 3);
    this.led.x += (right - this.led.x) * drawn;
    this.led.y += (up - this.led.y) * drawn;
    focus.x += this.led.x * cos - this.led.y * sin;
    focus.z += -this.led.x * sin - this.led.y * cos;
  }

  /** On an upright phone, steps of an eighth to turn the camera by, so that it swims up the picture. */
  turns(yaw: number, delta: number): number {
    const at = this.pose();
    if (!at || this.mood !== 'line' || this.slotOf(this.boat?.id) === undefined) return 0;
    const off = oneTurn(at.facing + Math.PI - yaw);
    this.asideFor = Math.abs(off) > ASIDE ? this.asideFor + delta : 0;
    if (this.asideFor < ASIDE_SECONDS) return 0;
    this.asideFor = 0;
    return Math.round(off / (Math.PI / 4));
  }

  protected override ahead(): { x: number; z: number } {
    const at = this.pose() ?? arena;
    return { x: at.x - this.player.x, z: at.z - this.player.z };
  }

  // -------------------------------------------------------------- every frame

  protected draw(frame: BossFrame, since: number): void {
    const { now, delta, player } = frame;
    this.boat = frame.boat;
    this.player.copy(player);
    const near = Math.hypot(player.x - arena.x, player.z - arena.z) < NEAR;
    const isAwake = this.mood !== 'asleep';
    if (near && isAwake) this.sea.models.fetch(RAY_PACK);
    const at = near && isAwake && this.mood !== 'called' ? this.pose() : undefined;
    this.group.visible = near && isAwake;
    this.ray.update(
      at && {
        at,
        mood: this.mood,
        since,
        phase: this.phase,
        strength: this.strength,
        pull: this.mood === 'line' ? this.line.pull(now) : undefined,
      },
      now,
      delta,
    );
    const still = isAwake ? (this.mood === 'called' ? 1 : (STILLS[this.phase] ?? 1)) : 0;
    this.stills += (still - this.stills) * Math.min(1, delta * 0.6);
    this.meetFoam();
    this.sparkle(now);
    this.drawRopes();
  }

  /** A wave goes over the player's own boat. */
  private meetFoam(): void {
    if (!this.boat || !this.inside) return;
    const next = this.marks.nextFoam(this.now, this.player);
    if (!next || next.left > 0.12 || this.foamed.has(next.mark.id)) return;
    this.foamed.add(next.mark.id);
    const { x, z } = this.player;
    this.hooks.splash(x, z, 26, 2.6);
    this.sea.playAt('bossSpout', x, z);
  }

  /** The forks that a bolt is on its way to. */
  private sparkle(now: number): void {
    if (this.hot.until < now || Math.floor(now * 20) % 2) return;
    for (const fork of this.hot.forks) {
      const at = forks.at[fork];
      if (!at) continue;
      this.hooks.spark({
        x: at[0] + Math.sin(now * 31 + fork) * 0.4,
        y: arena.wallY + 3.7,
        z: at[1] + Math.cos(now * 23) * 0.2,
        vy: 1.4,
        gravity: 3,
        life: 0.5,
        ramp: HOT,
        shapes: ['star', 'plus'],
      });
    }
  }

  /** From the bow of every boat to the place where it holds. */
  private drawRopes(): void {
    for (const [id, mesh] of this.ropes) mesh.visible = this.slotOf(id) !== undefined;
    if (this.mood !== 'line') {
      for (const mesh of this.ropes.values()) mesh.visible = false;
      return;
    }
    for (const { id, slot } of this.tows) {
      const boat = this.sea.boats.of(id);
      const hook = this.hookOf(slot, this.now);
      let mesh = this.ropes.get(id);
      if (!mesh) {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 1), this.hemp);
        mesh.frustumCulled = false;
        this.ropes.set(id, mesh);
        this.group.add(mesh);
      }
      const bow = (boat?.boat.length ?? 0) * 0.42;
      const isAfloat = boat && this.sea.boats.deckAt(id, 0, bow, 0, this.from) !== undefined;
      mesh.visible = isAfloat === true && hook !== undefined;
      if (!mesh.visible || !hook) continue;
      this.from.y += 0.4;
      this.to.set(hook.x, this.ray.height + 0.3, hook.z);
      mesh.position.copy(this.from).add(this.to).multiplyScalar(0.5);
      mesh.lookAt(this.to);
      mesh.scale.z = Math.max(0.01, this.from.distanceTo(this.to));
    }
  }

  /** What the helm has to know: how far off the wave the bow is. */
  protected override get callsOut(): string {
    if (!this.boat?.atHelm || this.mood !== 'loose') return '';
    const next = this.marks.nextFoam(this.now, this.player);
    const at = this.sea.boats.of(this.boat.id)?.at;
    if (!next || !at || next.left > foam.span / foam.speed) return '';
    const off = Math.abs(oneTurn(at.facing - next.mark.angle - Math.PI));
    return off > foam.within * 0.8 ? 'Turn your bow into the wave!' : 'Good. Hold her so!';
  }
}

const HOT = [PALETTE.sparkWhite, PALETTE.lampYellow, PALETTE.crownGold].map(
  (hex) => new THREE.Color(hex),
);
