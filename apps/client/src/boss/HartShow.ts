import { ORROWEN } from '@fishly/content';
import {
  type BossMessage,
  comesBy,
  isHitOnIce,
  isWater,
  type Mark,
  onFloor,
  sawsAt,
  stepsOnIce,
  wayDown,
  whyNotSaw,
} from '@fishly/shared';
import { abs, fract, max, mix, step, uniform, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { BossEffect } from '../audio/bossRecipes';
import { bayerThreshold } from '../effects/dither';
import type { PlaceLook } from '../fen/look';
import { reachShare } from '../frostspire/look';
import { PALETTE, type Paint } from '../models/palette';
import { glows } from '../render/glow';
import { type BossFrame, type BossHooks, BossShow, type MarkSounds } from './BossShow';
import { ENDS, HART_PACK, Hart } from './Hart';
import { HartFloor } from './HartFloor';
import { HartUnder } from './HartUnder';
import { HART_ART } from './hartArt';
import { IceMarks } from './IceMarks';
import { strip } from './Marks';
import { ease } from './spine';
import type { BossView, SerpentMood } from './view';

type Scalar = THREE.UniformNode<'float', number>;

const { arena, hole } = ORROWEN;
/** Metres from the lake within which any of it is drawn, and at which its models are sent for. */
const NEAR = 75;
/** The phase in which it stands up through the middle, and the seconds into the break before it when it does. */
const STANDS = 2;
const STANDS_AFTER = 4.1;
/** In the entrance: when its antlers come through the middle, are up, and go down again. */
const RISES = { from: 3.4, up: 4.4, down: 8.2, gone: 9.4 } as const;
/** Milliseconds from a win until the fish that comes with it is shown: after it has gone, and the day is back. */
export const FAWN_CARD_MS = (ENDS.gone + 4) * 1000;
/** Seconds its antlers stand where it burst up. */
const BURST = 1.7;
const TINES_SECONDS = 1.1;
/** The hour of the sky over the fight; and at the end, as it bows in the dark, and as it goes. */
const EVENING = 20.4;
const LAST = 23;
const DAWN = 24 + 6.7;

const SOUNDS: MarkSounds = {
  circle: { warns: 'hartGroans', before: 1.3, lands: 'hartTines' },
  burst: { warns: 'hartDraws', before: 1.7, lands: 'hartBursts' },
  lane: { warns: 'hartRuns', before: 1.3, lands: 'hartPasses' },
  lunge: { warns: 'hartDraws', before: 1.7, lands: 'hartBursts' },
  plate: { warns: 'hartGroans', before: 1.6, lands: 'hartPlate' },
};
/** What stands in for the sounds that every boss has. */
const VOICES: Partial<Record<BossEffect, BossEffect>> = {
  bossCalled: 'hartCalled',
  bossRises: 'hartRises',
  bossVoice: 'hartVoice',
  bossLoose: 'hartLoose',
  bossCrack: 'hartPasses',
  bossShatter: 'hartBreaks',
  bossWon: 'hartBows',
  bossSinks: 'hartSinks',
};

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const ICE = ramp('sparkWhite', 'iceSheet', 'iceBlue', 'iceDeep');
const GOLD = ramp('sparkWhite', 'lantern', 'sunGold', 'brass');
const LIGHTS = ramp('sparkWhite', 'poolMint', 'marrowGlow', 'finViolet');

/**
 * Orrowen as a page shows it. For two of its three phases it is a shape and a
 * light under the floor, and what is seen of it above is its antlers; in the
 * last it stands up through the middle. The floor is the room's: this keeps
 * the player's feet off what is gone, and turns the one button into a saw where
 * a hole is wanted.
 */
export class HartShow extends BossShow {
  readonly hart: Hart;
  readonly under: HartUnder;
  readonly floor: HartFloor;
  readonly marks: IceMarks;
  /** The snow over whatever it swims under, as this page has rubbed it clear; nothing keeps it but the room. */
  private readonly look: THREE.Mesh;
  private readonly looks = { long: uniform(1), seconds: uniform(0) };
  private readonly tines: { model: THREE.Group; at: number }[] = [];
  private eyes: { on: string; until: number } | undefined;
  private seen: { until: number; x: number; z: number; own: boolean } | undefined;
  private sawing: { until: number } | undefined;
  /** A hole of the player's own is through: their line goes down it by itself. */
  private throwsSoon = false;
  private runs: { x: number; z: number; until: number } | undefined;
  private crown: { x: number; z: number; at: number; turn: number } | undefined;
  private player = { x: 0, z: 0, facing: 0 };
  private hung = false;
  private near = false;
  private due = { sparks: 0, saw: 0, trail: 0 };
  private readonly lit = new THREE.Vector3();

  constructor(hooks: BossHooks, seen: THREE.Node<'float'>) {
    const own = (effect: BossEffect): BossEffect => VOICES[effect] ?? effect;
    super(
      {
        ...hooks,
        play: (effect) => hooks.play(own(effect)),
        playAt: (effect, x, z) => hooks.playAt(own(effect), x, z),
      },
      ORROWEN,
      HART_ART,
      {
        where: 'under the Rime Lake at Frostspire Reach',
        waits: 'Nothing bites. A light is on its way up.',
        out: 'Your last flame is out. The cold takes you for a moment.',
        woke: 'You wake by a brazier on the bank, with your flames lit. It is still there.',
        loose: 'The line runs out! Get out of the marks.',
        beaten: 'It bowed',
        gone: 'The light went home',
      },
      SOUNDS,
    );
    this.hart = new Hart(hooks.models);
    this.under = new HartUnder(seen);
    this.floor = new HartFloor(hooks.models, {
      splash: hooks.splash,
      spray: (x, z, count, speed, gold) => this.spray(x, z, count, speed, gold ? GOLD : ICE),
    });
    this.marks = new IceMarks(this.landed);
    this.look = new THREE.Mesh(strip(0.42, 0, 1), gazePaint(this.looks));
    this.look.visible = false;
    this.look.renderOrder = 4;
    this.look.frustumCulled = false;
    this.group.name = 'orrowen';
    this.group.add(
      this.under.group,
      this.floor.group,
      this.marks.group,
      this.hart.group,
      this.look,
    );
  }

  // -------------------------------------------------------------- what the room says

  override receive(message: BossMessage): void {
    switch (message.type) {
      case 'floor': {
        const { heart, holes, trees, out } = message;
        // It is seen to bow before the ice closes over where it stood.
        const stays = this.mood === 'won' || (this.mood !== 'asleep' && out.length === 0);
        const kept = stays && this.floor.floor.out.includes(0) ? [0] : out;
        this.floor.hear({ heart, holes, trees, out: kept }, this.now);
        if (this.sawing && this.isWayDown()) {
          this.sawing = undefined;
          this.throwsSoon = true;
        }
        return;
      }
      case 'marks':
        for (const mark of message.marks) {
          if (mark.kind === 'plate' && mark.plate !== undefined) {
            this.floor.cracks(mark.plate, this.now, mark.lands);
          }
        }
        break;
      case 'eyes':
        this.eyes = { on: message.on, until: this.now + message.seconds };
        this.hooks.playAt('hartVoice', this.under.at.x, this.under.at.y);
        if (message.on === this.ownId) {
          this.hooks.say(
            this.phase === 1 ? 'It has seen you. Put a tree between you!' : 'It has seen you!',
            2,
          );
        }
        return;
      case 'saws': {
        const own = message.by === this.ownId;
        this.seen = { until: this.now + message.seconds, x: message.x, z: message.z, own };
        return;
      }
      case 'lifted':
        this.hooks.splash(this.player.x, this.player.z, 16, 1.6);
        this.hooks.say('You are fished out on to whole ice.', 2.5);
        return;
    }
    super.receive(message);
  }
  private ownId: string | undefined;

  override clear(): void {
    super.clear();
    this.floor.clear();
    this.hart.unhang();
    this.eyes = undefined;
    this.sawing = undefined;
    this.throwsSoon = false;
    this.crown = undefined;
  }

  // -------------------------------------------------------------- what the page asks

  headAt(out: THREE.Vector3): THREE.Vector3 {
    if (this.stands) return this.hart.headAt(out);
    const way = wayDown(ORROWEN, this.floor.floor, this.player) ?? {
      x: this.under.at.x,
      z: this.under.at.y,
    };
    return out.set(way.x, arena.y + 0.1, way.z);
  }

  /** Whether the player's feet are held: a line is out, they lie where they fell, or they saw. */
  override get isHeld(): boolean {
    return super.isHeld || (this.sawing !== undefined && this.now < this.sawing.until);
  }

  /** Keeps feet out of the water and off the trees. */
  steps(from: { x: number; z: number }, to: { x: number; z: number }): { x: number; z: number } {
    if (this.mood === 'asleep' || !this.near) return to;
    return stepsOnIce(ORROWEN, this.floor.floor, from, to);
  }

  /** Whether the picture has to be a wide one: from its entrance until it has gone, for whoever is in the fight. */
  get isGrand(): boolean {
    return this.isFighting && this.mood !== 'called';
  }

  /**
   * The hour that the sky shows over the fight, whatever the clock says: evening
   * comes with it, so that its light is what one sees by, and day comes back as it goes.
   */
  skyHour(real: number): number | undefined {
    if (this.lean < 0.01) return undefined;
    const off = ((this.evening - real + 36) % 24) - 12;
    return (real + off * ease(this.lean) + 24) % 24;
  }

  /** At the end it gets dark, so that everybody's lamps are what one sees by, and then the day breaks. */
  private get evening(): number {
    if (this.mood !== 'won') return EVENING;
    const since = this.now - this.moodAt;
    const night = EVENING + (LAST - EVENING) * ease(since / ENDS.bows);
    return night + (DAWN - LAST) * ease((since - ENDS.rises) / (ENDS.gone - ENDS.rises + 1));
  }

  /** Whether its light warms the lake and the road to it. */
  get warms(): boolean {
    return this.mood !== 'asleep';
  }

  private get stands(): boolean {
    if (this.phase < STANDS) return false;
    const { mood } = this;
    if (mood === 'shatter') return this.now - this.moodAt > STANDS_AFTER;
    return mood !== 'asleep' && mood !== 'called' && mood !== 'entrance';
  }

  private isWayDown(): boolean {
    return wayDown(ORROWEN, this.floor.floor, this.player) !== undefined;
  }

  protected override instead(): boolean {
    if (this.isWayDown()) return false;
    if (this.sawing) return true;
    const { floor } = this.floor;
    // The way they look, or as near to it as there is room for a hole.
    for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) {
      const facing = this.player.facing + turn;
      if (whyNotSaw(ORROWEN, floor, sawsAt(ORROWEN, this.player, facing))) continue;
      this.sawing = { until: this.now + hole.seconds + 0.35 };
      this.hooks.ask({ type: 'saw', facing });
      return true;
    }
    const tree = whyNotSaw(ORROWEN, floor, sawsAt(ORROWEN, this.player, this.player.facing));
    this.hooks.say(
      tree === 'tree'
        ? 'The ice is too thick by its trees. Step away from them.'
        : 'Its light lies farther off. Go to it, and saw there.',
      2,
    );
    return true;
  }

  protected override get hint(): string {
    if (this.isWayDown()) return 'Throw your line at it!';
    if (this.sawing) return 'Sawing.';
    const { heart } = this.floor.floor;
    const away = Math.hypot(heart.x - this.player.x, heart.z - this.player.z);
    return away > hole.holds - hole.ahead
      ? 'Go to where its light lies still.'
      : 'Press to saw a hole here.';
  }

  protected override get endsAfter(): number {
    return ENDS.gone - 1.5;
  }

  protected meter({ x, z }: THREE.Vector3): string | undefined {
    return reachShare(x, z) > 0.9 ? 'Light under the ice' : undefined;
  }

  override tint(look: PlaceLook): PlaceLook {
    const { lean } = this;
    if (lean < 0.01) return look;
    // Hushed and blue under the glass, violet in the wood, green in the thaw; and the day at its end is its own.
    const out = { ...look } as unknown as Record<string, number | number[]>;
    LOOKS.forEach((to, i) => {
      const share = lean * (this.shares[i] ?? 0);
      if (share < 0.01) return;
      for (const [key, value] of Object.entries(to) as [string, number | number[]][]) {
        const from = look[key as keyof PlaceLook] as unknown as number | number[];
        const so = out[key];
        out[key] =
          typeof value === 'number'
            ? (so as number) + (value - (from as number)) * share
            : value.map(
                (part, k) =>
                  ((so as number[])[k] ?? 0) + (part - ((from as number[])[k] ?? 0)) * share,
              );
      }
    });
    return out as unknown as PlaceLook;
  }
  /** How much of each phase's look there is: one goes over into the next. */
  private readonly shares: number[] = LOOKS.map((_, i) => (i === 0 ? 1 : 0));
  private turnLooks(since: number, delta: number): void {
    const isEnd = this.mood === 'won' && since > ENDS.rises;
    this.shares.forEach((share, i) => {
      const aim = !isEnd && i === Math.min(this.phase, LOOKS.length - 1) ? 1 : 0;
      this.shares[i] = share + (aim - share) * Math.min(1, delta * (isEnd ? 0.8 : 2));
    });
  }

  protected override heart(out: THREE.Vector3): THREE.Vector3 {
    if (this.stands) return out.set(arena.x, 3.4, arena.z);
    return out.set(this.under.at.x, 0.4, this.under.at.y);
  }

  /** Along the cage of the ribs, from one end or the other, so that none of them stands before the floor. */
  protected override ahead({ x, z }: { x: number; z: number }): { x: number; z: number } {
    const side = x + z < 0 ? -1 : 1;
    return { x: side, z: side };
  }

  protected override shakes({ kind }: Mark): number {
    return kind === 'burst' || kind === 'lunge' ? 3 : kind === 'plate' || kind === 'lane' ? 2 : 1;
  }

  // -------------------------------------------------------------- what is seen of its blows

  protected override struckGround(mark: Mark): void {
    const { x, z } = mark;
    switch (mark.kind) {
      case 'circle':
        if (!mark.grows) this.stab(x, z);
        this.spray(x, z, 12, 3, ICE);
        break;
      case 'burst':
        this.crown = { x, z, at: this.now, turn: mark.id };
        this.floor.throwUp(x, z, 14, 6);
        this.spray(x, z, 34, 6, ICE);
        break;
      case 'lunge': {
        const { long = arena.radius, angle } = mark;
        for (let out = 5; out < long; out += 1.7) {
          const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
          this.floor.throwUp(x + sin * out, z + cos * out, 3, 4);
          this.spray(x + sin * out, z + cos * out, 8, 4, ICE);
        }
        break;
      }
      case 'lane': {
        const { long = arena.radius, angle } = mark;
        const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
        for (let out = this.stands ? 4 : 1; out < long; out += 1.5) {
          this.spray(x + sin * out, z + cos * out, 5, 2.6, ICE);
        }
        if (!this.stands) {
          this.runs = { x: x + sin * long, z: z + cos * long, until: this.now + 1.1 };
        }
        break;
      }
    }
  }

  private stab(x: number, z: number): void {
    if (!this.hooks.models.holds(HART_PACK)) return;
    let free = this.tines.find(({ model }) => !model.visible);
    if (!free) {
      if (this.tines.length >= 14) [free] = this.tines;
      else {
        const model = this.hooks.models.spawn('orrowen-tines', this.tines.length % 2);
        free = { model: this.floor.lit(model), at: 0 };
        this.tines.push(free);
        this.group.add(free.model);
      }
    }
    if (!free) return;
    free.at = this.now;
    free.model.visible = true;
    free.model.position.set(x, arena.y, z);
    free.model.rotation.y = x * 3 + z;
  }

  private spray(x: number, z: number, count: number, speed: number, colours: THREE.Color[]): void {
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996 + x;
      const fast = speed * (0.4 + ((i * 7) % 10) / 14);
      this.hooks.spark({
        x: x + Math.sin(angle) * 0.4,
        y: arena.y + 0.15,
        z: z + Math.cos(angle) * 0.4,
        vx: Math.sin(angle) * fast * 0.7,
        vy: 1 + fast * 0.8,
        vz: Math.cos(angle) * fast * 0.7,
        gravity: 7,
        life: 0.6 + (i % 5) * 0.11,
        ramp: colours,
        shapes: i % 3 ? ['plus', 'dot', 'dot'] : ['star', 'plus', 'dot'],
      });
    }
  }

  protected override halfWay(): void {
    const { x, z } =
      this.under.at.length() > 0 ? { x: this.under.at.x, z: this.under.at.y } : arena;
    this.spray(x, z, 16, 4, GOLD);
  }

  protected override turned(_was: SerpentMood, mood: SerpentMood): void {
    if (mood === 'asleep') this.floor.clear();
    if (mood === 'entrance') {
      const { x, z } = comesBy(ORROWEN, 0);
      this.under.put(x, z);
    }
    if (mood !== 'line') this.sawing = undefined;
    if (mood !== 'won') this.hung = false;
  }

  // -------------------------------------------------------------- every frame

  protected draw(frame: BossFrame, since: number): void {
    const { now, delta, player, calm, facing, camera } = frame;
    const { view, mood } = this;
    this.ownId = frame.ownId;
    this.player = { x: player.x, z: player.z, facing };
    this.near = Math.hypot(player.x - arena.x, player.z - arena.z) < NEAR;
    this.group.visible = this.near;
    if (!this.near) return;
    this.hart.prepare();
    const awake = mood !== 'asleep';
    camera.getWorldDirection(this.spot);
    const flat = Math.hypot(this.spot.x, this.spot.z) || 1;
    this.floor.behind.value.set(this.spot.x / flat, this.spot.z / flat);
    this.floor.update(now, delta, awake && mood !== 'called');
    this.turnLooks(since, delta);
    this.swim(since, delta, now, view);

    const strike = mood === 'loose' ? this.marks.next(now) : undefined;
    if (this.crown && now - this.crown.at > BURST) this.crown = undefined;
    this.hart.glow.value = calm ? 1 : 1 + Math.max(0, 0.9 - since) * (mood === 'shatter' ? 1 : 0);
    this.hart.update(
      {
        mood,
        since,
        stands: this.stands,
        facing: view?.facing ?? Math.PI / 4,
        turn: view?.turn ?? 0,
        pull: mood === 'line' ? this.line.pull(now) : undefined,
        strike,
        crown: this.crownNow(since, now),
      },
      now,
      delta,
      calm,
    );
    this.stabs(now);
    this.gaze(frame);
    this.saws(now);
    this.sheds(now, since);
    this.close(frame, since);
    if (this.throwsSoon && this.mood === 'line' && this.isFighting) {
      this.throwsSoon = false;
      this.press();
    }
    if (this.sawing && now > this.sawing.until) this.sawing = undefined;
  }

  /** Under the floor: where the light goes now, and how much of it is seen. */
  private swim(since: number, delta: number, now: number, view: BossView | undefined): void {
    const { mood, floor } = this;
    const { heart } = floor.floor;
    const ring = (radius: number, pace: number) => ({
      x: arena.x + Math.sin(now * pace) * radius,
      z: arena.z + Math.cos(now * pace) * radius,
    });
    let to: { x: number; z: number } = heart;
    let light = 1;
    let shape = 1;
    let fast: number | undefined;
    if (mood === 'asleep') {
      // Long before it comes, the more light has fallen on the ice the more is seen of its own.
      to = arena;
      const stir = view?.stir ?? 0;
      light = stir > 0 ? 0.25 + stir * 0.45 : 0;
      shape = 0;
    } else if (mood === 'called') {
      to = ring(7.5, 0.3);
      light = Math.min(0.95, 0.5 + since / 400);
    } else if (mood === 'entrance') {
      to = comesBy(ORROWEN, since);
      fast = 24;
      if (since > RISES.from && since < RISES.gone) shape = 0;
    } else if (this.stands) {
      to = arena;
      light = 0;
      shape = 0;
      if (mood === 'won' && since > ENDS.rises + 1.5)
        light = Math.max(0, 1.15 - (since - ENDS.rises) / 5);
    } else if (this.runs) {
      to = this.runs;
      fast = 30;
      if (now > this.runs.until) this.runs = undefined;
    } else if (mood === 'shatter') to = ring(4, 0.9);
    else if (this.crown) {
      to = this.crown;
      shape = 0;
    } else if (mood === 'sunk') light = Math.max(0, 1 - since / 7);
    this.under.update(to, { delta, now, light, shape, ...(fast && { fast }) });
    const glows = this.stands
      ? this.hart.lightAt(this.lit)
      : this.lit.set(this.under.at.x, 0, this.under.at.y);
    floor.heart.value.set(glows.x, glows.z);
    const shine = floor.floor.out.length > 0 && !(mood === 'won' && since > ENDS.gone) ? 1 : 0;
    floor.shine.value += (shine - floor.shine.value) * Math.min(1, delta * 2);
  }

  /** Its antlers alone, through the middle as it comes and wherever it bursts up. */
  private crownNow(since: number, now: number) {
    if (this.stands) return undefined;
    if (this.mood === 'entrance') {
      if (since < RISES.from || since > RISES.gone) return undefined;
      const up =
        ease((since - RISES.from) / (RISES.up - RISES.from)) *
        (1 - ease((since - RISES.down) / (RISES.gone - RISES.down)));
      if (since - RISES.from < 0.1 && now > this.due.trail) {
        this.due.trail = now + 1;
        this.floor.throwUp(arena.x, arena.z, 18, 6.5);
        this.spray(arena.x, arena.z, 46, 7, ICE);
        this.hooks.playAt('hartBursts', arena.x, arena.z);
        if (!this.calm && this.inside) this.hooks.feel().shake(3, 0.5);
      }
      // First only the wood of it, and then its whole head, which looks about.
      const more = ease((since - 5) / 1.1) * (1 - ease((since - RISES.down) / 0.8));
      const turn = this.toCamera + Math.sin((since - 5) * 1.5) * 0.42 * more;
      return { x: arena.x, z: arena.z, up: up + more * 0.34, turn, size: 1.3 };
    }
    if (!this.crown) return undefined;
    const t = now - this.crown.at;
    const up = ease(t / 0.16) * (1 - ease((t - BURST + 0.5) / 0.5));
    return {
      ...this.crown,
      turn: this.toCamera + (this.crown.turn % 2 ? 0.3 : -0.3),
      up: up * 0.9,
    };
  }

  /** The way that looks out of the picture. */
  private get toCamera(): number {
    const { x, y } = this.floor.behind.value;
    return Math.atan2(-x, -y);
  }

  private stabs(now: number): void {
    for (const { model, at } of this.tines) {
      if (!model.visible) continue;
      const t = now - at;
      const up = ease(t / 0.09) * (1 - ease((t - TINES_SECONDS + 0.4) / 0.4));
      model.scale.set(1, Math.max(0.02, up), 1);
      if (t > TINES_SECONDS) model.visible = false;
    }
  }

  /** A strip of light on the floor from it to whoever it looks at, which follows them until it runs. */
  private gaze({ now, player, whereIs }: BossFrame): void {
    const { eyes } = this;
    this.look.visible = false;
    if (!eyes || now > eyes.until || this.mood !== 'loose') return;
    const on = eyes.on === this.ownId ? player : whereIs(eyes.on);
    if (!on) return;
    const { x, y: z } = this.under.at;
    const long = Math.hypot(on.x - x, on.z - z);
    this.look.visible = true;
    this.look.position.set(x, arena.y + 0.09, z);
    this.look.rotation.y = Math.atan2(on.x - x, on.z - z);
    this.look.scale.z = Math.max(1, long);
    this.looks.long.value = this.look.scale.z;
    this.looks.seconds.value = now;
  }

  private saws(now: number): void {
    const { seen } = this;
    if (!seen) return;
    if (now > seen.until) {
      this.seen = undefined;
      return;
    }
    if (now < this.due.saw) return;
    this.due.saw = now + 0.16;
    this.hooks.playAt('hartSaw', seen.x, seen.z);
    const around = (1 - (seen.until - now) / hole.seconds) * Math.PI * 2;
    this.spray(
      seen.x + Math.sin(around) * hole.radius,
      seen.z + Math.cos(around) * hole.radius,
      5,
      1.2,
      ICE,
    );
  }

  /** What rises off it: gold from its light, and off the lake the colours that lie over it at night. */
  private sheds(now: number, since: number): void {
    if (now < this.due.sparks || !this.isFighting) return;
    this.due.sparks = now + (this.calm ? 0.3 : 0.09);
    const angle = now * 7.7;
    const wide = 1.4 + ((now * 13) % 1) * 3.2;
    const { x, z } = this.floor.heart.value.x
      ? { x: this.floor.heart.value.x, z: this.floor.heart.value.y }
      : arena;
    const gold = Math.floor(now * 11) % 3 !== 0;
    this.hooks.spark({
      x: x + Math.sin(angle) * wide,
      y: arena.y + (this.stands ? ((now * 5.3) % 1) * 6 : 0.1),
      z: z + Math.cos(angle) * wide,
      vy: this.mood === 'won' ? 2.2 : 1.1,
      gravity: -0.5,
      life: 1.7,
      ramp: gold ? GOLD : LIGHTS,
      shapes: ['star', 'plus', 'dot', 'dot'],
    });
    if (this.mood === 'won' && since > ENDS.lamps && since < ENDS.rises) {
      this.hart.headAt(this.spot);
      this.hooks.spark({
        x: this.spot.x + Math.sin(angle * 1.3) * 4,
        y: this.spot.y + 1 + ((now * 3.7) % 1) * 4,
        z: this.spot.z + Math.cos(angle * 1.3) * 2,
        vy: 0.6,
        life: 1.6,
        ramp: GOLD,
        shapes: ['plus', 'dot', 'dot'],
      });
    }
  }

  /** The end: everybody's lamps go up into its antlers, it bows, and the ice closes behind it. */
  private close({ player, whereIs, ownId }: BossFrame, since: number): void {
    if (this.mood !== 'won') return;
    if (!this.hung) {
      this.hung = true;
      const from: THREE.Vector3[] = [];
      for (const id of this.view?.fighters.keys() ?? []) {
        const at = id === ownId ? player : whereIs(id);
        if (at) from.push(at.clone());
      }
      this.hart.hang(from.length > 0 ? from : [player.clone()]);
    }
    const { floor } = this.floor;
    if (since > ENDS.gone - 1 && floor.out.length > 0) {
      this.floor.hear({ ...floor, out: [] }, this.now);
    }
  }

  /** For tests and stand-ins: whether a spot is about to be struck, or is no floor at all. */
  inDanger(spot: { x: number; z: number }): boolean {
    return (
      this.marks.over((mark) => isHitOnIce(ORROWEN, mark, spot)) ||
      (onFloor(ORROWEN, spot) && isWater(ORROWEN, this.floor.floor, spot))
    );
  }
}

