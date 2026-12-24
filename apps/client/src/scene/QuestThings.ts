import type { Puzzle, QuestSpot } from '@fishly/content';
import { FACES } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import {
  findBurst,
  glint,
  lightOut,
  lightsRound,
  type PuzzleLight,
  ROUND_EVERY,
  rightBurst,
  ringsUp,
  solvedBurst,
  stoneDust,
} from '../effects/bursts';
import { SPARK_STEP, type Sparks, stepOf } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { QuestPiece, QuestThing } from '../quests/QuestLog';
import { createRandom } from '../util/random';

/**
 * What quests put in the world for this player: things to pick up, plant or
 * look at, what stays behind afterwards, the pieces of the puzzles, and what
 * there is to see where a step sends them. The room decides all of it. This
 * draws what it says, and gives each touch its moment: a stone that grinds
 * round, or a bowl that rings.
 */

/**
 * Farther from the player than this nothing here is drawn, in metres. On the
 * widest and the tallest screens, from the top of a stair to its foot, about
 * 55 are seen. Islands are built from twice as far off as this (`SeaScene`),
 * so nothing is seen to come or go.
 */
export const SHOWN_WITHIN = 70;
/** Seconds before the ground at a spot is felt for again, when it was not there. */
const FEEL_EVERY = 0.5;
/** A player this near stands on the same ground, so it is there even if it is not felt. */
const BESIDE = 12;
/** A spot under the ground by more than this, in metres, is lifted to the top of it. */
const BURIED = 0.3;

/** How near a player must be for something to glint, in metres, and about how often it does, in seconds. */
const GLINTS_WITHIN = 14;
const GLINT_EVERY = 1.9;
/** A rod on show: how high its butt stands over the ground, and how much larger than in the hand, to be seen from afar. */
const STANDS = { foot: 0.7, scale: 1.3, tall: 2.6 } as const;
/** Where there is only the ground to look at, glints show as if something this big stood there. */
const BARE = { tall: 1.35, wide: 0.6 } as const;

/**
 * How far round a turning piece has come at each step, as a share of the way:
 * it sticks, gives and settles, as heavy stone does. It moves on the sparks'
 * clock, twelve steps a second, and not a little in every frame.
 */
const TURN_STEPS = [0.12, 0.38, 0.68, 0.9, 1] as const;
/** Seconds a piece takes to turn one on. If that is right, it lights up at the end of them. */
export const TURN_SECONDS = TURN_STEPS.length * SPARK_STEP;
/** How far a struck piece is tipped at each step, in radians: about a pixel at its rim. */
const SHAKE_STEPS = [0.13, -0.1, 0.07, -0.05, 0.02] as const;
const SHAKE_SECONDS = SHAKE_STEPS.length * SPARK_STEP;

/** Seconds a piece struck out of turn stays lit, before it and then the others go dark. */
const SPUTTER = 2 * SPARK_STEP;
/** Seconds within which every one of them is dark. */
export const DARK_WITHIN = 0.5;
/** Seconds from the touch that solves a puzzle to the first burst of light, and from each to the next. */
export const SOLVED_AFTER = 0.6;
const SOLVED_GAP = 0.17;
/** Farther from the player than this is off the screen, and no light is thrown there. */
const LIT_WITHIN = 45;

/** The light each kind of puzzle gives. */
const LIGHTS: Record<Puzzle['kind'], PuzzleLight> = { turn: 'gold', order: 'aqua' };

export interface QuestThingsOptions {
  models: ModelLibrary;
  sparks: Sparks;
  /** The height of the ground, once the island there is built. */
  groundAt: (x: number, z: number) => number | undefined;
}

/** Something that stands at a spot. */
interface Standing {
  spot: QuestSpot;
  root: THREE.Group;
  /** Whether there is ground under it: not until its island is built. */
  grounded: boolean;
  /** When to feel for the ground again, in page seconds. */
  feelAgain: number;
}

interface Thing extends Standing {
  /** The thing as the room has it. */
  now: QuestThing;
  /** When it glints next, in page seconds. */
  nextGlint: number;
}

