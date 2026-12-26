import { type PlacedRoom, type RoomLook, SWALLOW, SWALLOW_THINGS } from '@fishly/content';
import { ISLETS } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { LampSpot } from '../sky/lamps';
import { buildPools } from '../water/Pools';
import { beatOf, STEPS } from './state';

const PACK = 'inside-swallow';
const { rooms: ROOMS } = SWALLOW;
/** The strands of the curtain: so many, so far apart, hung so high, and what is left of each while she is open. */
const STRANDS = 17;
const STRAND_APART = 0.74;
const STRAND_TOP = 5.3;
const STRAND_UP = 0.3;
/** Ten past four, for each hand from straight up, in radians. The great one is the first. */
const TEN_PAST_FOUR = [-Math.PI / 3, -(4 / 12 + 1 / 72) * Math.PI * 2] as const;
/** The tiles of the gauge, about its own middle. */
const TILES = { apart: 0.72, y: 1.88, z: 0.1 } as const;
/** The rope hangs still again so many seconds after it was pulled. */
const ROPE_SWINGS = 1.6;

export interface RoomsFrame {
  seconds: number;
  place: PlacedRoom | undefined;
  /** She is under water: it leans in here, and no light comes in at the porch. */
  isUnder: boolean;
  isOpen: boolean;
  /** Which sea she passes now, by its place among `seas`; and what is in the pool: one more than that, or 0. */
  passes: number;
  mouthful: number;
}

interface Piece {
  /** Called at each step while its room is the one the player is in. */
  move(frame: RoomsFrame, step: number): void;
}

const turned = (part: THREE.Object3D, x: number, y: number, z: number, turn = 0) => {
  part.position.set(x, y, z);
  part.rotation.y = (turn * Math.PI) / 180;
  return part;
};
/** Shows one of some drawings that stand in one place. */
const show = (parts: readonly THREE.Object3D[], which: number): void => {
  parts.forEach((part, i) => {
    part.visible = i === which;
  });
};

/**
 * What moves in the rooms of the Swallow: the curtain in the porch, the lamps and the
 * clocks of the parlour, the washing, the rope, the gauge and the pool of the belly, and
 * her heart. The rooms themselves are built like any other (`SeaScene`).
 */
export class SwallowRooms {
  readonly group = new THREE.Group();
  private readonly built = new Map<string, { group: THREE.Group; pieces: Piece[] }>();
  private readonly pools = new Map<number, THREE.Object3D>();
  private pulledAt = Number.NEGATIVE_INFINITY;
  private step = -1;
  private beat = -1;

  constructor(
    private readonly models: ModelLibrary,
    private readonly beats: () => void,
  ) {
    this.group.name = 'in-the-swallow';
  }

  /** The rope was pulled, by whoever it was. */
  pulled(seconds: number): void {
    this.pulledAt = seconds;
  }

  /** How a room looks while she is under: no daylight at the porch or down the blowhole. */
  look(room: string, isUnder: boolean): Partial<RoomLook> | undefined {
    if (!isUnder) return undefined;
    if (room === ROOMS.porch) {
      return {
        light: { color: 0x7fb4c8, strength: 0.55 },
        soft: { above: 0x5a8ca0, below: 0x6a4f68, strength: 1.25 },
        lampsLit: 0.85,
      };
    }
    if (room === ROOMS.hatch) {
      return {
        light: { color: 0xffd9a0, strength: 0.5 },
        soft: { above: 0x586a94, below: 0x5c4048, strength: 1.05 },
        lampsLit: 0.9,
      };
    }
    return undefined;
  }

  /** The light of whatever sea is in the pool, over that of its own water. */
  poolLight(mouthful: number): number | undefined {
    return SWALLOW.seas[mouthful - 1]?.glow.rim;
  }

