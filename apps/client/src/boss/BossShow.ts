import type { Boss } from '@fishly/content';
import {
  type BossMessage,
  type BossRecord,
  type BossRequest,
  isOnGround,
  type Mark,
  type SongFate,
  type SongNote,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { BossEffect } from '../audio/bossRecipes';
import type { EffectOptions } from '../audio/recipes';
import type { Spark } from '../effects/Sparks';
import type { Feel } from '../feel/Feel';
import { countWords } from '../fen/BellCount';
import type { PlaceLook } from '../fen/look';
import type { ModelLibrary } from '../models/ModelLibrary';
import { type BossArt, BossHud, type FlameOver } from './BossHud';
import { BossLine, type Strikes } from './BossLine';
import type { MarkList } from './Marks';
import type { BossView, SerpentMood } from './view';

export interface BossHooks {
  models: ModelLibrary;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  spark: (spark: Spark) => void;
  playAt: (effect: BossEffect, x: number, z: number) => void;
  play: (effect: BossEffect, options?: EffectOptions) => void;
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
  /** The way they look. */
  facing: number;
  /** On their feet, and connected. */
  onFoot: boolean;
  /** The boat they are aboard, by whose it is, and whether they are at its wheel. */
  boat?: { id: string; atHelm: boolean } | undefined;
  /** Reel input is down. */
  holding: boolean;
  /** And what it did besides, for a boss that sings. */
  strikes: Strikes;
  /** The gate lets the player by. */
  gateOpen: boolean;
  camera: THREE.Camera;
  canvas: HTMLCanvasElement;
  /** CSS pixels: where the panels at the top end, and what lies under them besides; and whether it is a phone. */
  top: number;
  under: number;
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
/** Seconds a few words at the start of a phase stay up. */
const WORDS_SECONDS = 5;
/** How each kind of mark is heard: a sound of its own so many seconds before it lands, and one as it does. */
export type MarkSounds = Partial<
  Record<Mark['kind'], { warns: BossEffect; before: number; lands: BossEffect }>
>;

/** What is said over a fight. Everything else the words need is in the game data. */
export interface BossWords {
  /** Under the picture's banner as it wakes, after "It comes up in 4 minutes, ". */
  where: string;
  /** To whoever presses before it is up, whose last flame goes out, and who wakes. */
  waits: string;
  out: string;
  woke: string;
  /** As it breaks loose. */
  loose: string;
  /** At the end, in the banner. */
  beaten: string;
  gone: string;
}

/**
 * What a page shows of any great boss: the player's own line on it, the flames
 * and bars over the picture, and what is heard and said as the fight goes on.
 * The room decides the fight; this follows it and passes on what the player
 * does. The animal itself and what it does to the ground are drawn by a class
 * for each boss, over this one.
 */
export abstract class BossShow {
  readonly group = new THREE.Group();
  readonly hud: BossHud;
  abstract readonly marks: MarkList;
  readonly line: BossLine;
  /** What the player has done against the bosses, for the book and what it earns. */
  records: readonly BossRecord[] = [];

  protected view: BossView | undefined;
  protected mood: SerpentMood = 'asleep';
  protected moodAt = 0;
  protected phase = 0;
  private cracked = false;
  /** Its strength as the bar lets it fall: a moment behind. */
  private tired = 1;
  protected strength = 1;
  protected now = 0;
  private saidAt = Number.NEGATIVE_INFINITY;
  protected inside = false;
  /** They went in by the gate, and have not come out. */
  private passed = false;
  private turnedFor = -1;
  /** How far the camera has gone over from the player to the lair, 0 to 1. */
  protected lean = 0;
  private warned = new Set<number>();
  protected holding = false;
  protected down = false;
  protected readonly spot = new THREE.Vector3();
  private readonly overHeads: THREE.Vector3[] = [];

  constructor(
    protected readonly hooks: BossHooks,
    protected readonly boss: Boss,
    art: BossArt,
    private readonly told: BossWords,
    private readonly sounds: MarkSounds,
  ) {
    this.hud = new BossHud(boss, art);
    this.group.name = 'boss';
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
      sounds: (note, how) => this.sounded(note, how),
    });
  }

  // -------------------------------------------------------------- what each boss draws by itself

  /** Everything that moves: its body, its ground, and what comes down on the marks. Every frame. */
  protected abstract draw(frame: BossFrame, since: number): void;
  /** Whether the player stands where it is fought. */
  protected takesPart({ onFoot, player }: BossFrame): boolean {
    return onFoot && isOnGround(this.boss, player);
  }
  /** What somebody has to be told at once, whatever else there is to say. */
  protected get callsOut(): string {
    return '';
  }
  /** Where a line at it goes, in the sea. */
  abstract headAt(out: THREE.Vector3): THREE.Vector3;
  /** Whether a player here is told how full the meter is that wakes it, and in which words. */
  protected abstract meter(player: THREE.Vector3): string | undefined;
  /** A mark has come down: what is seen of it. */
  protected struckGround(_mark: Mark): void {}
  /** It has gone from one stage to the next, and this page saw it. */
  protected turned(_was: SerpentMood, _mood: SerpentMood): void {}
  /** With a boss that sings, a note was struck or missed, or an echo goes by. */
  protected sounded(_note: SongNote | undefined, _how: SongFate): void {}
  /** Half of a phase is gone. */
  protected halfWay(): void {}
  /** Whether a mark's landing is felt under every foot, in game pixels. */
  protected shakes(_mark: Mark): number {
    return 1;
  }
  /** What is said as it comes loose, or nothing. */
  protected get looseWords(): string {
    return this.told.loose;
  }
  /** Nobody is to be woken: nothing shakes and nothing flashes. */
  protected get isQuiet(): boolean {
    return false;
  }
  /** Whether the bar is drawn in the dark. */
  protected get isDark(): boolean {
    return false;
  }
  /** The button went down with no way for a line to get to it, and something was done about that. */
  protected instead(): boolean {
    return false;
  }
  /** What stands under the bars while there is nothing else to say. */
  protected get hint(): string {
    return 'Throw your line at it!';
  }
  /** Seconds after a win until it is told what it brought. */
  protected get endsAfter(): number {
    return 8.6;
  }

  // -------------------------------------------------------------- what the page asks

  /** Its id while it is awake, for the gate and the mist. */
  get awake(): string | undefined {
    return this.mood === 'asleep' ? undefined : this.boss.id;
  }

  /** Its way lets the player by: it is awake, or it has gone and they are still inside. */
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

  get sings(): boolean {
    return this.boss.line.song !== undefined;
  }

  /** The button went down. */
  press(): void {
    if (!this.isFighting || this.down) return;
    if (this.mood !== 'line') {
      if (this.mood === 'called') this.hooks.say(this.told.waits);
      return;
    }
    const rests = this.line.rests(this.now);
    if (this.instead()) return;
    if (rests > 0) this.hooks.say(`Tying a new line: ${Math.ceil(rests)}`, 1);
    else if (this.line.throw(this.now)) {
      const { x, z } = this.headAt(this.spot);
      this.hooks.throwLine(x, z);
    }
  }

  /** What the place looks like while it is awake. */
  tint(look: PlaceLook): PlaceLook {
    return look;
  }

  /** What the picture has up its middle, if the player sees the boss that way. */
  protected ahead(way: { x: number; z: number }): { x: number; z: number } {
    return way;
  }

  /** Where the camera leans to in a fight, and how much higher than the player's feet. */
  protected heart(out: THREE.Vector3): THREE.Vector3 {
    // It stands tall while it is loose, so the picture goes up with it.
    return out.set(this.boss.arena.x, 0.8, this.boss.arena.z);
  }

  /** Moves what the camera follows towards it. `share` is how far it goes. */
  focus(focus: THREE.Vector3, share: number): void {
    const { x, y, z } = this.heart(this.leans);
    const by = this.lean * share;
    focus.x += (x - focus.x) * by;
    focus.z += (z - focus.z) * by;
    focus.y += this.lean * y;
  }
  private readonly leans = new THREE.Vector3();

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
        this.hooks.say(this.told.woke, 5);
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
    this.hooks.say(this.told.out, 5);
  }
  protected calm = false;

  private over(message: Extract<BossMessage, { type: 'over' }>): void {
    const { won, helped, coins, xp, shards, hits, coated, unhurt, seconds } = message;
    if (!helped) {
      this.hooks.say(won ? 'It is over. You came too late to help.' : 'It has gone.', 5);
      return;
    }
    const { shard, title } = this.boss;
    const lines = [
      ...(shards > 0 ? [`${shards} ${shard.names}`] : []),
      `${coins.toLocaleString('en-GB')} coins, ${xp.toLocaleString('en-GB')} XP`,
      ...(coated ? ['The next fish you land wears its coat'] : []),
      won ? `${countWords(seconds)}, hit ${hits === 1 ? 'once' : `${hits} times`}` : '',
    ].filter((line) => line !== '');
    if (unhurt) lines.push('Hardly touched!');
    // After the light has gone up.
    const wait = won ? this.endsAfter * 1000 : 1500;
    setTimeout(
      () =>
        this.hooks.announce(
          won ? this.told.beaten : this.told.gone,
          won ? title : 'It got away',
          lines,
        ),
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
    if (view) this.follow(view);
    const within = this.takesPart(frame);
    this.inside = within && this.mood !== 'asleep';
    this.passed = within && (this.passed || this.inside);
    const since = now - this.moodAt;

    this.marks.update(now, now, calm);
    this.warn();
    this.draw(frame, since);

    this.holding = frame.holding && !this.down;
    this.line.update(now, this.holding, frame.strikes);
    const drawn = Math.min(1, delta * 1.4);
    this.lean += ((this.isFighting && this.mood !== 'called' ? 1 : 0) - this.lean) * drawn;
    const lift = this.line.isOn ? 0.07 : this.isFighting && this.mood !== 'line' ? -0.075 : 0;
    this.lift += (lift - this.lift) * drawn;
    this.tired += (this.strength - this.tired) * Math.min(1, delta * 1.8);

    // Up the screen from the player as each turn on the line begins, and never while it strikes.
    const wants = this.inside && (this.mood === 'entrance' || this.mood === 'line');
    if (wants && this.turnedFor !== (view?.turn ?? 0)) {
      this.turnedFor = view?.turn ?? 0;
      this.hooks.face(this.ahead({ x: x - player.x, z: z - player.z }));
    }
    this.lay(frame, since);
  }

  /** Follows the room's state, and marks what has changed since the last frame. */
  private follow(view: BossView): void {
    const { hooks, now } = this;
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
      if (fresh) this.heard(was, view.mood);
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
      const { x, z } = this.headAt(this.spot);
      hooks.playAt('bossCrack', x, z);
      this.halfWay();
    }
  }

  /** What is heard and felt as it goes from one stage to the next. */
  private heard(was: SerpentMood, mood: SerpentMood): void {
    const { hooks, boss } = this;
    const { x, z } = boss.arena;
    this.turned(was, mood);
    const feel = hooks.feel();
    const shake = (pixels: number, seconds: number): void => {
      if (!this.calm && this.inside && !this.isQuiet) feel.shake(pixels, seconds);
    };
    switch (mood) {
      case 'called': {
        hooks.play('bossCalled');
        const minutes = countWords(this.view?.left ?? boss.seconds.called);
        hooks.announce(this.isQuiet ? 'Something tugs' : 'It wakes', boss.title, [
          `It comes up in ${minutes}, ${this.told.where}`,
        ]);
        hooks.news(boss.news.called);
        this.saysWay();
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
        if (this.inside && this.looseWords) hooks.say(this.looseWords, 2.5);
        break;
      case 'shatter':
        hooks.playAt('bossShatter', x, z);
        shake(3, 0.5);
        if (this.inside) {
          feel.freeze(0.14);
          if (!this.calm && !this.isQuiet) feel.flash('light');
          setTimeout(() => hooks.play('bossFlame'), 900);
        }
        break;
      case 'won':
        hooks.playAt('bossWon', x, z);
        shake(3, 0.6);
        if (this.inside) {
          feel.freeze(0.2);
          if (!this.calm && !this.isQuiet) feel.flash('light');
        }
        hooks.news(boss.news.beaten);
        break;
      case 'sunk':
        hooks.playAt('bossSinks', x, z);
        hooks.news(boss.news.sank);
        break;
    }
  }

  /** What the server is told of the way there. */
  protected saysWay(): void {
    this.hooks.news(this.boss.news.way);
  }

  /** The sound that tells what is coming, a little before it lands. */
  private warn(): void {
    const next = this.marks.next(this.now);
    if (!next || this.warned.has(next.mark.id)) return;
    const { mark, left } = next;
    const warning = this.sounds[mark.kind];
    if (!warning || left > warning.before) return;
    this.warned.add(mark.id);
    if (left < 0.3) return;
    this.hooks.playAt(warning.warns, mark.x, mark.z);
  }

  /** For the list of marks, which says when one comes down. */
  protected readonly landed = (mark: Mark): void => {
    const sound = this.sounds[mark.kind];
    if (sound) this.hooks.playAt(sound.lands, mark.x, mark.z);
    this.struckGround(mark);
    const pixels = this.shakes(mark);
    if (this.calm || !this.inside || pixels <= 0) return;
    this.hooks.feel().shake(pixels, [0, 0.12, 0.25, 0.4][pixels] ?? 0.4);
  };

  // -------------------------------------------------------------- over the picture

  private lay(frame: BossFrame, since: number): void {
    const { hud, view, mood } = this;
    const { covered, touch } = frame;
    hud.showLine(covered ? undefined : this.line.picture(), this.isDark, performance.now() / 1000);

    const fighting = mood !== 'asleep' && mood !== 'called' && view !== undefined;
    const sees = fighting && this.inside && !covered && mood !== 'won' && mood !== 'sunk';
    const says = this.now - this.saidAt < WORDS_SECONDS && this.line.isOut === false;
    const spoken = this.words(says, since);
    hud.showStrength(
      sees
        ? {
            phase: this.phase,
            strength: this.strength,
            tired: this.tired,
            left: view.left,
            words: spoken,
          }
        : undefined,
      touch ? frame.top + 6 : 12,
    );
    this.warned.size > 200 && this.warned.clear();

    const called = mood === 'called' && view !== undefined;
    const stirs = mood === 'asleep' && view !== undefined && view.stir > 0;
    const words = this.meter(frame.player);
    const stir = called
      ? { share: 1, words: `${this.boss.name} comes up in ${countWords(view.left)}` }
      : stirs && words !== undefined
        ? { share: view.stir, words: `${words} ${Math.min(99, Math.round(view.stir * 100))}%` }
        : undefined;
    hud.showStir(covered || frame.bannered ? undefined : stir, frame.top + frame.under);

    const over: FlameOver[] = [];
    if (sees) {
      let used = 0;
      for (const [id, { flames }] of view.fighters) {
        const at = id === frame.ownId ? frame.player : frame.whereIs(id);
        if (!at || !isOnGround(this.boss, at)) continue;
        const spot = this.overHeads[used] ?? new THREE.Vector3();
        this.overHeads[used++] = spot;
        over.push({ id, at: spot.copy(at).setY(at.y + OVER_HEAD), flames });
      }
    }
    hud.showFlames(over, frame.camera, frame.canvas.getBoundingClientRect());
  }

  private words(says: boolean, since: number): string {
    if (this.down) return 'You lie still for a moment.';
    if (this.callsOut) return this.callsOut;
    if (this.mood === 'entrance') return 'Get ready.';
    if (this.mood === 'shatter' && since > 2) return this.boss.phases[this.phase]?.says ?? '';
    if (this.mood !== 'line') return '';
    if (says && this.view?.turn === 1) return this.boss.phases[0]?.says ?? '';
    if (!this.line.isOut && this.line.rests(this.now) === 0) return this.hint;
    return '';
  }
}
