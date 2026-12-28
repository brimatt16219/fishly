import {
  INSIDE_ROOMS,
  INSIDES,
  type Inside,
  inRoom,
  LENDING,
  type Motes,
  type PlacedRoom,
  type RoomLook,
} from '@fishly/content';
import {
  bookByRoom,
  DARK_SECONDS,
  type Done,
  type DoorMessage,
  type DoorRequest,
  hasDone,
  insideAt,
  isOpen,
  isWalkedInto,
  outOf,
  type Threshold,
  thresholdsOf,
  wayThrough,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import { CAMERA_PITCH } from '../render/CameraRig';
import type { RoomsWanted } from '../scene/SeaScene';
import type { LampSpot } from '../sky/lamps';
import type { RoomLight } from '../sky/Sky';

/** What stands at a door out in the world is sent for from this near, and the room behind it built. */
const FETCH_WITHIN = 22;
const BUILD_WITHIN = 11;
/** Seconds a door's answer is waited for in the dark, at most. */
const ANSWER_WITHIN = 2;
/** How strongly the lamps of a room shine, where it does not say. */
const LAMPS_LIT = 0.55;
/** The most the camera comes nearer for a small room, and how much of the picture is left free round it. */
const CLOSEST = 2;
const FREE = 0.96;
/** How steeply the camera looks down: across the picture a floor is as wide as it is, and up it this much. */
const UP = Math.sin(CAMERA_PITCH);
const TALL = Math.cos(CAMERA_PITCH);
/** Motes are let go this far round the player, where they have no place of their own. */
const MOTES_WITHIN = 9;
/** What going through sounds like. */
const SOUNDS = {
  door: 'latch',
  stairs: 'latch',
  ladder: 'ropeCreak',
  lift: 'cupLift',
  crawl: 'crawl',
  slide: 'crawl',
  page: 'turnPage',
} as const satisfies Record<string, Effect>;

export interface InsideShowOptions {
  sparks: Sparks;
  play: (effect: Effect) => void;
  playAt: (effect: Effect, x: number, z: number) => void;
  /** What the player has done, for doors and for rooms that change by it. */
  done: () => Done;
  /** Whether the spirit bell has a room standing as it was. */
  past?: () => boolean;
  /** How a room looks that is another in every dream (`caldera/DreamShow.ts`). */
  dreamt?: (room: string) => Partial<RoomLook> | undefined;
  ask: (request: DoorRequest) => void;
  /** A door that takes its time, with a show of its own (`dangles`): it is only asked for. */
  waits?: (door: string) => boolean;
  /** The door that wants the word of the night: asks for it, if anybody is behind it now, and says it. */
  word?: { ask: () => boolean; said: () => void };
  say: (words: string) => void;
  /** Darkens the picture for so many seconds, from now. */
  darken: (seconds: number) => void;
}

/**
 * The insides of the sea, as the page has them: which room the player is in,
 * how it looks and sounds, and its doors. The walls, floors and water of a
 * room are built by `SeaScene` like any other place.
 */
export class InsideShow {
  readonly doors: readonly Threshold[] = thresholdsOf(INSIDES, INSIDE_ROOMS);
  private readonly options: InsideShowOptions;
  /** The door that was asked for last, until the room has answered. */
  private asked: { door: string; until: number } | undefined;
  private readonly due = new Map<object, number>();
  private readonly ramps = new Map<Motes, THREE.Color[]>();
  private readonly dark = new THREE.Color();
  private readonly middle = new THREE.Vector3();

  constructor(options: InsideShowOptions) {
    this.options = options;
  }

  /** The room a spot is in, if any. */
  at({ x, z }: { x: number; z: number }): PlacedRoom | undefined {
    return insideAt(INSIDE_ROOMS, x, z);
  }

  /** How a room looks to this player now. */
  lookOf({ room }: PlacedRoom): RoomLook {
    const { look, turns = [], past } = room;
    const done = turns.length > 0 ? this.options.done() : undefined;
    let now = look;
    for (const turn of turns) {
      if (done && hasDone(turn.once, done)) now = { ...now, ...turn.look };
    }
    if (past && this.options.past?.()) return { ...now, ...past.look };
    const dreamt = this.options.dreamt?.(room.id);
    return dreamt ? { ...now, ...dreamt } : now;
  }

  /** The same as the sky takes it. */
  lightOf(place: PlacedRoom): RoomLight {
    const { light, soft, lamps, lampsLit = LAMPS_LIT } = this.lookOf(place);
    return {
      light: light.color,
      strength: light.strength,
      lamps: lampsLit,
      ...(lamps !== undefined && { lampColor: lamps }),
      above: soft.above,
      below: soft.below,
      ambient: soft.strength,
    };
  }

  /**
   * How a room is looked at. One that fits into the picture is seen whole, from
   * as near as that allows, and the camera rests on its middle. In a larger one
   * it goes with the player. `span` is what the picture shows at the usual view.
   */
  frame(
    { room, sea }: PlacedRoom,
    span: { width: number; height: number },
  ): { zoom: number; middle?: THREE.Vector3 } {
    const { shell, wall, floor } = room.shape;
    if (room.view) {
      const { zoom, down } = room.view;
      return { zoom, middle: this.middle.set(sea.x, floor - down, sea.z) };
    }
    // Turned any way round.
    const wide = 2 * Math.max(...shell.map(([x, z]) => Math.hypot(x, z)));
    const tall = wide * UP + wall * TALL;
    const fits = Math.min((span.width * FREE) / wide, (span.height * FREE) / tall);
    if (fits < 1) return { zoom: 1 };
    const zoom = Math.min(CLOSEST, Math.floor(fits));
    return { zoom, middle: this.middle.set(sea.x, floor + (wall * TALL) / 2 - 0.3, sea.z) };
  }

  /** The lights that this player has lit in the room they are in, beside those that always shine there. */
  lit({ room, sea }: PlacedRoom): LampSpot[] {
    const done = this.options.done();
    return (room.turns ?? [])
      .filter(({ once }) => hasDone(once, done))
      .flatMap(({ shines = [] }) => shines)
      .map(({ x, y, z, color }) =>
        Object.assign(new THREE.Vector3(sea.x + x, y, sea.z + z), { color }),
      );
  }

  /** What is seen past the walls of a room. */
  darkOf(place: PlacedRoom): THREE.Color {
    return this.dark.set(this.lookOf(place).dark);
  }

  /** Where somebody is out of doors: before the way in, for whoever is in a room. */
  outside(at: { x: number; z: number }): { x: number; z: number } | undefined {
    const place = this.at(at);
    return place && outOf(this.doors, place.room.id);
  }

  /** The door to take towards a spot in another room or out of doors. Nothing if it is on the same floor. */
  wayTo(
    from: { x: number; z: number },
    to: { x: number; z: number },
  ): { x: number; z: number; reach: number } | undefined {
    const here = this.at(from)?.room.id;
    const there = this.at(to)?.room.id;
    if (here === there) return undefined;
    // A door that is dry for a few seconds is led to all the while: one waits before it.
    const { book, ...rest } = this.options.done();
    const read = bookByRoom(LENDING, there)?.id;
    const done = { ...rest, wave: true, book: read };
    const way = wayThrough(this.doors, { room: here, ...from }, there, done);
    // To the picture of a book by way of its shelf, or of the box for the one that is out.
    if (here !== LENDING.room || !read || read === book) return way;
    const next = book ? LENDING.box : LENDING.shelves[read];
    return { ...inRoom(LENDING.room, next.x, next.z), reach: LENDING.reach };
  }

  /** The files and the rooms to have ready for a player at a spot: the one they are in, and those behind doors near them. */
  wanted(at: { x: number; z: number }): { packs: string[]; rooms: RoomsWanted } {
    const here = this.at(at);
    // What is behind a word is sent for once they have it: everybody passes the old boat.
    const isWaited = ({ door, side }: Threshold): boolean =>
      side === 'b' || !door.opens?.word || this.options.done().word === true;
    const near = this.doors
      .filter((one) => one.room === here?.room.id && isWaited(one))
      .filter(
        ({ x, z, inside }) =>
          Math.hypot(x - at.x, z - at.z) < (here ? 60 : (inside.sentWithin ?? FETCH_WITHIN)),
      );
    const packOf = ({ pack }: Inside): string => `inside-${pack}`;
    const rooms = near
      .filter(({ x, z }) => Math.hypot(x - at.x, z - at.z) < BUILD_WITHIN)
      .flatMap(({ to }) => to.room ?? []);
    return {
      packs: [...new Set(near.map(({ inside }) => packOf(inside)))],
      rooms: { ...(here && { here: here.room.id }), near: rooms },
    };
  }

  /** The room has put the player somewhere: whatever was asked is answered. */
  arrived(): void {
    this.asked = undefined;
  }

  hear({ problem }: DoorMessage): void {
    const door = this.doors.find((one) => one.door.id === this.asked?.door)?.door;
    this.asked = undefined;
    if (problem === 'shut') this.options.say(door?.shut ?? 'It is shut.');
    else if (problem === 'trading') this.options.say('Finish your trade first.');
  }

  /** Whether the picture stays dark for a door that has not been answered yet. */
  isWaiting(seconds: number): boolean {
    return this.asked !== undefined && seconds < this.asked.until;
  }

  /** Goes through a door, or says why it does not open. */
  go(threshold: Threshold, seconds: number): void {
    if (this.isWaiting(seconds)) return;
    const { door, side } = threshold;
    if (!isOpen(threshold, this.options.done())) {
      if (door.opens?.word && this.options.word?.ask()) {
        this.options.play('latch');
        return;
      }
      this.options.play('rattle');
      this.options.say(door.shut ?? 'It is shut.');
      return;
    }
    if (this.options.waits?.(door.id)) {
      this.options.play('latch');
      this.options.ask({ type: 'through', door: door.id, side });
      return;
    }
    this.asked = { door: door.id, until: seconds + ANSWER_WITHIN };
    if (door.opens?.word && side === 'a') this.options.word?.said();
    this.options.play(SOUNDS[door.kind]);
    this.options.darken(DARK_SECONDS[door.kind]);
    this.options.ask({ type: 'through', door: door.id, side });
  }

  /** Walks a player on through the open door they have stepped into, if they have. */
  walk(at: { x: number; z: number }, seconds: number): boolean {
    if (this.isWaiting(seconds) || !this.at(at)) return false;
    const done = this.options.done();
    const into = this.doors.find(
      (one) =>
        isWalkedInto(one) &&
        Math.hypot(one.x - at.x, one.z - at.z) <= one.reach &&
        isOpen(one, done),
    );
    if (!into) return false;
    this.go(into, seconds);
    return true;
  }

  /** The doors that a tale opens, and has. */
  openedByTales(): Threshold[] {
    const done = this.options.done();
    return this.doors.filter(
      (one) => one.side === 'a' && one.door.opens?.quest && isOpen(one, done),
    );
  }

  /** Whether a door shows its button now. */
  hasButton(threshold: Threshold): boolean {
    // Where a rainbow stands there is nothing at all without one, nor on a bare lectern.
    const { weather, book } = threshold.door.opens ?? {};
    if ((weather || book) && !isOpen(threshold, this.options.done())) return false;
    return !isWalkedInto(threshold) || !isOpen(threshold, this.options.done());
  }

  /** What drifts and sounds in the room the player is in. Call every frame. */
  update(delta: number, seconds: number, player: { x: number; y: number; z: number }): void {
    const place = this.at(player);
    if (!place) {
      this.due.clear();
      return;
    }
    const { motes = [], sounds = [] } = this.lookOf(place);
    for (const one of motes) this.drift(one, delta, place, player);
    for (const one of sounds) {
      const at = this.due.get(one);
      const [least, most] = one.every;
      if (at === undefined || seconds >= at) {
        this.due.set(one, seconds + least + Math.random() * (most - least));
        // Not at once on coming in.
        if (at === undefined) continue;
        const spot = one.at
          ? { x: place.sea.x + one.at.x, z: place.sea.z + one.at.z }
          : {
              x: player.x + (Math.random() - 0.5) * 14,
              z: player.z + (Math.random() - 0.5) * 14,
            };
        this.options.playAt(one.effect as Effect, spot.x, spot.z);
      }
    }
  }

  private drift(
    motes: Motes,
    delta: number,
    { sea, room }: PlacedRoom,
    player: { x: number; z: number },
  ): void {
    const { sparks } = this.options;
    if (Math.random() > motes.every * delta * sparks.share) return;
    const { from, rise } = motes;
    const floor = room.shape.floor;
    const spread = (): number => Math.random() - 0.5;
    const at = from
      ? { x: sea.x + from.x, y: from.y, z: sea.z + from.z, wide: from.within * 2 }
      : { x: player.x, y: floor + 0.4 + Math.random() * 2.2, z: player.z, wide: MOTES_WITHIN * 2 };
    let ramp = this.ramps.get(motes);
    if (!ramp) {
      ramp = motes.colors.map((color) => new THREE.Color(color));
      this.ramps.set(motes, ramp);
    }
    sparks.add({
      x: at.x + spread() * at.wide,
      y: at.y,
      z: at.z + spread() * at.wide,
      vx: spread() * 0.16,
      vy: rise * (0.7 + Math.random() * 0.6),
      vz: spread() * 0.16,
      life: 22 * SPARK_STEP + Math.random() * 2.4,
      ramp,
      shapes: motes.shape === 'ring' ? ['ring', 'ring', 'ring', 'plus'] : [motes.shape],
    });
  }
}
