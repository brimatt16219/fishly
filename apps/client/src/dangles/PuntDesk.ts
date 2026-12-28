import type { Boat, PuntRules } from '@fishly/content';
import {
  isOpenCloud,
  nearLadder,
  type Pose,
  PUNT_PROBLEMS,
  type PuntDrift,
  type PuntMessage,
  type PuntRequest,
  type PuntSeen,
  puntId,
  puntIndex,
  puntStep,
  type QuestRecord,
  sheetFor,
} from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import type { Carrier } from '../boats/Boats';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PuntSea } from './PuntSea';

/** Seconds between two words to the room of where it is. */
const TELLS_EVERY = 0.1;
/** Others that are farther than this from where they are drawn are put there at once, in metres. */
const JUMPS = 6;
/** Seconds after a sheet in which there is nothing to press: a second press would send one home. */
const HAULS = 2;
/** Nearer than this to the end of the cloud it is said that it ends, once. */
const EDGE = 1.5;

interface Spot {
  x: number;
  z: number;
}

export interface PuntStage {
  rules: PuntRules;
  models: ModelLibrary;
  /** Makes what draws a thing, before it is shown (`PixelPipeline.prepare`). */
  prepare: (thing: THREE.Object3D) => Promise<void>;
  ask: (request: PuntRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: 'plankDown' | 'pickUp' | 'cloudStirs') => void;
  darken: (seconds: number) => void;
  /** Puts away whatever is in hand before something is asked for. */
  before: () => void;
  nameOf: (id: string) => string | undefined;
  ownId: () => string | undefined;
  quests: () => Iterable<Pick<QuestRecord, 'quest' | 'step' | 'count' | 'done'>>;
  /** Whether a spot lies in the bank of cloud that the jetty goes out into. */
  inBank: (spot: Spot) => boolean;
}

export interface PuntUse {
  label: string;
  away: number;
  use: () => void;
  also?: { label: string; use: () => void };
}

export interface PuntFrame {
  seconds: number;
  delta: number;
  dark: number;
  aboard: string | undefined;
  /** Keys and stick, over the world, up to 1. */
  push: Spot;
  /** Something is on the line: it lies still. */
  isBusy: boolean;
  /** The player is in the room of the isles. */
  isThere: boolean;
}

/** One of them as `Boats` has it: something that carries players and that nobody ties up to. */
class Hull implements Carrier {
  readonly id: string;
  readonly boat: Boat;
  readonly at: Pose;
  readonly isKnown = true;
  readonly parts = 0;
  goes = false;
  crew: readonly string[] = [];
  heard: PuntDrift;
  heardAt = 0;

  constructor(
    rules: PuntRules,
    readonly index: number,
    readonly root: THREE.Group,
  ) {
    this.id = puntId(rules, index);
    this.boat = rules.body;
    this.at = { ...(rules.moors[index] ?? { x: 0, z: 0, facing: 0 }) };
    this.heard = { ...this.at, vx: 0, vz: 0 };
  }

  covers(): boolean {
    return false;
  }

  hitched(): Pose {
    return this.at;
  }
}

/**
 * The punts of the sea of clouds at this page: getting in and out, the pole, and what there is
 * to do from one. The room decides all of it (`apps/server/src/room/Punts.ts`).
 */
