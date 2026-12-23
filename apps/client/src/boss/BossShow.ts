import { type Boss, ITHMERE } from '@fishly/content';
import {
  type BossMessage,
  type BossRecord,
  type BossRequest,
  inLair,
  isStruck,
  type Mark,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { BossEffect } from '../audio/bossRecipes';
import type { Spark } from '../effects/Sparks';
import type { Feel } from '../feel/Feel';
import { countWords } from '../fen/BellCount';
import { fenShare, type PlaceLook } from '../fen/look';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { BossHud, type FlameOver } from './BossHud';
import { BossLine } from './BossLine';
import { Lair } from './Lair';
import { Marks } from './Marks';
import { Serpent, type SerpentMood } from './Serpent';

/** A great boss in the room's shared state. */
export interface BossView {
  mood: SerpentMood;
  since: number;
  left: number;
  stir: number;
  phase: number;
  strength: number;
  facing: number;
  turn: number;
  fighters: Map<string, { flames: number; line: boolean; down: boolean }>;
}

export interface BossHooks {
  models: ModelLibrary;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  spark: (spark: Spark) => void;
  playAt: (effect: BossEffect, x: number, z: number) => void;
  play: (effect: BossEffect) => void;
  feel: () => Feel;
  ask: (request: BossRequest) => void;
  /** The player's rod: throws a line at a spot, brings it in. */
  throwLine: (x: number, z: number) => void;
  bringIn: () => void;
  say: (words: string, seconds?: number) => void;
  /** A line in chat for everybody, and a banner. */
  news: (words: string) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  /** Turns the camera so that something lies up the screen, seen from the player. */
  face: (way: { x: number; z: number }) => void;
  /** Whether the player has a light that every mist lets in. */
  hasLight: () => boolean;
}

export interface BossFrame {
  /** Seconds of the page's clock, and since the last frame as drawn. */
  now: number;
  delta: number;
  player: THREE.Vector3;
  /** On their feet, and connected. */
  onFoot: boolean;
  /** Reel input is down. */
  holding: boolean;
  /** The gate lets the player by. */
  gateOpen: boolean;
  camera: THREE.Camera;
  canvas: HTMLCanvasElement;
  /** CSS pixels: where the panels at the top end, and whether it is a phone. */
  top: number;
  touch: boolean;
  /** Less flashing and shaking. */
  calm: boolean;
  ownId: string | undefined;
  /** Where another player is drawn, if they are here. */
  whereIs: (id: string) => THREE.Vector3 | undefined;
  /** A panel is open over the picture. */
  covered: boolean;
  /** A banner stands where the meter does. */
  bannered: boolean;
}

/** How far over a player's feet their flames stand. */
const OVER_HEAD = 2.3;
/** Metres from the lair within which it is drawn at all. */
const NEAR = 80;
/** Seconds a few words at the start of a phase stay up. */
const WORDS_SECONDS = 5;
/** Seconds before it lands that a mark's own sound begins. */
const WARNS: Partial<Record<Mark['kind'], { sound: BossEffect; before: number }>> = {
  circle: { sound: 'bossWells', before: 1.45 },
  lane: { sound: 'bossCharge', before: 1.15 },
  band: { sound: 'bossReach', before: 1.5 },
  side: { sound: 'bossReach', before: 1.5 },
  grasp: { sound: 'bossReach', before: 1.5 },
  lunge: { sound: 'bossDraws', before: 1.6 },
  tail: { sound: 'bossDraws', before: 1.6 },
};
const LANDS: Record<Mark['kind'], BossEffect> = {
  circle: 'bossSpout',
  lane: 'bossBeam',
  band: 'bossHands',
  side: 'bossHands',
  grasp: 'bossHands',
  lunge: 'bossLunge',
  tail: 'bossLunge',
};
const MOONLIGHT = [PALETTE.moonlight, PALETTE.wisp, PALETTE.finEdge, PALETTE.serpentSheen].map(
  (colour) => new THREE.Color(colour),
);

/**
 * All a page shows of a great boss: the serpent, its lair and its marks, the
 * player's own line on it, and what lies over the picture. The room decides
 * the fight; this draws it and passes on what the player does.
 */
export class BossShow {
  readonly group = new THREE.Group();
  readonly hud = new BossHud();
  readonly serpent: Serpent;
  readonly marks: Marks;
  readonly lair: Lair;
  readonly line: BossLine;
  /** What the player has done against the bosses, for the book and what it earns. */
  records: readonly BossRecord[] = [];

  private readonly boss: Boss = ITHMERE;
  private view: BossView | undefined;
  private mood: SerpentMood = 'asleep';
  private moodAt = 0;
  private phase = 0;
  private cracked = false;
  /** Its strength as the bar lets it fall: a moment behind. */
  private tired = 1;
  private strength = 1;
  private now = 0;
  private saidAt = Number.NEGATIVE_INFINITY;
  private inside = false;
  /** They went in by the gate, and have not come out. */
  private passed = false;
  private turnedFor = -1;
  /** How far the camera has gone over from the player to the lair, 0 to 1. */
  private lean = 0;
  private dimmed = 0;
  private warned = new Set<number>();
  private holding = false;
  private down = false;
  private readonly spot = new THREE.Vector3();
  private readonly overHeads: THREE.Vector3[] = [];
  private nextMote = 0;

  constructor(private readonly hooks: BossHooks) {
    const water = { splash: hooks.splash, ripple: hooks.ripple };
    this.serpent = new Serpent(hooks.models, water);
    this.lair = new Lair(hooks.models, water);
    this.marks = new Marks((mark) => this.landed(mark));
    this.group.name = 'boss';
    this.group.add(this.serpent.group, this.lair.group, this.marks.group);
    const { line } = this.boss;
    this.line = new BossLine(line.recastSeconds, line.stepsPerSecond, hooks.ask, {
      took: () => {
        hooks.play('bossHooked');
        hooks.feel().freeze(0.04);
      },
      snapped: () => {
        hooks.play('bossSnap');
        hooks.bringIn();
      },
      refused: () => hooks.bringIn(),
    });
  }

  // -------------------------------------------------------------- what the page asks

  /** Its id while it is awake, for the gate and the mist. */
  get awake(): string | undefined {
    return this.mood === 'asleep' ? undefined : this.boss.id;
  }

  /** The gate lets the player by: it is awake, or it has gone and they are still inside. */
  get opensGate(): string | undefined {
    return this.awake ?? (this.passed ? this.boss.id : undefined);
  }

  /** The fight is on, and the player in it: the button is for this and not for usual fishing. */
  get isFighting(): boolean {
    return this.inside && this.mood !== 'asleep';
  }

  /** The player's feet stay where they are: a line is out, or they lie knocked out. */
  get isHeld(): boolean {
    return this.down || this.line.isOn;
  }

  get isDown(): boolean {
    return this.down;
  }

  /** Whether the reel input counts here. */
  get isReeling(): boolean {
    return this.line.isOut;
  }

  /** The button went down. */
  press(): void {
    if (!this.isFighting || this.down) return;
    if (this.mood !== 'line') {
      if (this.mood === 'called') this.hooks.say('Nothing bites. The water is turning.');
      return;
    }
    const rests = this.line.rests(this.now);
    if (rests > 0) this.hooks.say(`Tying a new line: ${Math.ceil(rests)}`, 1);
    else if (this.line.throw(this.now)) {
      const { x, z } = this.serpent.headAt(this.spot);
      this.hooks.throwLine(x, z);
    }
  }

  /** What the place looks like while it is awake: less mist, and in the Hollow Mask's turn half the light. */
  tint(look: PlaceLook): PlaceLook {
    const { lean, dimmed } = this;
    if (lean < 0.01 && dimmed < 0.01) return look;
    const dark = 1 - 0.5 * dimmed;
    return {
      ...look,
      mist: look.mist * (1 - lean) + Math.min(look.mist, 0.1) * lean,
      light: look.light * dark,
      ambient: look.ambient * dark,
    };
  }

  /** Moves what the camera follows towards the middle of the basin. `share` is how far it goes. */
  focus(focus: THREE.Vector3, share: number): void {
    const { x, z } = this.boss.arena;
    const by = this.lean * share;
    focus.x += (x - focus.x) * by;
    focus.z += (z - focus.z) * by;
    // It stands tall while it is loose, so the picture goes up with it.
    focus.y += this.lean * 0.8;
  }

  /**
   * How far the picture is raised on a phone: up while a line is out, clear of
   * the bar, and down while it stands tall, clear of what lies at the top.
   */
  get raise(): number {
    return this.lift;
  }
  private lift = 0;

  // -------------------------------------------------------------- what the room says

  receive(message: BossMessage): void {
    switch (message.type) {
      case 'path':
      case 'line':
      case 'fix':
        this.line.receive(message, this.now);
        break;
      case 'marks': {
        this.marks.add(message.marks, this.now);
        const last = message.marks.at(-1);
        if (last) this.hooks.ask({ type: 'seen', id: last.id });
        break;
      }
      case 'struck':
        this.line.receive(message, this.now);
        this.struck(message.flames);
        break;
      case 'wakes':
        this.down = false;
        this.hooks.say('You wake at the shrine with your flames lit. It is still there.', 5);
        this.hooks.play('bossFlame');
        break;
      case 'over':
        this.over(message);
        break;
      case 'records':
        this.records = message.records;
        break;
    }
  }

  private struck(flames: number): void {
    const feel = this.hooks.feel();
    this.hooks.play(flames > 0 ? 'bossStruck' : 'bossDown');
    if (!this.calm) feel.shake(flames > 0 ? 2 : 3, 0.25);
    feel.freeze(0.06);
    if (flames > 0) return;
    this.down = true;
    this.line.letGo();
    this.hooks.bringIn();
    this.hooks.say('Your last flame is out. The dark takes you for a moment.', 5);
  }
  private calm = false;

  private over(message: Extract<BossMessage, { type: 'over' }>): void {
    const { won, helped, coins, xp, shards, hits, coated, unhurt, seconds } = message;
    if (!helped) {
      this.hooks.say(won ? 'It is over. You came too late to help.' : 'It has gone.', 5);
      return;
    }
    const { shard, name, title } = this.boss;
    const lines = [
      ...(shards > 0 ? [`${shards} ${shards === 1 ? shard.name : shard.names}`] : []),
      `${coins.toLocaleString('en-GB')} coins, ${xp.toLocaleString('en-GB')} XP`,
      ...(coated ? ['The next fish you land wears its coat'] : []),
      won ? `${countWords(seconds)}, hit ${hits === 1 ? 'once' : `${hits} times`}` : '',
    ].filter((line) => line !== '');
    if (unhurt) lines.push('Hardly touched!');
    // After the light has gone up.
    const wait = won ? 8600 : 1500;
    setTimeout(
      () =>
        this.hooks.announce(won ? 'Beaten' : `${name} sank`, won ? title : 'It got away', lines),
      wait,
    );
  }

  /** The connection is gone, and the fight with it. */
  clear(): void {
    this.line.letGo();
    this.marks.clear();
    this.down = false;
    this.view = undefined;
    this.mood = 'asleep';
  }

  // -------------------------------------------------------------- every frame

  update(view: BossView | undefined, frame: BossFrame): void {
    const { now, delta, player, calm } = frame;
    this.now = now;
    this.view = view;
    this.calm = calm;
    const { x, z } = this.boss.arena;
    const near = Math.hypot(player.x - x, player.z - z) < NEAR;
    if (view) this.follow(view);
    const within = frame.onFoot && inLair(this.boss, player);
    this.inside = within && this.mood !== 'asleep';
    this.passed = within && (this.passed || this.inside);
    const since = now - this.moodAt;

    this.group.visible = near;
    this.marks.update(now, now, calm);
    if (near) {
      const strike = this.mood === 'loose' ? this.marks.next(now) : undefined;
      this.serpent.update(
        {
          mood: this.mood,
          since,
          phase: this.phase,
          strength: this.strength,
          facing: view?.facing ?? this.boss.arena.way.angle,
          turn: view?.turn ?? 0,
          pull: this.mood === 'line' ? this.line.pull(now) : undefined,
          strike,
        },
        now,
        delta,
        calm,
      );
      this.warn();
    }
    const awake = this.mood !== 'asleep';
    const swirls: Partial<Record<SerpentMood, number>> = { asleep: 0, won: 0, sunk: 0.4 };
    this.lair.update(
      {
        seconds: now,
        now,
        delta,
        stir: view?.stir ?? 0,
        awake,
        open: frame.gateOpen,
        swirl: awake ? (swirls[this.mood] ?? (this.phase === 0 ? 1 : 0.7)) : 0,
      },
      near,
    );

    this.holding = frame.holding && !this.down;
    this.line.update(now, this.holding);
    const drawn = Math.min(1, delta * 1.4);
    this.lean += ((this.isFighting && this.mood !== 'called' ? 1 : 0) - this.lean) * drawn;
    const dark = this.phase === 2 && (this.mood === 'line' || this.mood === 'loose');
    this.dimmed += ((dark && this.inside ? 1 : 0) - this.dimmed) * drawn;
    const lift = this.line.isOn ? 0.07 : this.isFighting && this.mood !== 'line' ? -0.075 : 0;
    this.lift += (lift - this.lift) * drawn;
    this.tired += (this.strength - this.tired) * Math.min(1, delta * 1.8);
    if (this.mood === 'won' && since > 5 && since < 11) this.motes(delta);

    // Up the screen from the player as each turn on the line begins, and never while it strikes.
    const wants = this.inside && (this.mood === 'entrance' || this.mood === 'line');
    if (wants && this.turnedFor !== (view?.turn ?? 0)) {
      this.turnedFor = view?.turn ?? 0;
      this.hooks.face({ x: x - player.x, z: z - player.z });
    }
    this.lay(frame, since);
  }

  /** Follows the room's state, and marks what has changed since the last frame. */
  private follow(view: BossView): void {
    const { hooks, boss, now } = this;
    const { x, z } = boss.arena;
    if (view.mood !== this.mood) {
      const was = this.mood;
      this.mood = view.mood;
      // On joining in the middle of it, `since` says how long it has been so.
      this.moodAt = now - view.since;
      const fresh = view.since < 2;
      if (view.mood !== 'line') {
        if (this.line.isOut) hooks.bringIn();
        this.line.letGo();
      }
      if (fresh) this.heard(was, view.mood, x, z);
      if (view.mood === 'asleep') this.marks.clear();
      if (view.mood === 'line' || view.mood === 'entrance') this.saidAt = now;
      if (view.mood === 'won' || view.mood === 'sunk') {
        this.marks.clear();
        this.down = false;
      }
    }
    if (view.phase !== this.phase) {
      this.phase = view.phase;
      this.cracked = false;
      this.tired = 1;
    }
    this.strength = view.strength;
    if (!this.cracked && view.strength < 0.5 && this.mood !== 'asleep') {
      this.cracked = true;
      hooks.playAt('bossCrack', x, z);
      this.glitter(14, 3);
    }
  }

  /** What is heard and felt as it goes from one stage to the next. */
  private heard(was: SerpentMood, mood: SerpentMood, x: number, z: number): void {
    const { hooks, boss } = this;
    const feel = hooks.feel();
    const shake = (pixels: number, seconds: number): void => {
      if (!this.calm && this.inside) feel.shake(pixels, seconds);
    };
    switch (mood) {
      case 'called': {
        hooks.play('bossCalled');
        const minutes = countWords(this.view?.left ?? boss.seconds.called);
        hooks.announce('It wakes', boss.title, [
          `It comes up in ${minutes}, in Mistmere Fen`,
          ...(hooks.hasLight() ? [] : ['The mist lets every boat in now']),
        ]);
        hooks.news(boss.news.called);
        if (!hooks.hasLight()) hooks.news(boss.news.mist);
        break;
      }
      case 'entrance':
        hooks.playAt('bossRises', x, z);
        shake(1, 2.4);
        break;
      case 'line':
        if (was === 'entrance') hooks.playAt('bossVoice', x, z);
        break;
      case 'loose':
        hooks.playAt('bossLoose', x, z);
        shake(2, 0.35);
        if (this.inside) hooks.say('It is loose! Get out of the marks.', 2.5);
        break;
      case 'shatter':
        hooks.playAt('bossShatter', x, z);
        shake(3, 0.5);
        if (this.inside) {
          feel.freeze(0.14);
          if (!this.calm) feel.flash('light');
          setTimeout(() => hooks.play('bossFlame'), 900);
        }
        this.glitter(26, 6);
        break;
      case 'won':
        hooks.playAt('bossWon', x, z);
        shake(3, 0.6);
        if (this.inside) {
          feel.freeze(0.2);
          if (!this.calm) feel.flash('light');
        }
        hooks.news(boss.news.beaten);
        break;
      case 'sunk':
        hooks.playAt('bossSinks', x, z);
        hooks.news(boss.news.sank);
        break;
    }
  }

  /** The sound that tells what is coming, a little before it lands. */
  private warn(): void {
    const next = this.marks.next(this.now);
    if (!next || this.warned.has(next.mark.id)) return;
    const { mark, left } = next;
    const warning = WARNS[mark.kind];
    if (!warning || left > warning.before) return;
    this.warned.add(mark.id);
    if (left < 0.3) return;
    const { x, z } = mark.kind === 'circle' ? mark : this.boss.arena;
    this.hooks.playAt(warning.sound, x, z);
  }

  private landed(mark: Mark): void {
    const { x, z } = mark.kind === 'circle' ? mark : this.boss.arena;
    this.hooks.playAt(LANDS[mark.kind], x, z);
    this.lair.strike(mark, this.phase, this.now);
    if (this.calm || !this.inside) return;
    if (mark.kind === 'lunge' || mark.kind === 'tail') this.hooks.feel().shake(3, 0.4);
    else if (mark.kind === 'grasp') this.hooks.feel().shake(2, 0.25);
    else this.hooks.feel().shake(1, 0.12);
  }

  /** Gold and light from a mask that cracks or breaks. */
  private glitter(count: number, speed: number): void {
    const { x, y, z } = this.serpent.headAt(this.spot);
    const ramp = [PALETTE.sparkWhite, PALETTE.lantern, PALETTE.sunGold, PALETTE.brass].map(
      (colour) => new THREE.Color(colour),
    );
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996;
      this.hooks.spark({
        x,
        y,
        z,
        vx: Math.sin(angle) * speed * (0.5 + ((i * 7) % 10) / 18),
        vy: 1.5 + ((i * 3) % 7) * 0.5,
        vz: Math.cos(angle) * speed * (0.5 + ((i * 7) % 10) / 18),
        gravity: 5,
        drag: 0.8,
        life: 0.9 + ((i * 5) % 6) * 0.12,
        ramp,
        shapes: i % 3 ? ['plus', 'dot', 'plus', 'dot'] : ['star', 'plus', 'dot'],
      });
    }
  }

  /** Beaten, it goes up as moonlight. */
  private motes(delta: number): void {
    this.nextMote -= delta;
    if (this.nextMote > 0) return;
    this.nextMote = 0.05;
    const head = this.serpent.headAt(this.spot);
    const angle = this.now * 7.7;
    const wide = 1 + ((this.now * 13) % 1) * 3.4;
    this.hooks.spark({
      x: head.x + Math.sin(angle) * wide,
      y: ((this.now * 5.3) % 1) * Math.max(1, head.y + 2),
      z: head.z + Math.cos(angle) * wide,
      vy: 1.6,
      gravity: -0.9,
      life: 2.1,
      ramp: MOONLIGHT,
      shapes: ['star', 'plus', 'plus', 'dot'],
    });
  }

  // -------------------------------------------------------------- over the picture

  private lay(frame: BossFrame, since: number): void {
    const { hud, view, mood } = this;
    const { covered, touch } = frame;
    hud.showLine(covered ? undefined : this.line.picture(), this.phase === 2);

    const fighting = mood !== 'asleep' && mood !== 'called' && view !== undefined;
    const sees = fighting && this.inside && !covered && mood !== 'won' && mood !== 'sunk';
    const says = this.now - this.saidAt < WORDS_SECONDS && this.line.isOut === false;
    const words = this.words(says, since);
    hud.showStrength(
      sees
        ? { phase: this.phase, strength: this.strength, tired: this.tired, left: view.left, words }
        : undefined,
      touch ? frame.top + 6 : 12,
    );
    this.warned.size > 200 && this.warned.clear();

    const inFen = fenShare(frame.player.x, frame.player.z) > 0.5;
    const called = mood === 'called' && view !== undefined;
    const asleep = mood === 'asleep' && view !== undefined && view.stir > 0;
    const stir = called
      ? { share: 1, words: `${this.boss.name} comes up in ${countWords(view.left)}` }
      : asleep && inFen
        ? { share: view.stir, words: `Stir ${Math.min(99, Math.round(view.stir * 100))}%` }
        : undefined;
    hud.showStir(covered || frame.bannered ? undefined : stir, frame.top);

    const over: FlameOver[] = [];
    if (sees) {
      let used = 0;
      for (const [id, { flames }] of view.fighters) {
        const at = id === frame.ownId ? frame.player : frame.whereIs(id);
        if (!at || !inLair(this.boss, at)) continue;
        const spot = this.overHeads[used] ?? new THREE.Vector3();
        this.overHeads[used++] = spot;
        over.push({ id, at: spot.copy(at).setY(at.y + OVER_HEAD), flames });
      }
    }
    hud.showFlames(over, frame.camera, frame.canvas.getBoundingClientRect());
  }

  private words(says: boolean, since: number): string {
    if (this.down) return 'You lie still for a moment.';
    if (this.mood === 'entrance') return 'Get ready.';
    if (this.mood === 'shatter' && since > 2) return this.boss.phases[this.phase]?.says ?? '';
    if (this.mood !== 'line') return '';
    if (says && this.view?.turn === 1) return this.boss.phases[0]?.says ?? '';
    if (!this.line.isOut && this.line.rests(this.now) === 0) return 'Throw your line at it!';
    return '';
  }

  /** Whether the player stands in something about to land, for tests and stand-ins. */
  inDanger(player: { x: number; z: number }): boolean {
    return this.marks.over((mark) => isStruck(this.boss, mark, player));
  }
}