  /** The lights of the belly with a sea in the pool, in place of its own. */
  lamps(place: PlacedRoom | undefined, mouthful: number): readonly LampSpot[] | undefined {
    const color = this.poolLight(mouthful);
    if (place?.room.id !== ROOMS.belly || color === undefined) return undefined;
    const { sea, room } = place;
    return (room.pools ?? []).flatMap(({ shines = [] }) =>
      shines.map(({ x, y, z }) =>
        Object.assign(new THREE.Vector3(sea.x + x, y, sea.z + z), { color }),
      ),
    );
  }

  update(frame: RoomsFrame): void {
    const { seconds, place, isUnder, mouthful } = frame;
    const id = place?.room.id;
    for (const [room, { group }] of this.built) group.visible = room === id;
    for (const [sea, pool] of this.pools) pool.visible = id === ROOMS.belly && sea === mouthful;
    if (!place || place.inside.pack !== 'swallow') return;
    if (!this.built.has(place.room.id)) this.build(place);
    if (place.room.id === ROOMS.belly && !this.pools.has(mouthful)) this.fill(place, mouthful);
    if (place.room.id === ROOMS.heart) {
      const { beat } = beatOf(seconds, isUnder);
      if (beat !== this.beat) this.beats();
      this.beat = beat;
    }
    const step = Math.floor(seconds * STEPS);
    if (step === this.step) return;
    this.step = step;
    for (const piece of this.built.get(place.room.id)?.pieces ?? []) piece.move(frame, step);
  }

  private build(place: PlacedRoom): void {
    if (!this.models.holds(PACK)) {
      this.models.fetch(PACK);
      return;
    }
    const group = new THREE.Group();
    group.position.set(place.sea.x, 0, place.sea.z);
    const builders: Record<string, (into: THREE.Group) => Piece[]> = {
      [ROOMS.porch]: (into) => this.curtain(into),
      [ROOMS.parlour]: (into) => [this.lamp(into), ...this.clocks(into)],
      [ROOMS.belly]: (into) => [this.washing(into), this.rope(into), this.gauge(into)],
      [ROOMS.heart]: (into) => [this.heart(into)],
    };
    const pieces = builders[place.room.id]?.(group) ?? [];
    this.group.add(group);
    this.built.set(place.room.id, { group, pieces });
    this.step = -1;
  }

  private curtain(into: THREE.Group): Piece[] {
    const { curtain, opening } = SWALLOW_THINGS;
    const { x, z } = curtain;
    // Out past the curtain: the sky and the sea, or the dark.
    const views = [0, 1].map((variant) =>
      turned(this.models.spawn('swallow-opening', variant), opening.x, opening.y, opening.z),
    );
    into.add(...views);
    const seen: Piece = { move: ({ isUnder }) => show(views, isUnder ? 1 : 0) };
    const strands = Array.from({ length: STRANDS }, (_, i): Piece => {
      const aside = i - (STRANDS - 1) / 2;
      const strand = turned(
        this.models.spawn('swallow-curtain'),
        x + aside * STRAND_APART,
        STRAND_TOP,
        z + Math.abs(aside) * 0.09,
      );
      into.add(strand);
      let long = 1;
      return {
        move: ({ isOpen }, step) => {
          // Drawn up a step at a time, and let down again.
          const wanted = isOpen && Math.abs(aside) < 7 ? STRAND_UP : 1;
          long += Math.sign(wanted - long) * Math.min(0.05, Math.abs(wanted - long));
          strand.scale.y = long;
          strand.rotation.x = Math.round(Math.sin(step / 7 + i * 0.8) * 2) * 0.02;
        },
      };
    });
    return [seen, ...strands];
  }