interface Piece extends Standing {
  /** The piece as the room has it. */
  now: QuestPiece;
  /** The part that turns or rings, and its two versions. */
  top: THREE.Group;
  dark: THREE.Object3D;
  bright: THREE.Object3D;
  /** The way it faces, in eighths of a turn, counted on past a whole one. */
  face: number;
  /** A turn under way: the face it began from, and its age in seconds. */
  turning: { from: number; age: number } | undefined;
  /** Seconds since it was struck, while it shakes. */
  struck: number | undefined;
  /** Seconds left before its light goes out. */
  darkIn: number | undefined;
  /** Seconds left before it bursts with light. */
  burstIn: number | undefined;
}

interface Touch {
  puzzleId: string;
  index: number;
  wrong: boolean;
  solved: boolean;
}

/**
 * Where a piece at `from` ends when it is to face a way, in eighths of a turn
 * and counted on past a whole one: by the short way round, and forwards, the
 * way a touch turns it, when both are as long.
 */
export function faceAfter(from: number, facing: number): number {
  const on = (((facing - from) % FACES) + FACES) % FACES;
  return from + (on > FACES / 2 ? on - FACES : on);
}

export class QuestThings {
  readonly group = new THREE.Group();
  private readonly things = new Map<string, Thing>();
  private readonly pieces = new Map<string, Piece>();
  /** Touches since the last frame. They are seen to once the room's word on them is in. */
  private readonly touches: Touch[] = [];
  /** What waits for its models, which come with the file of its island. */
  private late: { things: QuestThing[]; pieces: QuestPiece[] } = { things: [], pieces: [] };
  /** Whether the ground was felt for in this frame. */
  private felt = false;
  /** When small lights that go round are thrown again, in page seconds. */
  private nextRound = 0;
  private readonly random = createRandom(53);

  constructor(private readonly options: QuestThingsOptions) {
    this.group.name = 'quest things';
  }

  /** What is drawn now, as `quest/spot` and `puzzle/piece`, for tests. */
  get shown(): string[] {
    return [...this.things, ...this.pieces]
      .filter(([, { root }]) => root.visible)
      .map(([key]) => key);
  }

  /**
   * What stands in the world now. Called after every word from the room; cheap
   * when nothing changed. A piece of a puzzle, once put up, stands for good.
   */
  set(things: readonly QuestThing[], pieces: readonly QuestPiece[]): void {
    for (const [key, { root }] of this.things) {
      if (things.some((thing) => thing.key === key)) continue;
      root.removeFromParent();
      this.things.delete(key);
    }
    this.late = {
      things: things.filter(({ model }) => model !== undefined && !this.has(model)),
      pieces: pieces.filter(({ puzzle }) => !this.has(puzzle.model)),
    };
    for (const thing of things) if (!this.late.things.includes(thing)) this.setThing(thing);
    for (const piece of pieces) {
      if (this.late.pieces.includes(piece)) continue;
      const key = `${piece.puzzle.id}/${piece.spot.id}`;
      const known = this.pieces.get(key);
      if (known) known.now = piece;
      else this.pieces.set(key, this.build(piece));
    }
  }

  /** Whether a model's file is here. */
  private has(model: string): boolean {
    const { models } = this.options;
    return models.holds(models.entry(model).group);
  }

  /** Puts up what waited for its models, once they are here. */
  private catchUp(): void {
    const { things, pieces } = this.late;
    const here = pieces.filter(({ puzzle }) => this.has(puzzle.model));
    const there = things.filter(({ model }) => model !== undefined && this.has(model));
    if (here.length + there.length === 0) return;
    for (const thing of there) this.setThing(thing);
    for (const piece of here) {
      this.pieces.set(`${piece.puzzle.id}/${piece.spot.id}`, this.build(piece));
    }
    this.late = {
      things: things.filter((thing) => !there.includes(thing)),
      pieces: pieces.filter((piece) => !here.includes(piece)),
    };
  }

  /** A spot was seen to: a burst there. */
  used(x: number, z: number): void {
    const { groundAt, sparks } = this.options;
    const there = [...this.things.values()].find(({ spot }) => spot.x === x && spot.z === z);
    const ground = there?.root.position.y ?? groundAt(x, z) ?? 0.5;
    findBurst(sparks, x, ground + 0.4, z);
  }