export class PuntDesk {
  readonly sea: PuntSea;
  readonly hulls: readonly Hull[];
  private seconds = 0;
  private index: number | undefined;
  /** The player's own, as this page poles it, now and one step before. */
  private drift: PuntDrift | undefined;
  private before: PuntDrift | undefined;
  private over = 0;
  private toldAt = 0;
  private wasStill = true;
  private wasAtEdge = false;
  private hauledAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly stage: PuntStage) {
    this.sea = new PuntSea(stage.rules, stage.models, stage.prepare);
    this.hulls = this.sea.hulls.map((root, i) => new Hull(stage.rules, i, root));
  }

  get group(): THREE.Group {
    return this.sea.group;
  }

  private get own(): Hull | undefined {
    return this.index === undefined ? undefined : this.hulls[this.index];
  }

  get isIn(): boolean {
    return this.index !== undefined;
  }

  /** Whether keys and stick move it, and not whoever sits in it. */
  get steers(): boolean {
    const [pole] = this.own?.crew ?? [];
    return pole !== undefined && pole === this.stage.ownId();
  }

  carries(ownerId: string | undefined): boolean {
    return puntIndex(this.stage.rules, ownerId) !== undefined;
  }

  /** Whether a line out of it comes down in cloud. Nothing for whoever is in none. */
  isOpen(x: number, z: number): boolean | undefined {
    return this.isIn ? isOpenCloud(this.stage.rules, { x, z }) : undefined;
  }

  /** How high the cloud stands at a spot, for a bobber: all round whoever is out on it, and at others' lines. */
  levelAt(x: number, z: number): number | undefined {
    const { rules } = this.stage;
    if (Math.hypot(x - rules.middle.x, z - rules.middle.z) > rules.radius + 4) return undefined;
    if (this.isIn) return isOpenCloud(rules, { x, z }) ? rules.y : undefined;
    const isOut = this.hulls.some(
      ({ crew, at }) => crew.length > 0 && Math.hypot(at.x - x, at.z - z) < 14,
    );
    return isOut && !this.stage.inBank({ x, z }) && isOpenCloud(rules, { x, z })
      ? rules.y
      : undefined;
  }

  /** Where somebody is out of doors who is out here. */
  get outside(): Spot | undefined {
    return this.isIn ? this.stage.rules.outside : undefined;
  }

  /** What to know just now, where the goal's line stands. */
  get goal(): string | undefined {
    if (!this.isIn) return undefined;
    if (!this.steers) return 'Another hand has the pole';
    const { quest, spots } = this.stage.rules.sheets;
    for (const one of this.stage.quests())
      if (one.quest === quest && one.step === 0 && !one.done)
        return `A white sheet on a white cloud: ${one.count}/${spots.length}`;
    return this.own?.goes ? undefined : 'Cast into the cloud, or push off';
  }

  /** The sheets that are in, for as long as the errand is not over. */
  private get brought(): { count: number; punt: number } | undefined {
    if (this.index === undefined) return undefined;
    const { quest, spots } = this.stage.rules.sheets;
    for (const one of this.stage.quests())
      if (one.quest === quest && !one.done)
        return { count: one.step === 0 ? one.count : spots.length, punt: this.index };
    return undefined;
  }

  // ------------------------------------------------------------ what the room says

  hear(message: PuntMessage): void {
    const { say, play, darken } = this.stage;
    switch (message.type) {
      case 'out':
        this.told(message.punts);
        return;
      case 'put': {
        const { x, z, facing } = message;
        this.drift = { x, z, vx: 0, vz: 0, facing };
        this.before = this.drift;
        const { own } = this;
        if (own) Object.assign(own.at, { x, z, facing });
        return;
      }
      case 'back':
        darken(0.6);
        if (message.why === 'idle') {
          play('cloudStirs');
          say('The cloud grew tired of waiting, and has put you back.', 6);
        }
        return;
      case 'refused':
        say(PUNT_PROBLEMS[message.problem] ?? '', 4);
        return;
    }
  }

  private told(punts: readonly PuntSeen[]): void {
    const { rules } = this.stage;
    for (const hull of this.hulls) {
      const seen = punts.find(([index]) => index === hull.index);
      const moor = rules.moors[hull.index];
      if (!seen) {
        hull.crew = [];
        if (moor) hull.heard = { ...moor, vx: 0, vz: 0 };
        if (moor) Object.assign(hull.at, moor);
        continue;
      }
      const [, x, z, vx, vz, facing, crew] = seen;
      hull.crew = crew;
      hull.heard = { x, z, vx, vz, facing };
      hull.heardAt = this.seconds;
      if (Math.hypot(hull.at.x - x, hull.at.z - z) > JUMPS && hull !== this.own)
        Object.assign(hull.at, { x, z, facing });
    }
  }

  left(): void {
    this.told([]);
    this.index = undefined;
    this.drift = undefined;
    this.sea.hide();
  }

  // ------------------------------------------------------------ what there is to do

  private asks(request: PuntRequest, sound?: 'plankDown' | 'pickUp' | 'cloudStirs'): () => void {
    return () => {
      this.stage.before();
      if (sound) this.stage.play(sound);
      this.stage.ask(request);
    };
  }

  /** On the jetty, at the ladder. */
  boardUse(x: number, z: number): PuntUse | undefined {
    const { rules, nameOf } = this.stage;
    const away = Math.hypot(rules.board.x - x, rules.board.z - z);
    if (away > rules.board.reach) return undefined;
    const isFree = this.hulls.some(({ crew }) => crew.length === 0);
    const friend = this.hulls.find(({ crew, at }) => crew.length === 1 && nearLadder(rules, at));
    const alone = { label: 'Take a punt', use: this.asks({ type: 'in' }, 'plankDown') };
    if (!friend) return { ...alone, away };
    const name = nameOf(friend.crew[0] ?? '');
    const along = {
      label: name ? `Get in with ${name}` : 'Get in there',
      use: this.asks({ type: 'in', punt: friend.index }, 'plankDown'),
    };
    return isFree ? { ...along, away, also: alone } : { ...along, away };
  }

  /** In one. */
  use(): PuntUse | undefined {
    const { own } = this;
    const { rules, quests } = this.stage;
    if (!own || this.seconds - this.hauledAt < HAULS) return undefined;
    const sheet = sheetFor(rules, quests());
    const back = {
      label: 'Let the cloud take you back',
      use: this.asks({ type: 'home' }, 'cloudStirs'),
    };
    if (sheet && Math.hypot(sheet.x - own.at.x, sheet.z - own.at.z) <= rules.sheets.reach)
      return {
        label: 'Haul in the sheet',
        away: 0,
        use: () => {
          this.hauledAt = this.seconds;
          this.asks({ type: 'sheet' }, 'pickUp')();
        },
        also: back,
      };
    if (nearLadder(rules, own.at))
      return { label: 'Up the ladder', away: 0, use: this.asks({ type: 'out' }, 'plankDown') };
    return { ...back, away: 0 };
  }

  // ------------------------------------------------------------ every frame

  /** Before the boats are drawn: everybody aboard is placed by where theirs is. */
  walk(frame: PuntFrame): void {
    const { seconds, delta, isThere } = frame;
    const { rules, quests, inBank } = this.stage;
    this.seconds = seconds;
    const index = puntIndex(rules, frame.aboard);
    if (index !== this.index) {
      this.index = index;
      this.drift = undefined;
      this.over = 0;
      this.wasStill = true;
    }
    const { own } = this;
    if (own) {
      this.drift ??= { ...own.heard };
      this.before ??= this.drift;
    } else this.before = undefined;
    for (const hull of this.hulls) {
      if (hull.crew.length === 0 && hull !== own) hull.goes = false;
      else if (hull === own && this.steers)
        this.pole(own, frame.isBusy ? { x: 0, z: 0 } : frame.push, delta);
      else {
        this.follow(hull, delta);
        if (hull !== own) continue;
        // Whoever takes the pole over goes on from where it is, not from where they got in.
        this.drift = undefined;
        this.before = undefined;
      }
    }
    if (!isThere && !own) {
      if (this.group.visible) this.sea.hide();
      return;
    }
    this.sea.update({
      ...{ seconds, delta, dark: frame.dark, isAboard: own !== undefined, inBank },
      punts: this.hulls.map(({ at }) => at),
      sheet: sheetFor(rules, quests()),
      brought: this.brought,
    });
  }

  private pole(own: Hull, push: Spot, delta: number): void {
    const { rules, ask, say } = this.stage;
    const step = 1 / rules.steps;
    let at = this.drift ?? own.heard;
    this.over = Math.min(this.over + delta, 0.25);
    while (this.over >= step) {
      this.over -= step;
      this.before = at;
      at = puntStep(rules, at, push);
    }
    this.drift = at;
    const was = this.before ?? at;
    const share = this.over / step;
    own.at.x = was.x + (at.x - was.x) * share;
    own.at.z = was.z + (at.z - was.z) * share;
    own.at.facing = was.facing + (at.facing - was.facing) * share;
    const pace = Math.hypot(at.vx, at.vz);
    own.goes = pace > rules.still;
    const isAtEdge = Math.hypot(at.x - rules.middle.x, at.z - rules.middle.z) > rules.radius - EDGE;
    if (isAtEdge && !this.wasAtEdge)
      say('The cloud gets thin here. One can see fish through it.', 4);
    this.wasAtEdge = isAtEdge;
    const isStill = pace < 0.03;
    if (this.seconds - this.toldAt < TELLS_EVERY || (isStill && this.wasStill)) return;
    this.toldAt = this.seconds;
    this.wasStill = isStill;
    if (isStill) this.drift = { ...at, vx: 0, vz: 0 };
    ask({ type: 'helm', ...this.drift });
  }

  /** One that somebody else poles: where it was last heard of, and on by how fast it went. */
  private follow(hull: Hull, delta: number): void {
    const { heard, at } = hull;
    const since = Math.min(0.3, Math.max(0, this.seconds - hull.heardAt));
    const share = Math.min(1, delta * 9);
    at.x += (heard.x + heard.vx * since - at.x) * share;
    at.z += (heard.z + heard.vz * since - at.z) * share;
    const turn = heard.facing - at.facing;
    at.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * share;
    hull.goes = Math.hypot(heard.vx, heard.vz) > this.stage.rules.still;
  }
}