  private lamp(into: THREE.Group): Piece {
    const lamps = SWALLOW_THINGS.lamps.map(({ x, y, z }) => {
      const lamp = turned(this.models.spawn('swallow-lamp'), x, y, z);
      into.add(lamp);
      return lamp;
    });
    return {
      move: ({ isUnder }, step) => {
        // All of them lean one way, since it is the house that moves.
        const lean = isUnder ? Math.sin(step / 19) * 0.24 + 0.05 : Math.sin(step / 11) * 0.05;
        for (const lamp of lamps) {
          lamp.rotation.z = Math.round(lean / 0.04) * 0.04;
          lamp.rotation.x = Math.round((lean * 0.5) / 0.04) * 0.04;
        }
      },
    };
  }

  /** All of them stopped at ten past four, as Mr Tarrow's watch did. */
  private clocks(into: THREE.Group): Piece[] {
    SWALLOW_THINGS.clocks.forEach(({ x, y, z, turn }, i) => {
      const clock = turned(this.models.spawn('swallow-clock', i), x, y, z, turn);
      TEN_PAST_FOUR.forEach((angle, hand) => {
        const part = this.models.spawn('swallow-hand', hand);
        part.position.set(0, 0, 0.14 + hand * 0.02);
        part.rotation.z = angle;
        clock.add(part);
      });
      into.add(clock);
    });
    return [];
  }

  private washing(into: THREE.Group): Piece {
    const { x, y, z } = SWALLOW_THINGS.washing;
    const lines = [0, 1].map((variant) =>
      turned(this.models.spawn('swallow-washing', variant), x, y, z),
    );
    into.add(...lines);
    return {
      move: ({ isUnder }, step) => show(lines, Math.floor(step / (isUnder ? 5 : 11)) % 2),
    };
  }

  private rope(into: THREE.Group): Piece {
    const { x, z } = SWALLOW_THINGS.rope;
    const ropes = [0, 1].map((variant) =>
      turned(this.models.spawn('swallow-rope', variant), x, 1, z, -60),
    );
    into.add(...ropes);
    return {
      move: ({ seconds }, step) =>
        show(ropes, seconds - this.pulledAt < ROPE_SWINGS ? step % 2 : 0),
    };
  }

  private gauge(into: THREE.Group): Piece {
    const { x, y, z, turn } = SWALLOW_THINGS.gauge;
    const gauge = turned(this.models.spawn('swallow-gauge'), x, y, z, turn);
    const count = SWALLOW.seas.length;
    const tiles = SWALLOW.seas.map((_, i) => {
      const pair = [i, i + count].map((variant) => {
        const tile = this.models.spawn('swallow-tile', variant);
        tile.position.set((i - (count - 1) / 2) * TILES.apart, TILES.y, TILES.z);
        gauge.add(tile);
        return tile;
      });
      return pair;
    });
    into.add(gauge);
    return {
      move: ({ passes }) => {
        tiles.forEach((pair, i) => {
          show(pair, i === passes ? 1 : 0);
        });
      },
    };
  }

  private heart(into: THREE.Group): Piece {
    const { x, y, z } = SWALLOW_THINGS.heart;
    const hearts = [0, 1, 2].map((variant) =>
      turned(this.models.spawn('swallow-heart', variant), x, y, z),
    );
    into.add(...hearts);
    return { move: ({ seconds, isUnder }) => show(hearts, beatOf(seconds, isUnder).frame) };
  }

  /** The pool with a sea in it, or with her own water: each is built once, as it is first seen. */
  private fill({ room }: PlacedRoom, mouthful: number): void {
    const pool = ISLETS.find(({ id }) => id === room.id)?.pools?.[0];
    if (!pool) return;
    // Each has a water of its own, and none is drawn as another's.
    const [first = [0, 0], ...rest] = pool.outline;
    const outline = [[first[0] + mouthful * 0.001, first[1]] as const, ...rest];
    const glow = SWALLOW.seas[mouthful - 1]?.glow ?? pool.glow;
    const steps = buildPools([{ ...pool, outline, ...(glow && { glow }) }], []);
    let made = steps.next();
    while (!made.done) made = steps.next();
    this.pools.set(mouthful, made.value);
    this.group.add(made.value);
  }
}