  /** A step ended where there is something to see: a burst of gold light in the air there. */
  flare(x: number, y: number, z: number): void {
    solvedBurst(this.options.sparks, x, y, z, 'gold');
  }

  /**
   * A piece was touched: it turns with a grind of dust, or rings. A wrong one
   * puts out every light, and one that solves the puzzle is the big moment.
   */
  touched(
    puzzleId: string,
    index: number,
    { wrong, solved }: { wrong?: true | undefined; solved?: true | undefined },
  ): void {
    this.touches.push({ puzzleId, index, wrong: wrong === true, solved: solved === true });
  }

  /** A piece hums by itself for a moment: the tune, as somebody asked to hear it. */
  sing(puzzleId: string, index: number): void {
    for (const piece of this.pieces.values()) {
      if (piece.now.puzzle.id !== puzzleId || piece.now.index !== index) continue;
      piece.struck = 0;
      piece.darkIn = 0.5;
      this.throwFrom(piece, 'rings');
    }
  }

  /**
   * The room is left, and with it whatever there was to find. The pieces of
   * puzzles stay as they are: the walk map always has them in the way.
   */
  clear(): void {
    for (const { root } of this.things.values()) root.removeFromParent();
    this.things.clear();
    this.late.things = [];
    this.touches.length = 0;
  }

  /**
   * Call every frame. `delta` is how far what is drawn moves on, and `seconds`
   * the page's clock. `lights` says where small ones go round at this hour. It
   * is asked only when they are thrown again, a few times a second.
   */
  update(
    delta: number,
    seconds: number,
    player: { x: number; z: number },
    lights?: () => readonly { x: number; y: number; z: number }[],
  ): void {
    this.felt = false;
    if (this.late.things.length + this.late.pieces.length > 0) this.catchUp();
    for (const thing of this.things.values()) {
      const away = this.show(thing, seconds, player);
      if (away === undefined || away > GLINTS_WITHIN) continue;
      if (!(thing.now.open || thing.now.onShow) || seconds < thing.nextGlint) continue;
      thing.nextGlint = seconds + GLINT_EVERY * (0.7 + this.random() * 0.6);
      this.twinkle(thing);
    }
    for (const piece of this.pieces.values()) this.show(piece, seconds, player);
    for (const touch of this.touches.splice(0)) this.answer(touch, player);
    for (const piece of this.pieces.values()) this.move(piece, delta);
    if (!lights || seconds < this.nextRound) return;
    this.nextRound = seconds + ROUND_EVERY;
    for (const { x, y, z } of lights()) {
      if (Math.hypot(x - player.x, z - player.z) > LIT_WITHIN) continue;
      lightsRound(this.options.sparks, x, y, z, seconds);
    }
  }

  // -------------------------------------------------------- what stands there

  private setThing(now: QuestThing): void {
    const known = this.things.get(now.key);
    if (known && known.now.model === now.model) {
      known.now = now;
      return;
    }
    const thing = known ?? { ...this.stand(now.spot), now, nextGlint: 0 };
    thing.now = now;
    thing.root.rotation.y = ((now.spot.turn ?? 0) * Math.PI) / 180;
    thing.root.scale.setScalar(now.scale ?? 1);
    // The library shares its shapes between everything it gives out, so there
    // is nothing of the old model to throw away.
    thing.root.clear();
    if (now.model !== undefined) {
      const { models } = this.options;
      const model = models.spawn(now.model, now.variant);
      thing.root.add(model);
      if (now.onShow) {
        // A rod is built lying along +z, as a hand holds it.
        model.rotation.x = -Math.PI / 2 + ((now.lean ?? 0) * Math.PI) / 180;
        // Its shape is drawn from its side: it is turned about itself where that side would not be seen.
        const away = Math.abs(Math.cos(((now.spot.turn ?? 0) * Math.PI) / 180 - Math.PI / 4));
        model.rotation.z = away > 0.7 ? Math.PI / 2 : 0;
        model.position.y = STANDS.foot;
        model.scale.setScalar(STANDS.scale);
        thing.root.add(models.spawn('rod-stand'));
      }
    }
    this.things.set(now.key, thing);
  }

