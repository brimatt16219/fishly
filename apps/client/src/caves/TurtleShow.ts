import { CAVES } from '@fishly/content';
import { GANGWAY, HULL, ISLETS, KEEL, TURNTURTLE_AT } from '@fishly/content/lanternquay';
import {
  type CaveDeeds,
  type CaveMessage,
  type CaveRequest,
  floorSpot,
  hasAllPieces,
  isOnHull,
  type TurtleNow,
  turtleAt,
  turtleWays,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { LampSpot } from '../sky/lamps';
import { SEEN_FAR } from '../view/seen';
import { buildPools } from '../water/Pools';
import type { CaveUse } from './CaveShow';

const { turtle: TURTLE } = CAVES;
const PACK = 'islet-turnturtle';
const DRAWN_WITHIN = SEEN_FAR + 40;
const HEARD_WITHIN = 48;
const PIXEL = 1 / 16;
/** How far she rises and sinks as she breathes, in pixels, and seconds to a breath. */
const BREATH = { pixels: 1.6, seconds: 7 } as const;
/** How far she rocks before she goes, in radians, and how often in a second. */
const ROCKS = { by: 0.07, often: 0.9 } as const;
/** Where the pieces a player has had out of the caves lie on the sand, in the order of `CAVES.pieces`, round the place's middle. */
const WASHED_UP = [
  { x: -17.2, z: 9.2, turn: 20 },
  { x: -14, z: 10.8, turn: 0 },
  { x: -10.6, z: 11.9, turn: 0 },
  { x: -5.6, z: 12.4, turn: 50 },
  { x: 10.6, z: 11, turn: 130 },
] as const;
/** The lamp on her stern, once she is up. */
const LAMP = 0x8cb8ff;
const LAST_WORD = 6;

export interface TurtleOptions {
  models: ModelLibrary;
  playAt: (effect: Effect, x: number, z: number) => void;
  say: (words: string) => void;
  read: (title: string, lines: readonly string[]) => void;
  tremble: () => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  ask: (request: CaveRequest) => void;
}

export interface TurtleFrame {
  seconds: number;
  player: { x: number; z: number };
  deeds: CaveDeeds;
}

const eased = (t: number): number => t * t * (3 - 2 * t);
const clock = (left: number): string => {
  const whole = Math.max(0, Math.ceil(left));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/**
 * Turnturtle, as the page draws her: a hill with grass on it, that is a boat.
 * How she lies follows from when the room says that her oars were pulled
 * through (`packages/shared/src/turtle.ts`). What one walks on is one of two
 * grounds that stand still, seen by nobody, while she goes round above them.
 */
export class TurtleShow {
  readonly group = new THREE.Group();
  private readonly pivot = new THREE.Group();
  /** Bottom up, and right way up, to stand on. */
  private readonly grounds: [THREE.Object3D[], THREE.Object3D[]] = [[], []];
  private inside: THREE.Object3D | undefined;
  private bow: THREE.Object3D | undefined;
  private belt: THREE.Object3D | undefined;
  private gangway: THREE.Object3D | undefined;
  private water: THREE.Object3D | undefined;
  private readonly oars: THREE.Object3D[] = [];
  private readonly pieces: THREE.Object3D[] = [];
  private readonly lamp: LampSpot = Object.assign(
    new THREE.Vector3(
      TURNTURTLE_AT.x + KEEL.half - 1.4,
      KEEL.axis * 2 - KEEL.foot + 1.4,
      TURNTURTLE_AT.z + KEEL.z,
    ),
    { color: LAMP },
  );
  private seconds = 0;
  private turnedAt: number | undefined;
  /** It was told before the page knew what time it was. */
  private ago: number | undefined;
  private by = '';
  private pull: { done: number; of: number; hands: number; able: boolean } | undefined;
  private deeds: CaveDeeds | undefined;
  private near = false;
  private was: TurtleNow['phase'] = 'lies';
  private wasUp = false;
  private hasFlipped = false;
  private last: { words: string; until: number } | undefined;
  private nextCreak = 6;
  private nextSplash = 0;

  constructor(private readonly options: TurtleOptions) {
    this.group.name = 'turnturtle';
    this.group.position.set(TURNTURTLE_AT.x, 0, TURNTURTLE_AT.z);
    this.pivot.position.set(0, KEEL.axis, KEEL.z);
    this.group.add(this.pivot);
  }

  hear(message: CaveMessage): void {
    if (message.type === 'turned') {
      this.ago = message.ago;
      this.by = message.by;
    } else if (message.type === 'unturned') {
      this.turnedAt = undefined;
      this.ago = undefined;
    } else if (message.type === 'oars') {
      const was = this.pull;
      const { done, of, hands, able } = message;
      this.pull = hands > 0 ? { done, of, hands, able } : undefined;
      if (this.pull && done !== was?.done) {
        this.options.playAt('ropeCreak', TURTLE.middle.x, TURTLE.middle.z + 8);
      }
    } else if (message.type === 'mended') {
      this.options.playAt('lampCatch', this.lamp.x, this.lamp.z);
      this.options.read('She is whole', TURTLE.mends);
    }
  }

  left(): void {
    this.turnedAt = undefined;
    this.ago = undefined;
    this.pull = undefined;
    this.last = undefined;
  }

  private get since(): number | undefined {
    return this.turnedAt === undefined ? undefined : this.seconds - this.turnedAt;
  }

  get now(): TurtleNow {
    return turtleAt(TURTLE, this.since);
  }

  get isUp(): boolean {
    return this.now.isUp;
  }

  get ways(): 'lies' | 'up' | 'either' {
    return turtleWays(TURTLE, this.since);
  }

  /** What there is to stand on: the hill, or the inside of a boat. */
  get deck(): readonly THREE.Object3D[] {
    return this.near ? this.grounds[this.isUp ? 1 : 0] : [];
  }

  get lamps(): readonly LampSpot[] {
    return this.near && this.now.round >= 1 ? [this.lamp] : [];
  }

  /**
   * Once, just after she has changed under people's feet: where a player who was on her
   * stands now, or nothing if they were not. `fits` is their walk map as it is now.
   */
  flipped(
    { x, z }: { x: number; z: number },
    fits: (x: number, z: number) => boolean,
  ): { x: number; z: number } | undefined {
    if (!this.hasFlipped) return undefined;
    this.hasFlipped = false;
    if (!isOnHull(TURTLE, x, z)) return undefined;
    return this.isUp ? floorSpot(TURTLE, { x, z }, fits) : { x, z };
  }

  get uses(): CaveUse[] {
    const { deeds, options } = this;
    if (!deeds || !this.near || this.now.phase !== 'lies') return [];
    const mends = hasAllPieces(CAVES, deeds) && !deeds.mended;
    return TURTLE.oars.map(({ x, z }) => ({
      label: mends ? 'Set in the five pieces' : this.pull ? 'Let go' : 'Pull at the oar',
      x,
      z,
      reach: TURTLE.reach,
      use: () =>
        options.ask(mends ? { type: 'mend' } : { type: 'oar', on: this.pull === undefined }),
    }));
  }

  get goal(): string | undefined {
    const { pull, last, seconds, now } = this;
    if (pull) {
      if (!pull.able) {
        return this.deeds?.mended
          ? 'She creaks. Once a day is enough for her: let her lie a while.'
          : 'She creaks, and stays. It takes somebody who has set her right.';
      }
      const share = `She gives: ${Math.floor(pull.done)}/${pull.of}.`;
      return pull.hands > 1
        ? `${share} ${pull.hands} of you pull.`
        : `${share} More hands, sooner.`;
    }
    if (!this.near) return undefined;
    if (last && seconds < last.until) return last.words;
    if (now.phase === 'tires') return `She is tipping. She goes back in ${Math.ceil(now.left)} s.`;
    return now.phase === 'up' ? `Right way up for ${clock(now.left)}` : undefined;
  }

  update({ seconds, player, deeds }: TurtleFrame): void {
    this.seconds = seconds;
    this.deeds = deeds;
    if (this.ago !== undefined) {
      this.turnedAt = seconds - this.ago;
      this.ago = undefined;
    }
    const away = Math.hypot(player.x - TURNTURTLE_AT.x, player.z - TURNTURTLE_AT.z);
    this.near = away < DRAWN_WITHIN && this.build();
    this.group.visible = this.near;
    const { now } = this;
    if (now.isUp !== this.wasUp) {
      this.wasUp = now.isUp;
      this.hasFlipped = this.near;
    }
    if (now.phase !== this.was) this.changed(now, away);
    this.was = now.phase;
    if (!this.near) return;
    this.lie(now, seconds);
    this.dress(now, deeds, seconds);
    if (now.phase === 'rolls' || now.phase === 'returns') this.churn(seconds);
    else if (now.phase === 'lies' && away < HEARD_WITHIN && seconds >= this.nextCreak) {
      this.nextCreak = seconds + 9 + Math.random() * 12;
      this.options.playAt('ropeCreak', TURTLE.middle.x - 8, TURTLE.middle.z);
    }
  }

  /** How she lies now: she breathes, rocks, goes round. A pixel at a time while she only breathes. */
  private lie({ phase, round }: TurtleNow, seconds: number): void {
    const breath = Math.sin((seconds / BREATH.seconds) * Math.PI * 2);
    const rests = phase === 'lies' || phase === 'up';
    this.pivot.position.y =
      KEEL.axis + (rests ? Math.round(breath * BREATH.pixels) * PIXEL * 0.5 : 0);
    const rocks =
      phase === 'stirs' || phase === 'tires'
        ? Math.sin(seconds * ROCKS.often * Math.PI * 2) * ROCKS.by * (phase === 'stirs' ? 1 : 0.4)
        : 0;
    this.pivot.rotation.x = eased(round) * Math.PI + rocks;
  }

  private dress({ phase, round, isUp }: TurtleNow, deeds: CaveDeeds, seconds: number): void {
    const lies = phase === 'lies' || phase === 'stirs';
    if (this.inside) this.inside.visible = round > 0;
    if (this.bow) this.bow.visible = round > 0 || deeds.mended;
    if (this.belt) this.belt.visible = lies;
    if (this.gangway) this.gangway.visible = round >= 1;
    if (this.water) this.water.visible = round >= 1;
    this.oars.forEach((oar, i) => {
      oar.visible = lies;
      const share = this.pull?.able ? this.pull.done / this.pull.of : 0;
      const heave = this.pull ? Math.max(0, Math.sin(seconds * 3 + i * 0.2)) * 0.12 : 0;
      oar.rotation.x = share * 0.5 + heave;
    });
    this.pieces.forEach((piece, i) => {
      const id = CAVES.pieces[i]?.id;
      piece.visible = !isUp && !deeds.mended && id !== undefined && deeds.freed.includes(id);
    });
  }

  private changed({ phase }: TurtleNow, away: number): void {
    const { options } = this;
    const { x, z } = TURTLE.middle;
    if (away > HEARD_WITHIN) return;
    const tell = (words: string): void => {
      this.last = { words, until: this.seconds + LAST_WORD };
    };
    if (phase === 'stirs') {
      options.playAt('hullGroans', x, z);
      options.tremble();
      tell(this.by ? `${this.by} has pulled her through. Hold on!` : 'She is going over. Hold on!');
    } else if (phase === 'rolls' || phase === 'returns') {
      options.playAt('hullOver', x, z);
      options.tremble();
      if (phase === 'rolls') tell('Over she goes!');
    } else if (phase === 'up' && this.was === 'rolls') {
      options.tremble();
      tell('It is a boat. It always was.');
    } else if (phase === 'tires') options.playAt('hullGroans', x, z);
    else if (phase === 'lies' && this.was === 'returns')
      tell('She lies as before. Not a word to Blythe.');
  }

  /** The sea goes up all round her as she turns. */
  private churn(seconds: number): void {
    if (seconds < this.nextSplash) return;
    this.nextSplash = seconds + 0.09;
    for (let i = 0; i < 3; i++) {
      const [x = 0, z = 0] = HULL[Math.floor(Math.random() * HULL.length)] ?? [];
      const [atX, atZ] = [TURNTURTLE_AT.x + x, TURNTURTLE_AT.z + z];
      this.options.splash(atX, atZ, 9, 2.4);
      if (i === 0) this.options.ripple(atX, atZ);
    }
  }

  private build(): boolean {
    if (this.inside) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    const hull = models.spawn('isle-turtle-hull');
    const bow = models.spawn('isle-turtle-bow');
    const inside = models.spawn('isle-turtle-inside');
    inside.rotation.x = Math.PI;
    this.pivot.add(hull, bow, inside);
    this.bow = bow;
    this.inside = inside;
    this.belt = models.spawn('isle-turtle-belt');
    this.gangway = models.spawn('turtle-gangway');
    this.gangway.position.x = GANGWAY.x;
    this.group.add(this.belt, this.gangway);
    for (const { x, z } of TURTLE.oars) {
      const oar = models.spawn('turtle-oar');
      oar.position.set(x - TURNTURTLE_AT.x, 0.7, z - TURNTURTLE_AT.z);
      this.oars.push(oar);
      this.group.add(oar);
    }
    WASHED_UP.forEach(({ x, z, turn }, i) => {
      const piece = models.spawn('turtle-piece', i);
      piece.position.set(x, 0.5, z);
      piece.rotation.y = (turn * Math.PI) / 180;
      this.pieces.push(piece);
      this.group.add(piece);
    });
    this.layGrounds();
    const pool = ISLETS.flatMap(({ pools = [] }) => pools).find(
      ({ habitat }) => habitat === 'fish-well',
    );
    if (pool) {
      const steps = buildPools([pool], []);
      let done = steps.next();
      while (!done.done) done = steps.next();
      this.water = done.value;
      // Its corners are in the sea, and this group is round the place's middle.
      this.water.position.set(-TURNTURTLE_AT.x, 0, -TURNTURTLE_AT.z);
      this.group.add(this.water);
    }
    return true;
  }

  /** The two grounds one stands on. They are felt for by feet and never drawn. */
  private layGrounds(): void {
    const { models } = this.options;
    [0, Math.PI].forEach((turn, way) => {
      const ground = new THREE.Group();
      ground.position.set(0, KEEL.axis, KEEL.z);
      ground.rotation.x = turn;
      ground.add(models.spawn('isle-turtle-hull'));
      const laid: THREE.Object3D[] = [ground];
      if (way === 1) {
        const inside = models.spawn('isle-turtle-inside');
        inside.rotation.x = Math.PI;
        ground.add(inside);
        const gangway = models.spawn('turtle-gangway');
        gangway.position.x = GANGWAY.x;
        laid.push(gangway);
      }
      for (const one of laid) {
        one.visible = false;
        this.group.add(one);
        this.grounds[way as 0 | 1].push(one);
      }
    });
    this.group.updateMatrixWorld(true);
  }
}
