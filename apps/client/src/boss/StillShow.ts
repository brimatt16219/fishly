import { STILL_ON_LINE } from '@fishly/content';
import {
  atBed,
  type BedFloor,
  type BossMessage,
  bedBreathAt,
  bedMark,
  bedMetres,
  bedOut,
  byHook,
  gripAt,
  type Mark,
  noiseAt,
  onBed,
  RoomClock,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { BossEffect } from '../audio/bossRecipes';
import { levelOf, poolOfLight } from '../hunts/glow';
import { PALETTE } from '../models/palette';
import type { LampSpot } from '../sky/lamps';
import type { TrapUse } from '../traps/TrapDesk';
import { BedMarks } from './BedMarks';
import { type BossFrame, type BossHooks, BossShow, type MarkSounds } from './BossShow';
import { Lowering } from './Lowering';
import { fingerAt, NOSE, STILL_PACK, Still } from './Still';
import { STILL_ART } from './stillArt';
import type { SerpentMood } from './view';

const { arena, haul, hook: HOOK, depths } = STILL_ON_LINE;
/** Metres from the middle of the Bedside within which any of it is drawn, and its meter is told of. */
const NEAR = 60;
const TOLD = 150;
/** The water of the pool, and the pillow his head lies on. */
const WATER = 0.6;
const PILLOW = 2.05;
const [HEAVY, LAST] = [2, 3];
/** How far the camera goes over to it at the most. */
const LEANS = 6;
const GOES = 11;
const PIECES = 7;
const BEADS = 6;
const FINGERS = 6;

const SOUNDS: MarkSounds = {
  circle: { warns: 'bedFeels', before: 1.6, lands: 'bedPats' },
  hush: { warns: 'bedStirs', before: 1.7, lands: 'bedLooks' },
};
/** What stands in for the sounds that every boss has. */
const OWN: Partial<Record<BossEffect, BossEffect>> = {
  bossCalled: 'stillCalled',
  bossRises: 'stillRises',
  bossVoice: 'stillLies',
  bossLoose: 'stillLoose',
  bossShatter: 'stillUp',
  bossCrack: 'stillLies',
  bossWon: 'stillHome',
  bossSinks: 'stillSinks',
};
const own = (effect: BossEffect): BossEffect => OWN[effect] ?? effect;

const ramp = (...paints: (keyof typeof PALETTE)[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const WARM = ramp('lampPaper', 'spongeGlow', 'blush');
const AIR = ramp('pillowWhite', 'pillowShade', 'blanketBlueLight');

/** His line goes from the fish round the bank, through a loop at each hold, and back to his rod. */
const CORD = [[arena.lies[0], arena.lies[1]], [-11.6, 1], ...haul.grips, [20.2, 4.6]].map(
  ([x = 0, z = 0]) => new THREE.Vector3(arena.x + x, 0, arena.z + z),
);

export interface StillHooks extends BossHooks {
  ownId: () => string | undefined;
}

/**
 * The One Still on the Line as a page shows it. All of it goes by his breath, which the page
 * reckons from the room's clock: it is heard, it shows as beads over the player's head, and
 * the loops of the great line light up as it goes in. Nothing here shakes or flashes.
 */
export class StillShow extends BossShow {
  readonly still: Still;
  readonly marks: BedMarks;
  readonly lamps: readonly LampSpot[];
  /** The player's own line as it runs down to a mark. */
  readonly lowering = new Lowering({
    names: depths.marks.map(({ name }) => name),
    out: (seconds) => bedOut(STILL_ON_LINE, seconds),
    mark: (out) => bedMark(STILL_ON_LINE, out),
    metres: (out) => bedMetres(STILL_ON_LINE, out),
  });

  private readonly clock = new RoomClock();
  private floor: BedFloor | undefined;
  private readonly player = new THREE.Vector3();
  private readonly glow = Object.assign(new THREE.Vector3(0, -50, 0), { color: 0xffe6a0 });
  private readonly cord: THREE.InstancedMesh;
  private readonly things = new THREE.Group();
  private readonly fingers: THREE.Group[] = [];
  private readonly eyes: THREE.Group[] = [];
  private hook = new THREE.Group();
  private smile = new THREE.Group();
  private isBuilt = false;
  private readonly beads = new THREE.Group();
  private readonly lit: THREE.MeshBasicNodeMaterial;
  private readonly unlit: THREE.MeshBasicNodeMaterial;
  private readonly pools: THREE.Mesh[] = [];
  private readonly pulse = levelOf(1);
  private readonly dummy = new THREE.Object3D();
  private taut = 0;
  private heardIn = -1;
  private heardOut = -1;
  private felt: { mark: Mark; at: number }[] = [];
  private due = 0;

  constructor(private readonly bed: StillHooks) {
    super(
      {
        ...bed,
        play: (effect) => bed.play(own(effect)),
        playAt: (effect, x, z) => bed.playAt(own(effect), x, z),
      },
      STILL_ON_LINE,
      STILL_ART,
      {
        where: 'at the Bedside, under the Ink',
        waits: 'His rod dips, and straightens again. Not yet.',
        out: 'Your last flame is out. Lie still for a moment.',
        woke: 'You are up again with your flames lit. He has not noticed.',
        loose: 'It dives! To the great line, and pull with his breath!',
        beaten: 'Good night',
        gone: 'It is still on his line',
      },
      SOUNDS,
    );
    this.still = new Still(bed.models);
    this.marks = new BedMarks(this.landed);
    this.lamps = [this.glow];
    const cotton = new THREE.MeshLambertNodeMaterial({ color: PALETTE.paintWhite });
    const count = (CORD.length - 1) * PIECES;
    this.cord = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 1), cotton, count);
    this.cord.frustumCulled = false;
    // Over the player's head: they fill as his breath comes, and all light up as it goes in.
    this.lit = new THREE.MeshBasicNodeMaterial({ color: PALETTE.spongeGlow });
    this.unlit = new THREE.MeshBasicNodeMaterial({ color: PALETTE.blanketBlueLight });
    const dark = new THREE.MeshBasicNodeMaterial({ color: PALETTE.deepInk });
    for (let i = 0; i < BEADS; i++) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.08), dark);
      const bead = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.08), this.unlit);
      bead.position.z = 0.06;
      edge.position.x = (i - (BEADS - 1) / 2) * 0.5;
      edge.add(bead);
      this.beads.add(edge);
    }
    for (let i = 0; i < haul.grips.length; i++) {
      const { geometry, material } = poolOfLight(PALETTE.spongeGlow, 1.9, this.pulse);
      const pool = new THREE.Mesh(geometry, material);
      pool.renderOrder = 2;
      this.pools.push(pool);
    }
    this.group.add(
      this.still.group,
      this.still.light,
      this.marks.group,
      this.cord,
      this.things,
      this.beads,
      ...this.pools,
    );
  }

  /** What the water has no reflection of. */
  get flat(): THREE.Object3D[] {
    return [this.marks.group, this.still.light, this.beads, ...this.pools];
  }

  // -------------------------------------------------------------- how it stands

  private get roomNow(): number {
    return this.clock.at(this.now);
  }

  /** It is up in the pool, and not only a shade in it. */
  private get isUp(): boolean {
    if (this.mood === 'won' || this.phase >= LAST) return true;
    return this.phase === HEAVY && this.floor?.mark === 0 && this.mood !== 'loose';
  }

  private get breath(): ReturnType<typeof bedBreathAt> | undefined {
    const { floor, mood } = this;
    return floor && mood === 'loose' ? bedBreathAt(floor.breath, this.roomNow) : undefined;
  }

  headAt(out: THREE.Vector3): THREE.Vector3 {
    return this.isUp ? out.copy(this.still.lip) : out.set(arena.x, WATER, arena.z + arena.lies[1]);
  }

  /** Whoever stands by his chin goes on fishing. */
  protected override takesPart({ onFoot, player }: BossFrame): boolean {
    return onFoot && this.mood !== 'called' && onBed(STILL_ON_LINE, player);
  }

  protected meter({ x, z }: THREE.Vector3): string | undefined {
    return Math.hypot(x - arena.x, z - arena.z) < TOLD ? 'His rod dips:' : undefined;
  }

  /** In the last part it does not dive any more, and its own words have said what to do. */
  protected override get looseWords(): string {
    return this.phase === LAST ? '' : super.looseWords;
  }

  protected override get isQuiet(): boolean {
    return true;
  }

  override get isHeld(): boolean {
    return super.isHeld || this.lowering.isOn;
  }

  private get markName(): string {
    return depths.marks[this.floor?.mark ?? 0]?.name ?? '';
  }

  protected override get hint(): string {
    if (this.lowering.isOn) return `Let go at ${this.markName}!`;
    return `It lies at ${this.markName}. Hold, and let go there.`;
  }

  /** What is told before anything else: his eye, and his breath. */
  protected override get callsOut(): string {
    const { floor, player, mood, phase, now } = this;
    if (!floor || !this.inside) return '';
    if (mood === 'line') {
      if (this.lowering.isOn) return this.hint;
      const { attacks = [], step = 0 } = this.line.picture() ?? {};
      const hush = attacks.find(({ kind }) => kind === 'hush');
      if (!hush) return '';
      return step >= hush.from ? 'An eye is open. Hold still!' : 'He stirs...';
    }
    if (mood !== 'loose') return '';
    const looks = this.marks.looks(now);
    if (looks) return looks === 'now' ? 'An eye is open. Stand still!' : 'He stirs. Stand still...';
    if (this.marks.over(({ x, z, size }) => Math.hypot(x - player.x, z - player.z) < size + 0.3)) {
      return 'A finger! Step aside!';
    }
    const id = this.bed.ownId() ?? '';
    if (phase === LAST) {
      const { by = [], needs = 1 } = floor.hook ?? {};
      if (!by.includes(id)) return 'Lay a hand on the hook.';
      const more = needs - by.length;
      if (more <= 0) return 'It comes out. Slowly...';
      return more === 1 ? 'One more hand!' : `${more} more hands!`;
    }
    if (gripAt(STILL_ON_LINE, player, 0.3) === undefined) return 'To a loop of the great line!';
    if (!this.breath?.isIn) return 'Wait for his breath...';
    return floor.pulled.includes(id) ? 'Good.' : 'He breathes in: pull!';
  }

  protected override get endsAfter(): number {
    return GOES;
  }

  protected override shakes(): number {
    return 0;
  }

  protected override turned(was: SerpentMood, mood: SerpentMood): void {
    const { x, z } = arena;
    if (mood === 'loose' || mood === 'shatter') {
      for (let i = 0; i < 5; i++) {
        this.hooks.ripple(x + Math.sin(i * 1.3) * 3, z + arena.lies[1] + Math.cos(i * 1.3) * 3);
      }
    }
    if (mood === 'shatter' && was !== 'asleep') this.sparks(16, 3);
    if (mood === 'won') this.sparks(26, 4);
  }

  /** Small lights that go up out of the pool. */
  private sparks(count: number, wide: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      this.hooks.spark({
        x: arena.x + Math.sin(angle) * wide,
        y: WATER + 0.3,
        z: arena.z + arena.lies[1] + Math.cos(angle) * wide,
        vx: Math.sin(angle) * 0.4,
        vy: 0.9 + (i % 4) * 0.3,
        vz: Math.cos(angle) * 0.4,
        life: 2.2,
        ramp: WARM,
        shapes: ['dot', 'plus', 'dot'],
      });
    }
  }

  // -------------------------------------------------------------- what the room says

  override receive(message: BossMessage): void {
    switch (message.type) {
      case 'bed':
        this.clock.hear(message.now, this.now);
        this.floor = message;
        return;
      case 'pull':
        this.pulled(message.by, message.what);
        return;
      case 'all':
        this.together(message.what);
        return;
      case 'marks':
        for (const mark of message.marks) {
          if (mark.kind === 'circle') this.felt.push({ mark, at: this.now + mark.lands });
        }
        break;
    }
    super.receive(message);
  }

  private pulled(by: string, what: Extract<BossMessage, { type: 'pull' }>['what']): void {
    const isMine = by === this.bed.ownId();
    if (what === 'pulled') {
      this.taut = 1;
      this.bed.playAt('stillPulled', arena.x, arena.z + arena.lies[1]);
      return;
    }
    if (what === 'loud') {
      this.bed.playAt('stillLoud', arena.x, arena.z + arena.lies[1]);
      if (isMine) this.hooks.say('Too soon: he heard that. Pull as he breathes in.', 2.5);
      return;
    }
    if (!isMine) return;
    if (what === 'holds') {
      this.bed.play('stillAll');
      return;
    }
    // A line that hangs where it is not comes up again at once.
    this.line.refuse();
    this.hooks.say(`Nothing there. It lies at ${this.markName}.`, 2.5);
  }

  private together(what: Extract<BossMessage, { type: 'all' }>['what']): void {
    if (what === 'together') {
      this.bed.play('stillAll');
      this.taut = 1.4;
      if (this.inside) this.hooks.say('All in one breath!', 1.6);
      return;
    }
    this.bed.play('bedStirs');
    if (this.inside) this.hooks.say('He half woke, and gave it some line. Shh!', 3);
  }

  override clear(): void {
    super.clear();
    this.lowering.stop();
    this.floor = undefined;
    this.felt = [];
  }

  // -------------------------------------------------------------- what the player does

  /** Here a line is not thrown: it is let down for as long as the button is held. */
  override press(): void {
    if (this.mood !== 'line' || !this.isFighting || this.down || this.line.isOut) {
      super.press();
      return;
    }
    const rests = this.line.rests(this.now);
    if (rests > 0) this.hooks.say(`Tying a new line: ${Math.ceil(rests)}`, 1);
    else if (!this.lowering.isOn) this.lowering.begin(this.now, { lies: this.floor?.mark ?? 0 });
  }

  private lower(): void {
    if (!this.lowering.isOn) return;
    if (this.mood !== 'line' || !this.inside || this.down) {
      this.lowering.stop();
      return;
    }
    const known = { lies: this.floor?.mark ?? 0 };
    const out = this.lowering.update(this.now, this.holds, known);
    if (out === undefined || !this.line.throw(this.now, out)) return;
    const { x, z } = this.headAt(this.spot);
    this.hooks.throwLine(x, z);
  }
  /** The button as it is this frame. */
  private holds = false;

  use(x: number, z: number): TrapUse | undefined {
    const { floor, phase } = this;
    if (!floor || !this.isFighting || this.isDown || this.mood !== 'loose') return undefined;
    const does = (label: string, what: 'haul' | 'hook'): TrapUse => ({
      label,
      away: -1,
      use: () => this.hooks.ask({ type: 'work', what }),
    });
    if (phase === LAST) {
      if (!byHook(STILL_ON_LINE, { x, z }, 0.3)) return undefined;
      const holds = floor.hook?.by.includes(this.bed.ownId() ?? '') === true;
      return does(holds ? 'Let go of the hook' : 'Lay a hand on the hook', 'hook');
    }
    return gripAt(STILL_ON_LINE, { x, z }, 0.3) === undefined ? undefined : does('Pull', 'haul');
  }

  /** For the arrows at the edge of the picture. */
  signs(x: number, z: number): { name: string; x: number; z: number; away: number }[] {
    if (!this.isFighting || this.mood === 'won' || this.mood === 'sunk') return [];
    const sign = (name: string, to: { x: number; z: number }) => ({
      name,
      ...{ x: to.x, z: to.z },
      away: Math.hypot(to.x - x, to.z - z),
    });
    if (this.phase === LAST) return [sign('The hook', atBed(STILL_ON_LINE, HOOK.at))];
    if (this.mood !== 'loose') return [sign(STILL_ON_LINE.name, atBed(STILL_ON_LINE, arena.lies))];
    const loops = haul.grips.map((grip) => sign('The great line', atBed(STILL_ON_LINE, grip)));
    return loops.sort((a, b) => a.away - b.away).slice(0, 1);
  }

  // -------------------------------------------------------------- the camera

  protected override heart(out: THREE.Vector3): THREE.Vector3 {
    const { player } = this;
    const [x, z] = [arena.x, arena.z + arena.lies[1]];
    const far = Math.hypot(x - player.x, z - player.z) || 1;
    // `focus` goes half of the way.
    const share = Math.min(1, (LEANS * 2) / far);
    return out.set(player.x + (x - player.x) * share, 0.6, player.z + (z - player.z) * share);
  }

  // -------------------------------------------------------------- every frame

  protected draw(frame: BossFrame, since: number): void {
    const { now, delta, player, holding, ownId } = frame;
    this.player.copy(player);
    this.holds = holding;
    this.lower();
    const { floor, mood } = this;
    const isNear = Math.hypot(player.x - arena.x, player.z - arena.z) < NEAR;
    const isAwake = mood !== 'asleep';
    if (isNear && isAwake) this.bed.models.fetch(STILL_PACK);
    const isSeen = isNear && isAwake && floor !== undefined;
    this.group.visible = isSeen;
    this.glow.y = -50;
    const isOn = mood === 'line' || mood === 'loose' || mood === 'shatter' || mood === 'entrance';
    const noise = floor && isOn ? noiseAt(STILL_ON_LINE, floor.noise, this.roomNow) : 0;
    this.hud.showMinds(isSeen && this.inside && isOn ? noise : undefined);
    if (!isSeen || !floor) {
      this.still.hide();
      return;
    }
    this.breathes(delta);
    this.pulse.value = this.breath?.isIn ? 1 : 0.4;
    this.taut = Math.max(0, this.taut - delta * 1.1);
    this.drawFish(now, delta, since);
    this.drawCord(now);
    this.drawBeads(frame);
    this.drawPools(floor, ownId);
    this.drawHim(now, since);
  }

  private drawFish(now: number, delta: number, since: number): void {
    const { mood, phase, floor, isUp } = this;
    const [x, z] = [arena.x + arena.lies[0], arena.z + arena.lies[1]];
    const deepest = depths.marks.length - 1;
    const mark = floor?.mark ?? deepest;
    const sinks = mood === 'sunk' ? Math.min(1, since / 4) : 0;
    const deep = mood === 'called' ? 1 : Math.max(sinks, mark / deepest);
    // By the bed it lies with its chin on the bank; before that it goes round and round.
    const isIn = phase >= LAST || mood === 'won';
    const goes = mood === 'won' ? Math.max(0, since - 4.5) : 0;
    const comes = isIn && mood === 'shatter' ? Math.min(1, since / 4) : 1;
    const way = now * 0.22;
    const pulls = this.taut * 0.4;
    const at = isIn
      ? { x: arena.x, z: arena.z + HOOK.at[1] - NOSE - 0.6 - (1 - comes) * 6 - goes * 1.2 }
      : { x: x + Math.sin(way) * 2.6, z: z + Math.cos(way) * 2 + pulls };
    this.still.update(
      {
        x: at.x,
        y: WATER + (isIn ? 0.5 : 0.1) - (1 - comes) * 2 - goes * goes * 0.35,
        z: at.z,
        heading: isIn ? 0 : way + Math.PI / 2,
        bends: isIn ? 0.24 : 0.3,
        swings: goes > 0 ? 0.3 : 0.09,
        looks: isIn && goes === 0 ? 0.3 + (mood === 'won' ? 0.4 : 0) : 0,
        isUp: isUp && goes < 5,
        deep: goes > 0 ? Math.min(1, goes / 3) : deep,
        level: WATER + 0.04,
      },
      now,
      delta,
    );
    this.glow.set(at.x, WATER + 1.6, at.z);
    this.drawHook(since);
  }

  /** The hook hangs from its lip, comes out little by little, and at last lies on the bank. */
  private drawHook(since: number): void {
    const { hook, mood, phase } = this;
    if (!this.build()) return;
    const isIn = phase >= LAST || mood === 'won';
    hook.visible = isIn && mood !== 'sunk';
    if (!isIn) return;
    const { lip } = this.still;
    if (mood !== 'won') {
      const out = 1 - this.strength;
      hook.position.set(lip.x, lip.y + 1.5 + out * 0.5, lip.z + 0.1 + out * 0.5);
      hook.rotation.set(0.2 - out * 0.7, 0, Math.sin(this.now * 1.7) * 0.04);
      return;
    }
    // On its side, where whoever took it out has laid it.
    const laid = Math.min(1, since / 1.4);
    hook.position.set(arena.x + 2.4 * laid, arena.y + 0.2 + (1 - laid) * 1.8, arena.z + 17.4);
    hook.rotation.set(-Math.PI / 2, 0, 0.7);
  }

  private build(): boolean {
    if (this.isBuilt) return true;
    const { models } = this.bed;
    if (!models.holds(STILL_PACK)) return false;
    this.isBuilt = true;
    haul.grips.forEach((grip) => {
      const loop = models.spawn('still-loop');
      const { x, z } = atBed(STILL_ON_LINE, grip);
      loop.position.set(x, arena.y, z);
      // Across the way from the pool.
      loop.rotation.y = Math.atan2(arena.x - x, arena.z + arena.lies[1] - z);
      this.things.add(loop);
    });
    for (let i = 0; i < FINGERS; i++) {
      const finger = models.spawn('still-finger');
      finger.visible = false;
      this.fingers.push(finger);
      this.things.add(finger);
    }
    for (const version of [0, 1]) {
      const eye = models.spawn('still-eye', version);
      eye.position.set(arena.x - 8.4, PILLOW + 4.7, arena.z - 19.9);
      this.eyes.push(eye);
      this.things.add(eye);
    }
    this.smile = models.spawn('still-smile');
    this.smile.position.set(arena.x, PILLOW + 1.7, arena.z - 18.6);
    this.hook = models.spawn('still-hook');
    this.things.add(this.smile, this.hook);
    return true;
  }

  /** His eye, his smile, and his fingers on the blanket. */
  private drawHim(now: number, since: number): void {
    if (!this.build()) return;
    const looks = this.marks.looks(now);
    const { attacks = [], step = 0 } = this.line.picture() ?? {};
    const hush = attacks.find(({ kind }) => kind === 'hush');
    const wide = looks === 'now' || (hush && step >= hush.from);
    this.eyes.forEach((eye, i) => {
      eye.visible = i === 1 ? wide === true : !wide && (looks === 'soon' || hush !== undefined);
    });
    this.smile.visible = this.mood === 'won' && since > 3;
    this.felt = this.felt.filter(({ at }) => at - now > -1.2);
    this.fingers.forEach((finger, i) => {
      const one = this.felt[i];
      const high = one && fingerAt(one.at - now);
      finger.visible = high !== undefined;
      if (!one || high === undefined) return;
      finger.position.set(one.mark.x, arena.y + high, one.mark.z);
      finger.rotation.set(-0.16, 0, 0.1);
    });
  }

  /** His breath is heard, and is to be seen as it goes out over the pool. */
  private breathes(delta: number): void {
    const { breath } = this;
    if (!breath || breath.number < 0) {
      this.heardIn = this.heardOut = -1;
      return;
    }
    const [x, z] = [arena.x, arena.z - 8];
    if (breath.isIn && breath.number !== this.heardIn) {
      this.heardIn = breath.number;
      this.bed.playAt('bedIn', x, z);
    } else if (!breath.isIn && breath.number !== this.heardOut) {
      this.heardOut = breath.number;
      this.bed.playAt('bedOut', x, z);
    }
    // Drawn in or let out through his nose, over the pillow.
    for (this.due += delta * (breath.isIn ? 9 : 5); this.due >= 1; this.due--) {
      const across = (Math.random() - 0.5) * 9;
      const out = breath.isIn ? 9 : 1.5;
      this.hooks.spark({
        x: x + across,
        y: PILLOW + 3 + Math.random() * 1.4,
        z: arena.z - 17 + out,
        vx: breath.isIn ? -across * 0.5 : across * 0.2,
        vy: 0.1,
        vz: breath.isIn ? -4.4 : 3.4,
        life: 1.7,
        ramp: AIR,
        shapes: ['dot'],
      });
    }
  }

  /** The great line: it hangs from loop to loop, and is drawn tight by every pull. */
  private drawCord(now: number): void {
    const isOff = this.mood === 'won' || this.mood === 'sunk';
    this.cord.visible = !isOff;
    this.things.visible = true;
    if (isOff) return;
    const { dummy } = this;
    const from = new THREE.Vector3();
    const to = new THREE.Vector3();
    const last = CORD.length - 1;
    const heights = (i: number): number =>
      i === 0 ? WATER : i === 1 ? arena.y + 0.25 : i === last ? arena.y + 1.6 : arena.y + 1.02;
    const sag = Math.max(0.04, 0.42 - this.taut * 0.4);
    const hums = this.taut > 0 ? Math.sin(now * 40) * 0.05 * this.taut : 0;
    let used = 0;
    for (let i = 0; i < last; i++) {
      const [a, b] = [CORD[i], CORD[i + 1]];
      if (!a || !b) continue;
      const [low, high] = [heights(i), heights(i + 1)];
      const spot = (t: number, out: THREE.Vector3): THREE.Vector3 =>
        out
          .lerpVectors(a, b, t)
          .setY(low + (high - low) * t - Math.sin(t * Math.PI) * (sag + hums));
      for (let k = 0; k < PIECES; k++) {
        spot(k / PIECES, from);
        spot((k + 1) / PIECES, to);
        dummy.position.copy(from).add(to).multiplyScalar(0.5);
        dummy.lookAt(to);
        dummy.scale.set(1, 1, from.distanceTo(to) + 0.06);
        dummy.updateMatrix();
        this.cord.setMatrixAt(used++, dummy.matrix);
      }
    }
    this.cord.count = used;
    this.cord.instanceMatrix.needsUpdate = true;
  }

  /** Over the player's head: how long it is until his breath goes in, and that it does. */
  private drawBeads({ camera, player }: BossFrame): void {
    const { breath, floor } = this;
    this.beads.visible =
      this.inside &&
      !this.down &&
      this.phase !== LAST &&
      breath !== undefined &&
      floor !== undefined;
    if (!this.beads.visible || !breath || !floor) return;
    const { at, out, in: draws } = floor.breath;
    // Before the first of them the beads count down to it.
    const gone = breath.number < 0 ? 1 - (at - this.roomNow) / out : (breath.into - draws) / out;
    const full = breath.isIn ? BEADS : Math.floor(Math.min(1, Math.max(0, gone)) * BEADS);
    this.beads.children.forEach((edge, i) => {
      const bead = edge.children[0];
      if (bead instanceof THREE.Mesh) bead.material = i < full ? this.lit : this.unlit;
      edge.scale.setScalar(breath.isIn ? 1.25 : 1);
    });
    // Over the flames.
    this.beads.position.set(player.x, player.y + 4, player.z);
    this.beads.quaternion.copy(camera.quaternion);
  }

  /** Light on the floor at the loops, and by the hook. */
  private drawPools(floor: BedFloor, id: string | undefined): void {
    const isWork = this.mood === 'loose';
    this.pools.forEach((pool, i) => {
      const isHook = this.phase === LAST;
      const spot = isHook ? (i === 0 ? HOOK.at : undefined) : haul.grips[i];
      const isDone = !isHook && floor.pulled.includes(id ?? '');
      pool.visible = isWork && spot !== undefined && !isDone;
      if (!spot) return;
      const { x, z } = atBed(STILL_ON_LINE, spot);
      pool.position.set(x, arena.y + 0.08, z + (isHook ? 1 : 0));
    });
  }
}