  private build(piece: QuestPiece): Piece {
    const { puzzle, spot, facing, lit } = piece;
    const { models } = this.options;
    const standing = this.stand(spot);
    const top = new THREE.Group();
    top.position.y = puzzle.lift;
    const dark = models.spawn(puzzle.model);
    const bright = models.spawn(puzzle.model, 1);
    dark.visible = !lit;
    bright.visible = lit;
    top.add(dark, bright);
    standing.root.add(models.spawn(`${puzzle.model}-base`), top);
    standing.root.scale.setScalar(spot.scale ?? 1);
    return {
      ...standing,
      now: piece,
      top,
      dark,
      bright,
      face: facing,
      turning: undefined,
      struck: undefined,
      darkIn: undefined,
      burstIn: undefined,
    };
  }

  /** Somewhere for something to stand, not drawn until its island is known to be there. */
  private stand(spot: QuestSpot): Standing {
    const root = new THREE.Group();
    root.position.set(spot.x, spot.y, spot.z);
    root.visible = false;
    this.group.add(root);
    return { spot, root, grounded: false, feelAgain: 0 };
  }

  /**
   * Draws something only while the player is near and its island is built.
   * Gives how far off it is, or nothing when it is not drawn.
   */
  private show(
    one: Standing,
    seconds: number,
    player: { x: number; z: number },
  ): number | undefined {
    const away = Math.hypot(one.spot.x - player.x, one.spot.z - player.z);
    // An island left behind is taken down, so its ground is felt for afresh on coming back.
    if (away > SHOWN_WITHIN) one.grounded = false;
    else if (!one.grounded) this.feel(one, seconds, away);
    one.root.visible = one.grounded;
    return one.grounded ? away : undefined;
  }

  /**
   * Feels for the ground under a spot. That is slow, about a millisecond, so
   * only one spot is felt for in a frame.
   */
  private feel(one: Standing, seconds: number, away: number): void {
    if (this.felt || seconds < one.feelAgain) return;
    this.felt = true;
    one.feelAgain = seconds + FEEL_EVERY;
    const { spot, root } = one;
    const ground = this.options.groundAt(spot.x, spot.z);
    one.grounded = ground !== undefined || away < BESIDE;
    // The game data has the height, which may be a dock's or a rail's with the
    // land far below. The ground is only gone by where it would cover the thing.
    if (ground !== undefined && ground > spot.y + BURIED) root.position.y = ground;
  }

  /** One glint: just over what stands there, or anywhere about the spot when nothing does. */
  private twinkle({ now: { model, onShow }, root }: Thing): void {
    const isAnywhere = model === undefined || onShow;
    const { tall, wide } = onShow
      ? { tall: STANDS.tall, wide: 0.1 }
      : model === undefined
        ? BARE
        : this.sizeOf(model);
    const up = isAnywhere ? tall * (0.25 + this.random() * 0.75) : tall + 0.15;
    const across = (this.random() * 2 - 1) * wide;
    const along = (this.random() * 2 - 1) * wide;
    const { x, y, z } = root.position;
    glint(this.options.sparks, x + across, y + up, z + along);
  }

  /** How high a model reaches, and how far out from its middle. */
  private sizeOf(model: string): { tall: number; wide: number } {
    const [x, y, z] = this.options.models.entry(model).variants[0]?.max ?? [0, 0, 0];
    return { tall: y, wide: Math.min(x, z) };
  }

  // -------------------------------------------------------------- the puzzles

