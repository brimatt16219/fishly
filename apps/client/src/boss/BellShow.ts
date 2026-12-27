import { CLAMORNE } from '@fishly/content';
import {
  type BossMessage,
  depthOf,
  type HeldWater,
  inHall,
  inItsHall,
  type Mark,
  type NaveFloor,
  naveHeld,
  onNaveFloor,
  quietAt,
  RoomClock,
  ropeEnd,
  type SongFate,
  type SongNote,
  staveAt,
  walkedTo,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { BossEffect } from '../audio/bossRecipes';
import { levelOf, poolOfLight } from '../hunts/glow';
import { PALETTE } from '../models/palette';
import type { LampSpot } from '../sky/lamps';
import type { TrapUse } from '../traps/TrapDesk';
import { BELL_PACK, Bell, type BellThings } from './Bell';
import { type BossFrame, type BossHooks, BossShow, type MarkSounds } from './BossShow';
import { BELL_ART } from './bellArt';
import { NaveMarks } from './NaveMarks';
import type { SerpentMood } from './view';

const { arena, ropes: ROPES, voices: VOICES, bare: BARE, water: WATER } = CLAMORNE;
/** Metres from the middle of the Nave within which any of it is drawn. */
const NEAR = 75;
/** Its three faces, by number. */
const [WALKS, MUFFLED, OUT] = [0, 1, 2];
/** The water of the hall, over its floor. */
const FULL = 0.72;
/** How far the camera goes over to it at the most: with a line on it, and while there is work to do. */
const LEANS = { line: 8, loose: 4.5 };
/** Seconds after which the stand of a voice begins to glow. */
const HELPS = VOICES.seconds / 2;
const PIECES = 6;
/** Steps before an echo at which one is told of it, and notes after which nobody needs to be told how to sing. */
const [TELLS, KNOWS] = [110, 6];
/** Seconds at the end until it has gone home. */
const GOES = 9;
const STROKES = 10;
const HOW_MANY = ['One stroke', 'Two strokes', 'Three strokes', 'Four strokes'];

const SOUNDS: MarkSounds = {
  circle: { warns: 'crabRattles', before: 1.3, lands: 'crabStone' },
  toll: { warns: 'crabGathers', before: 2.2, lands: 'crabTolls' },
};
/** What stands in for the sounds that every boss has. */
const OWN: Partial<Record<BossEffect, BossEffect>> = {
  bossCalled: 'crabCalled',
  bossRises: 'crabRises',
  bossVoice: 'crabWater',
  bossLoose: 'crabLoose',
  bossShatter: 'crabJumps',
  bossWon: 'crabHome',
  bossSinks: 'crabSighs',
};
const own = (effect: BossEffect): BossEffect => OWN[effect] ?? effect;
const SINGS = ['crabSings1', 'crabSings2', 'crabSings3', 'crabSings4'] as const;

const ramp = (...paints: (keyof typeof PALETTE)[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const GOLD = ramp('sparkWhite', 'choirGoldPale', 'choirGold');
const DUST = ramp('choirWhite', 'choirPale', 'choirShade');

export interface BellHooks extends BossHooks {
  ownId: () => string | undefined;
}

/**
 * Clamorne as a page shows it. The room says how the Nave stands whenever something
 * changes (`NaveFloor`), and from that and the room's clock the page reckons where it
 * is and how high the water lies, as the room does.
 */
export class BellShow extends BossShow {
  readonly bell: Bell;
  readonly marks: NaveMarks;
  /** The light that it carries about, for the lamps of the picture. */
  readonly lamps: readonly LampSpot[];
  private readonly glow = Object.assign(new THREE.Vector3(0, -50, 0), { color: 0xffd880 });

  private readonly clock = new RoomClock();
  private floor: NaveFloor | undefined;
  private readonly player = new THREE.Vector3();
  private readonly cords: THREE.InstancedMesh;
  private readonly knots: THREE.Group[] = [];
  private readonly strokes: THREE.Mesh[] = [];
  private readonly board = new THREE.Group();
  private readonly pools: THREE.Mesh[] = [];
  private readonly pulse = levelOf(1);
  private readonly from = new THREE.Vector3();
  private readonly to = new THREE.Vector3();
  private readonly dummy = new THREE.Object3D();
  private others: BossFrame['whereIs'] = () => undefined;
  private sung = Number.NEGATIVE_INFINITY;
  private stones: { mesh: THREE.Mesh; mark: Mark; at: number }[] = [];
  private readonly rock = new THREE.IcosahedronGeometry(0.62, 0);
  private readonly pale = new THREE.MeshLambertNodeMaterial({
    color: PALETTE.choirPale,
    flatShading: true,
  });
  private due = 0;

  constructor(private readonly nave: BellHooks) {
    super(
      {
        ...nave,
        play: (effect, options) => nave.play(own(effect), options),
        playAt: (effect, x, z) => nave.playAt(own(effect), x, z),
      },
      CLAMORNE,
      BELL_ART,
      {
        where: 'in the Nave of the Sunken Choir',
        waits: 'Something large walks under the square. It rings a little at every step.',
        out: 'Your last flame is out. For a moment you lie still.',
        woke: 'You are up again with your flames lit. It is still there.',
        loose: 'The line is off! The water goes. Down to it!',
        beaten: 'A house that fits',
        gone: 'It has found its old bell again',
      },
      SOUNDS,
    );
    this.bell = new Bell(nave.models);
    this.marks = new NaveMarks(this.landed);
    this.lamps = [this.glow];
    const hemp = new THREE.MeshLambertNodeMaterial({ color: PALETTE.rope });
    this.cords = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.17, 1), hemp, 5 * PIECES);
    this.cords.frustumCulled = false;
    // As many strokes as there can be at once, each of gold on a dark edge.
    const gold = new THREE.MeshBasicNodeMaterial({ color: PALETTE.choirGoldPale });
    const dark = new THREE.MeshBasicNodeMaterial({ color: PALETTE.choirSea });
    for (let i = 0; i < STROKES; i++) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.72, 0.1), dark);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.48, 0.1), gold);
      bar.position.z = 0.08;
      edge.add(bar);
      this.strokes.push(edge);
      this.board.add(edge);
    }
    for (let i = 0; i < 5; i++) {
      const { geometry, material } = poolOfLight(PALETTE.choirGoldPale, 1.7, this.pulse);
      const pool = new THREE.Mesh(geometry, material);
      pool.renderOrder = 2;
      this.pools.push(pool);
    }
    this.group.add(
      this.bell.group,
      this.bell.light,
      this.marks.group,
      this.cords,
      this.board,
      ...this.pools,
    );
  }

  /** What the water has no reflection of. */
  get flat(): THREE.Object3D[] {
    return [this.marks.group, this.bell.light, ...this.pools];
  }

  // -------------------------------------------------------------- how the Nave stands

  private get roomNow(): number {
    return this.clock.at(this.now);
  }

  /** What it does to the water of the Nave, also for a while after it is over. */
  get held(): HeldWater | undefined {
    return this.floor && naveHeld(CLAMORNE, this.floor, this.roomNow);
  }

  private get at(): { x: number; z: number } {
    const { floor } = this;
    return floor ? walkedTo(floor.walk, this.roomNow) : { x: arena.x, z: arena.z };
  }

  private get depth(): number {
    return this.floor ? depthOf(this.floor.water, this.roomNow) : 0;
  }

  /** How high its feet are: on the floor of the hall, or up on the aisle. */
  private standsAt(x: number): number {
    const up = Math.min(1, Math.max(0, (arena.aisle + 1.4 - Math.abs(x - arena.x)) / 2.4));
    return arena.y + (arena.aisleY - arena.y) * up;
  }

  private get mine(): boolean {
    const id = this.nave.ownId();
    return id !== undefined && this.view?.fighters.has(id) === true;
  }

  headAt(out: THREE.Vector3): THREE.Vector3 {
    const { x, z } = this.at;
    return out.set(x, this.standsAt(x) + this.bell.height, z);
  }

  /** Whoever only fishes in the other half is left in peace, and so is everybody until it has come. */
  protected override takesPart({ onFoot, player }: BossFrame): boolean {
    const { floor, mood, phase } = this;
    if (!onFoot || !floor || mood === 'called') return false;
    return inItsHall(CLAMORNE, floor.side, player, phase === MUFFLED && this.mine);
  }

  protected meter({ x, z }: THREE.Vector3): string | undefined {
    const [dx, dz] = [Math.abs(x - arena.x), Math.abs(z - arena.z)];
    return dx < 110 && dz < 110 ? 'The singers fall silent:' : undefined;
  }

  protected override get hint(): string {
    if (this.depth < 0.85) return 'The water comes. Up on the bank!';
    return 'Throw your line at it!';
  }

  /** What is told before anything else: a ring on its way, and what there is to do. */
  protected override get callsOut(): string {
    const { floor, player, phase, mood, now } = this;
    if (!floor || !this.inside) return '';
    if (mood === 'line') {
      const song = this.line.picture()?.song;
      if (!song) return '';
      if (song.notes.some(({ echo, at }) => echo && at > song.step && at < song.step + TELLS)) {
        return 'Hollow notes are echoes. Let them pass!';
      }
      if (this.sungNotes >= KNOWS) return '';
      return this.tapsOnly
        ? 'Tap as a note is in the gate. The long ones hold themselves.'
        : 'Press as a note is in the gate. Hold the long ones to their end.';
    }
    if (mood !== 'loose') return '';
    if (onNaveFloor(CLAMORNE, floor.side, player)) {
      const arrives = this.marks.arrives(now, player.x, player.z);
      const next = this.marks.next(now);
      if (arrives !== undefined) {
        const from = next?.mark.kind === 'toll' ? next.mark : this.at;
        const isQuiet = quietAt(CLAMORNE, floor.side, from, player) !== undefined;
        return isQuiet ? 'Good. Here you do not hear it.' : 'It rings! Get behind a pier!';
      }
    }
    if (phase === WALKS) {
      const holding = floor.ropes.some(({ by }) => by !== undefined && by === this.nave.ownId());
      if (holding) return 'Take the rope to a pier!';
      return floor.ropes.some(({ by, pier }) => by === undefined && pier === undefined)
        ? 'Down the steps, and take hold of a rope!'
        : '';
    }
    if (phase === MUFFLED) {
      if (!floor.voices) return '';
      return 'A voice! Count its strokes, and answer at that stand.';
    }
    if (floor.bare?.under) return '';
    if (floor.bare?.by === this.nave.ownId()) return 'Hold it low! It has to dare.';
    if (!floor.bare?.by) return 'Hold the new bell low for it!';
    return this.isShy(player) ? 'You are too near! It is shy.' : 'Keep well away from it.';
  }

  /** Notes struck in this fight: after a few nobody needs to be told how. */
  private sungNotes = 0;
  private tapsOnly = false;

  protected override sounded(note: SongNote | undefined, how: SongFate): void {
    if (how === 'hit' && note) {
      this.sungNotes++;
      this.hooks.play('crabNote', { note: note.high, size: (note.until - note.at) / 60 });
    } else if (how === 'passed' && note) this.hooks.play('crabEcho', { note: note.high });
    else this.hooks.play('crabOff');
  }

  private isShy(spot: { x: number; z: number }): boolean {
    const { floor, at } = this;
    if (!floor || !onNaveFloor(CLAMORNE, floor.side, spot)) return false;
    const ring = inHall(CLAMORNE, floor.side, BARE.ring);
    return [at, ring].some(({ x, z }) => Math.hypot(x - spot.x, z - spot.z) < BARE.shy);
  }

  protected override get endsAfter(): number {
    return GOES;
  }

  protected override shakes({ kind }: Mark): number {
    return kind === 'toll' ? 2 : 1;
  }

  protected override struckGround(mark: Mark): void {
    const { x, z, kind } = mark;
    if (kind === 'toll') {
      this.bell.strikes(this.now);
      this.spray(x, z, 16, 5, GOLD);
      return;
    }
    this.spray(x, z, 12, 2.6, DUST);
  }

  private spray(x: number, z: number, count: number, speed: number, ramp: THREE.Color[]): void {
    const y = this.standsAt(x) + (ramp === GOLD ? 3 : 0.2);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + this.now;
      this.hooks.spark({
        ...{ x, y, z, ramp },
        vx: Math.sin(angle) * speed * (0.6 + (i % 3) * 0.2),
        vy: 1.6 + (i % 4) * 0.5,
        vz: Math.cos(angle) * speed * (0.6 + (i % 3) * 0.2),
        gravity: ramp === GOLD ? 1.5 : 7,
        life: 0.9,
        shapes: ramp === GOLD ? ['star', 'plus', 'dot'] : ['dot'],
      });
    }
  }

  protected override turned(_was: SerpentMood, mood: SerpentMood): void {
    const { x, z } = this.at;
    if (mood === 'entrance' || mood === 'line' || mood === 'shatter' || mood === 'won') {
      this.bell.strikes(this.now);
      if (mood !== 'line') this.spray(x, z, 22, 6, GOLD);
    }
    if (mood === 'line') {
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        this.hooks.splash(x + Math.sin(angle) * 5, z + Math.cos(angle) * 5, 8, 2);
      }
    }
  }

  // -------------------------------------------------------------- what the room says

  override receive(message: BossMessage): void {
    switch (message.type) {
      case 'nave': {
        this.clock.hear(message.now, this.now);
        const before = this.floor?.voices?.until;
        this.floor = message;
        this.marks.side = message.side;
        const { voices } = message;
        if (voices && voices.until !== before && voices.answered.length === 0) this.sing(voices);
        return;
      }
      case 'did':
        this.did(message.by, message.what);
        return;
      case 'lifted':
        this.hooks.say('The water lifts you on to the bank.', 2.5);
        return;
      case 'marks':
        for (const mark of message.marks) if (mark.kind === 'circle') this.loosen(mark);
        break;
    }
    super.receive(message);
  }

  private did(by: string, what: Extract<BossMessage, { type: 'did' }>['what']): void {
    const isMine = by === this.nave.ownId();
    const { x, z } = this.at;
    const says = isMine ? this.hooks.say : (): void => {};
    if (what === 'tied') {
      this.nave.play('crabTied');
      says('Tied! It will lie longer on your line.', 2.5);
    } else if (what === 'answered') {
      this.nave.play('crabTied');
      this.spray(x, z, 14, 4, GOLD);
      says('That was the voice!', 2);
    } else if (what === 'wrong') {
      this.nave.playAt('crabRattles', x, z);
      says('Another voice than that. It has taken fright.', 2.5);
    } else {
      this.nave.playAt('crabHome', x, z);
      this.bell.strikes(this.now);
      this.spray(x, z, 26, 7, GOLD);
      this.hooks.say(isMine ? 'It fits! It is under it!' : 'It is under the new bell!', 3);
    }
  }

  /** Voices sound under the bell, one after another: each as many strokes as it has. */
  private sing({ called }: NonNullable<NaveFloor['voices']>): void {
    this.sung = this.now;
    const { x, z } = this.at;
    called.forEach((voice, i) => {
      const effect = SINGS[voice];
      if (effect) setTimeout(() => this.nave.playAt(effect, x, z), i * 1300);
    });
  }

  override clear(): void {
    super.clear();
    this.sungNotes = 0;
    this.floor = undefined;
    for (const { mesh } of this.stones) this.group.remove(mesh);
    this.stones = [];
  }

  // -------------------------------------------------------------- what there is to do

  use(x: number, z: number): TrapUse | undefined {
    const { floor, phase } = this;
    if (!floor || !this.isFighting || this.isDown || this.mood !== 'loose') return undefined;
    const id = this.nave.ownId();
    const does = (label: string, what: 'rope' | 'answer' | 'hold'): TrapUse => ({
      label,
      away: -1,
      use: () => this.hooks.ask({ type: 'work', what }),
    });
    const within = (at: { x: number; z: number }, reach: number): boolean =>
      Math.hypot(at.x - x, at.z - z) <= reach;
    if (phase === WALKS) {
      if (floor.ropes.some(({ by }) => by === id)) return undefined;
      const { at } = this;
      const isNear = floor.ropes.some(
        ({ by, pier }, i) =>
          by === undefined &&
          pier === undefined &&
          within(ropeEnd(CLAMORNE, at, i), ROPES.reach + 0.3),
      );
      return isNear ? does('Take hold of the rope', 'rope') : undefined;
    }
    if (phase === MUFFLED) {
      const { voices } = floor;
      if (!voices || this.roomNow > voices.until) return undefined;
      const stave = VOICES.staves.findIndex((_, voice) =>
        within(staveAt(CLAMORNE, voice), VOICES.reach),
      );
      return stave < 0 || voices.answered.includes(stave)
        ? undefined
        : does(`Answer: ${HOW_MANY[stave]?.toLowerCase()}`, 'answer');
    }
    const pier = arena.piers[BARE.pier];
    if (!floor.bare || floor.bare.under || !pier) return undefined;
    if (!within(inHall(CLAMORNE, floor.side, pier), BARE.reach)) return undefined;
    if (floor.bare.by === id) return does('Let go of the bell', 'hold');
    return floor.bare.by === undefined ? does('Hold the bell low', 'hold') : undefined;
  }

  /** For the arrows at the edge of the picture. */
  signs(x: number, z: number): { name: string; x: number; z: number; away: number }[] {
    if (!this.isFighting || this.mood === 'won' || this.mood === 'sunk') return [];
    const { floor, at, phase, mood } = this;
    const sign = (name: string, to: { x: number; z: number }) => ({
      name,
      ...{ x: to.x, z: to.z },
      away: Math.hypot(to.x - x, to.z - z),
    });
    const all = [sign(CLAMORNE.name, at)];
    const pier = arena.piers[BARE.pier];
    if (phase === OUT && mood === 'loose' && floor?.bare && !floor.bare.by && pier) {
      all.push(sign('The new bell', inHall(CLAMORNE, floor.side, pier)));
    }
    for (const voice of this.shownStaves()) {
      all.push(sign(HOW_MANY[voice] ?? '', staveAt(CLAMORNE, voice)));
    }
    return all;
  }

  /** The voices whose stands are shown, once nobody has found them for a while. */
  private shownStaves(): number[] {
    const voices = this.floor?.voices;
    if (!voices || this.mood !== 'loose' || this.now - this.sung < HELPS) return [];
    return voices.called.filter((voice) => !voices.answered.includes(voice));
  }

  // -------------------------------------------------------------- the camera

  /** Over to it as far as the player stays well in the picture. */
  protected override heart(out: THREE.Vector3): THREE.Vector3 {
    const { x, z } = this.at;
    const { player } = this;
    const far = Math.hypot(x - player.x, z - player.z) || 1;
    const most = this.mood === 'loose' ? LEANS.loose : LEANS.line;
    // `focus` goes half of the way.
    const share = Math.min(1, (most * 2) / far);
    return out.set(player.x + (x - player.x) * share, 0.9, player.z + (z - player.z) * share);
  }

  protected override ahead(): { x: number; z: number } {
    const { x, z } = this.at;
    return { x: x - this.player.x, z: z - this.player.z };
  }

  // -------------------------------------------------------------- every frame

  protected draw(frame: BossFrame, since: number): void {
    const { now, delta, player, calm } = frame;
    this.player.copy(player);
    this.tapsOnly = frame.strikes.tapsOnly;
    this.others = (id) => (id === frame.ownId ? player : frame.whereIs(id));
    const isNear = Math.hypot(player.x - arena.x, player.z - arena.z) < NEAR;
    const { floor, mood } = this;
    const isAwake = mood !== 'asleep';
    if (isNear && isAwake) this.nave.models.fetch(BELL_PACK);
    const isSeen = isNear && isAwake && mood !== 'called' && floor !== undefined;
    this.group.visible = isSeen;
    this.glow.y = -50;
    if (!isSeen || !floor) {
      this.bell.hide();
      return;
    }
    const level = arena.y + this.depth * FULL;
    this.marks.lies(level);
    this.pulse.value = 0.55 + 0.35 * Math.round(Math.sin(now * 5) * 2 + 2) * 0.25;

    const { x, z } = this.at;
    const goes = mood === 'won' || mood === 'sunk' ? Math.max(0, since - (GOES - 4)) : 0;
    const comes = mood === 'entrance' ? Math.max(0, 1.6 - since) * 3 : 0;
    const y = this.standsAt(x) - goes * 2.4 - comes;
    const isOut = floor.bare !== undefined && floor.bare.under !== true && mood !== 'won';
    const next = this.marks.next(now);
    const trembles = next?.mark.kind === 'toll' && next.left < 2.4 ? 1 - next.left / 2.6 : 0;
    const isTucked =
      !isOut &&
      (trembles > 0.12 ||
        (this.phase === MUFFLED && (mood === 'loose' || mood === 'line')) ||
        (mood === 'shatter' && since < 2.6));
    this.bell.update(
      {
        ...{ x, y, z, isTucked, trembles, calm },
        wears: isOut
          ? 'none'
          : floor.bare || (mood === 'won' && this.phase === OUT)
            ? 'new'
            : 'old',
        isShut: isOut ? this.isShy(player) : mood === 'line' && (this.line.pull(now) ?? 0) > 0.86,
        sees: player,
      },
      this.things(floor, level),
      now,
      delta,
    );
    this.glow.set(x, y + 3, z);
    this.drawRopes(floor);
    this.drawVoices(floor, frame);
    this.drawPools(floor);
    this.drop(now);
    this.shimmer(x, y, z, delta);
  }

  private things(floor: NaveFloor, level: number): BellThings {
    if (!floor.bare) return {};
    const old = inHall(CLAMORNE, floor.side, BARE.old);
    const ring = inHall(CLAMORNE, floor.side, BARE.ring);
    return {
      old: { ...old, y: arena.y },
      ...(!floor.bare.under &&
        this.mood !== 'won' && {
          hung: { ...ring, y: Math.max(arena.y, level - 0.3), isLow: floor.bare.by !== undefined },
        }),
    };
  }

  /** From the rim of its bell to where each rope ends, with a sag; and the one the new bell hangs by. */
  private drawRopes(floor: NaveFloor): void {
    const { from, to, at } = this;
    let used = 0;
    const hang = (sag: number): void => {
      for (let i = 0; i < PIECES; i++) {
        const spot = (t: number): THREE.Vector3 =>
          new THREE.Vector3().lerpVectors(from, to, t).setY(
            // Never under the floor it drags over.
            Math.max(
              Math.min(from.y, to.y),
              from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * sag,
            ),
          );
        const [a, b] = [spot(i / PIECES), spot((i + 1) / PIECES)];
        this.dummy.position.copy(a).add(b).multiplyScalar(0.5);
        this.dummy.lookAt(b);
        this.dummy.scale.set(1, 1, a.distanceTo(b) + 0.08);
        this.dummy.updateMatrix();
        this.cords.setMatrixAt(used++, this.dummy.matrix);
      }
    };
    floor.ropes.forEach(({ by, pier }, i) => {
      const [ex, ez] = ROPES.ends[i] ?? [1, 1];
      this.bell.rim(from, ex, ez);
      const knot = this.knotOf(i);
      const spot = pier === undefined ? undefined : arena.piers[pier];
      const hand = by === undefined ? undefined : this.others(by);
      if (spot) {
        const tied = inHall(CLAMORNE, floor.side, spot);
        to.set(tied.x - floor.side * 0.95, arena.y + 1.3, tied.z);
      } else if (hand) to.copy(hand).setY(hand.y + 0.95);
      else {
        const end = ropeEnd(CLAMORNE, at, i);
        to.set(end.x, this.standsAt(end.x) + 0.12, end.z);
      }
      if (knot) {
        knot.visible = spot === undefined;
        knot.position.copy(to);
        knot.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
      }
      hang(spot ? 0.15 : 0.7);
    });
    for (let i = floor.ropes.length; i < this.knots.length; i++) {
      const knot = this.knots[i];
      if (knot) knot.visible = false;
    }
    const pier = arena.piers[BARE.pier];
    const { hung } = this.things(floor, arena.y);
    if (hung && pier) {
      const foot = inHall(CLAMORNE, floor.side, pier);
      from.set(hung.x, hung.y + (hung.isLow ? 7.9 : 9.8), hung.z);
      to.set(foot.x + floor.side * 0.7, arena.y + 1.4, foot.z);
      hang(0.2);
    }
    this.cords.count = used;
    this.cords.visible = used > 0;
    this.cords.instanceMatrix.needsUpdate = true;
  }

  private knotOf(i: number): THREE.Group | undefined {
    if (!this.knots[i] && this.nave.models.holds(BELL_PACK)) {
      const knot = this.nave.models.spawn('clamorne-knot');
      this.knots[i] = knot;
      this.group.add(knot);
    }
    return this.knots[i];
  }

  /** Over the bell the strokes of every voice that waits for an answer, turned to the camera. */
  private drawVoices({ voices }: NaveFloor, { camera, now }: BossFrame): void {
    const waits =
      voices && this.mood === 'loose'
        ? voices.called.filter((voice) => !voices.answered.includes(voice))
        : [];
    this.board.visible = waits.length > 0;
    let used = 0;
    let along = 0;
    for (const voice of waits) {
      for (let i = 0; i <= voice; i++) {
        const stroke = this.strokes[used++];
        if (!stroke) continue;
        stroke.visible = true;
        // One after another, as they are struck.
        const hop = Math.max(0, Math.sin(now * 5 - used * 0.7)) * 0.16;
        stroke.position.set(along, hop, 0);
        along += 0.72;
      }
      along += 0.7;
    }
    for (let i = used; i < STROKES; i++) {
      const stroke = this.strokes[i];
      if (stroke) stroke.visible = false;
    }
    const middle = Math.max(0, along - 0.7 - 0.72) / 2;
    for (const stroke of this.strokes) stroke.position.x -= middle;
    const { x, z } = this.at;
    this.board.position.set(x, this.standsAt(x) + 7.6, z);
    this.board.quaternion.copy(camera.quaternion);
  }

  /** Light on the floor under whatever there is to take hold of, or to go to. */
  private drawPools(floor: NaveFloor): void {
    const id = this.nave.ownId();
    const spots: { x: number; y: number; z: number }[] = [];
    const on = (at: { x: number; z: number }, y = arena.y): void => {
      spots.push({ ...at, y: y + 0.09 });
    };
    if (this.mood === 'loose' && this.phase === WALKS) {
      if (floor.ropes.some(({ by }) => by === id)) {
        arena.piers.forEach((pier, i) => {
          if (!floor.ropes.some((rope) => rope.pier === i)) on(inHall(CLAMORNE, floor.side, pier));
        });
      } else {
        floor.ropes.forEach(({ by, pier }, i) => {
          if (by === undefined && pier === undefined) on(ropeEnd(CLAMORNE, this.at, i));
        });
      }
    }
    for (const voice of this.shownStaves()) on(staveAt(CLAMORNE, voice), arena.aisleY);
    const pier = arena.piers[BARE.pier];
    if (this.mood === 'loose' && floor.bare && !floor.bare.by && !floor.bare.under && pier) {
      on(inHall(CLAMORNE, floor.side, pier), arena.y + WATER.knee * FULL);
    }
    this.pools.forEach((pool, i) => {
      const spot = spots[i];
      pool.visible = spot !== undefined;
      if (spot) pool.position.set(spot.x, spot.y, spot.z);
    });
  }

  /** A stone comes loose from the vault, to be down as its round is full. */
  private loosen(mark: Mark): void {
    const mesh = new THREE.Mesh(this.rock, this.pale);
    mesh.castShadow = true;
    mesh.visible = false;
    this.group.add(mesh);
    this.stones.push({ mesh, mark, at: this.now + mark.lands });
  }

  private drop(now: number): void {
    this.stones = this.stones.filter(({ mesh, mark, at }) => {
      const left = at - now;
      mesh.visible = left < 0.75;
      mesh.position.set(mark.x, this.standsAt(mark.x) + 0.3 + Math.max(0, left) ** 2 * 18, mark.z);
      mesh.rotation.set(now * 4, now * 3, 0);
      if (left > -0.25) return true;
      this.group.remove(mesh);
      return false;
    });
  }

  /** Gold that hums off the bell, all the time, and more of it once it is home. */
  private shimmer(x: number, y: number, z: number, delta: number): void {
    const rate = this.mood === 'won' ? 26 : 7;
    for (this.due += rate * delta; this.due >= 1; this.due--) {
      const angle = Math.random() * Math.PI * 2;
      this.hooks.spark({
        x: x + Math.sin(angle) * 3,
        y: y + 1.6 + Math.random() * 3,
        z: z + Math.cos(angle) * 3,
        vx: Math.sin(angle) * 0.7,
        vy: 0.6 + Math.random() * 0.6,
        vz: Math.cos(angle) * 0.7,
        life: 1.3,
        ramp: GOLD,
        shapes: ['dot', 'plus', 'dot'],
      });
    }
  }
}