/** Its gaze: a strip of its own light on the floor, with darts that run along it to whoever it looks at. */
function gazePaint({ long, seconds }: { long: Scalar; seconds: Scalar }): THREE.Material {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  material.side = THREE.DoubleSide;
  material.fog = false;
  const across = abs(uv().x).div(0.42);
  const along = uv().y.mul(long);
  const darts = step(fract(along.add(across.mul(0.5)).mul(0.5).sub(seconds.mul(1.9))), 0.34);
  const edge = step(0.72, across);
  const shown = max(edge, darts);
  const gold = new THREE.Color(PALETTE.lantern);
  const colour = mix(vec3(gold.r, gold.g, gold.b), vec3(1, 1, 0.94), darts);
  material.colorNode = colour;
  material.maskNode = max(shown, 0.3).greaterThan(bayerThreshold());
  glows(material, colour.mul(shown).mul(0.4));
  return material;
}

const hex = (value: number): [number, number, number] => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];
const LOOKS: readonly Partial<PlaceLook>[] = [
  {
    light: 0.72,
    ambient: 1.4,
    tint: [0.86, 0.98, 1.12],
    sky: hex(0x6a9ade),
    skyShare: 0.7,
    mist: 0.05,
    shafts: 0,
    lanterns: 1,
  },
  {
    light: 0.7,
    ambient: 1.45,
    tint: [0.95, 0.95, 1.12],
    sky: hex(0x9a98e0),
    skyShare: 0.7,
    mist: 0.04,
    shafts: 0,
    lanterns: 1,
  },
  {
    light: 0.74,
    ambient: 1.45,
    tint: [0.95, 1.04, 1.03],
    sky: hex(0x62d0ae),
    skyShare: 0.62,
    saturation: 1.18,
    mist: 0.03,
    shafts: 0,
    lanterns: 1,
  },
];