  /** What a touch sets going, by what the room said of it. */
  private answer(
    { puzzleId, index, wrong, solved }: Touch,
    player: { x: number; z: number },
  ): void {
    const all = [...this.pieces.values()].filter(({ now }) => now.puzzle.id === puzzleId);
    const hit = all.find(({ now }) => now.index === index);
    if (!hit) return;
    const away = ({ spot }: Piece): number => Math.hypot(spot.x - hit.spot.x, spot.z - hit.spot.z);
    const nearestFirst = all.sort((a, b) => away(a) - away(b));
    if (hit.now.puzzle.kind === 'turn') {
      hit.turning = { from: turned(hit), age: 0 };
      this.throwFrom(hit, 'dust');
    } else {
      hit.struck = 0;
      hit.darkIn = undefined;
      if (!wrong) this.throwFrom(hit, 'rings');
    }
    if (wrong) {
      // The one just struck rings for a moment, then every light goes out, away from it.
      const lit = nearestFirst.filter((piece) => piece === hit || piece.bright.visible);
      const gap = (DARK_WITHIN - SPUTTER) / Math.max(1, lit.length - 1);
      lit.forEach((piece, i) => {
        piece.darkIn = SPUTTER + gap * i;
      });
    }
    if (solved) {
      nearestFirst
        .filter(({ spot }) => Math.hypot(spot.x - player.x, spot.z - player.z) <= LIT_WITHIN)
        .forEach((piece, i) => {
          piece.burstIn = SOLVED_AFTER + SOLVED_GAP * i;
        });
    }
  }

  /** Moves a piece on towards how the room has it. */
  private move(piece: Piece, delta: number): void {
    const { now, top, turning } = piece;
    // Unless it was touched it is not seen to turn: on joining, it simply stands so.
    piece.face = faceAfter(piece.face, now.facing);
    if (turning) {
      turning.age += delta;
      if (turning.age >= TURN_SECONDS) {
        piece.turning = undefined;
        if (now.lit) this.throwFrom(piece, 'right');
      }
    }
    if (piece.struck !== undefined) {
      piece.struck += delta;
      if (piece.struck >= SHAKE_SECONDS) piece.struck = undefined;
    }
    if (piece.darkIn !== undefined) {
      piece.darkIn -= delta;
      if (piece.darkIn <= 0) {
        piece.darkIn = undefined;
        // It may have been struck again meanwhile, in its turn.
        if (!now.lit) this.throwFrom(piece, 'out');
      }
    }
    if (piece.burstIn !== undefined) {
      piece.burstIn -= delta;
      if (piece.burstIn <= 0) {
        piece.burstIn = undefined;
        if (now.puzzle.kind === 'order') piece.struck = 0;
        this.throwFrom(piece, 'solved');
      }
    }

    // It lights up once it has come round, and is dark as soon as it turns away.
    const lit = now.lit ? !piece.turning : piece.darkIn !== undefined;
    piece.dark.visible = !lit;
    piece.bright.visible = lit;
    const tip =
      piece.struck === undefined
        ? 0
        : (SHAKE_STEPS[stepOf(piece.struck, SHAKE_SECONDS, SHAKE_STEPS.length)] ?? 0);
    top.rotation.set(tip * 0.6, (turned(piece) * 2 * Math.PI) / FACES, tip);
  }

  /** Sparks from a piece, if it is drawn. */
  private throwFrom(
    { now: { puzzle }, root, spot: { x, z } }: Piece,
    what: 'dust' | 'rings' | 'right' | 'out' | 'solved',
  ): void {
    if (!root.visible) return;
    const { sparks } = this.options;
    const { tall, wide } = this.sizeOf(puzzle.model);
    const seam = root.position.y + puzzle.lift;
    const top = seam + tall;
    const light = LIGHTS[puzzle.kind];
    switch (what) {
      case 'dust':
        stoneDust(sparks, x, seam, z, wide);
        break;
      case 'rings':
        ringsUp(sparks, x, top, z, wide * 0.85);
        break;
      case 'right':
        rightBurst(sparks, x, top, z, light);
        break;
      case 'out':
        lightOut(sparks, x, top, z, wide * 0.85);
        break;
      case 'solved':
        solvedBurst(sparks, x, top, z, light);
        break;
    }
  }
}

/** The way a piece is turned just now, in eighths of a turn. */
function turned({ face, turning }: Piece): number {
  if (!turning) return face;
  const share = TURN_STEPS[stepOf(turning.age, TURN_SECONDS, TURN_STEPS.length)] ?? 1;
  return turning.from + (face - turning.from) * share;
}
