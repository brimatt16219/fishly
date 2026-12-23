import { INSIDE_ROOMS, type PlacedRoom } from '@fishly/content';
import { ISLETS, type Pool, placements } from '@fishly/content/lanternquay';
import { float, mix, mx_noise_float, positionWorld, step, uniform, vec2, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import type { ModelLibrary } from '../models/ModelLibrary';
import { glows } from '../render/glow';
import type { LampSpot } from '../sky/lamps';
import { buildPools } from '../water/Pools';
import { type Memory, Remembered } from './Remembered';

/** Seconds the water of a room takes to go, and to come back. */
const DRAINS = 1.3;
/** The share of the pixels of its open sides that are water: the rest shows the room in it. */
const SIDE = 0.62;
const FIGURES = { man: 0, woman: 1, child: 2, old: 3 } as const;

interface Built {
  place: PlacedRoom;
  group: THREE.Group;
  /** What stands there only in the past, and only now. */
  thenOnly: THREE.Group;
  nowOnly: THREE.Group;
  lights: { past: LampSpot[]; now: LampSpot[] };
  folk: Remembered | undefined;
  /** Its water, and how far it sinks to be gone. */
  water: { group: THREE.Group; deep: number } | undefined;
}

/**
 * The rooms of the Fen that are one thing now and another while the bell rings
 * (`past` in `insides/`): their water, which goes out and comes back, what
 * stands in them at the one time or the other, and who was there.
 */
export class PastRooms {
  readonly group = new THREE.Group();
  private readonly rooms = new Map<string, Built>();
  /** How far it is into the past, from 0 to 1. */
  private risen = 0;

  constructor(private readonly models: ModelLibrary) {
    this.group.name = 'past rooms';
  }

  /** Whether the room is as it was, for how it is lit. */
  get isPast(): boolean {
    return this.risen > 0.5;
  }

  /** The lights of what stands there at this time only. */
  lamps(place: PlacedRoom): readonly LampSpot[] {
    const lights = this.rooms.get(place.room.id)?.lights;
    return (this.isPast ? lights?.past : lights?.now) ?? [];
  }

  /** Those of a room's own lights that shine now: not what falls from water that has gone. */
  still(spots: readonly LampSpot[], place: PlacedRoom | undefined): readonly LampSpot[] {
    if (!place || !this.isPast || !this.rooms.get(place.room.id)?.water) return spots;
    const rims = (place.room.pools ?? []).map(({ glow }) => glow.rim);
    return spots.filter(({ color }) => color === undefined || !rims.includes(Number(color)));
  }

  /** `holds`: the past stands. `joins`: it does already as the player comes in. */
  update(
    place: PlacedRoom | undefined,
    camera: THREE.Camera,
    seconds: number,
    delta: number,
    holds: boolean,
  ): void {
    const aim = holds ? 1 : 0;
    const here = place?.room.past && (this.rooms.get(place.room.id) ?? this.build(place));
    for (const built of this.rooms.values()) built.group.visible = built === here;
    if (!here) {
      // Nobody is there to see it change.
      this.risen = aim;
      return;
    }
    const way = aim - this.risen;
    this.risen += Math.sign(way) * Math.min(Math.abs(way), delta / DRAINS);
    const { thenOnly, nowOnly, folk, water } = here;
    thenOnly.visible = this.risen > 0.75;
    nowOnly.visible = this.risen < 0.2;
    if (water) {
      water.group.visible = this.risen < 1;
      water.group.position.y = -water.deep * this.risen * this.risen;
    }
    if (folk) {
      folk.strength.value = 0.9 * Math.max(0, this.risen * 2 - 1);
      folk.update(camera, seconds);
    }
  }

  /** Builds a room's two times, once its models are here. */
  private build(place: PlacedRoom): Built | undefined {
    const { models } = this;
    const { room, sea, inside } = place;
    const PAST = 'islet-mistmere-fen-past';
    const packs = [`inside-${inside.pack}`, `islet-${inside.of}`, PAST];
    const missing = packs.filter((pack) => !models.holds(pack));
    for (const pack of missing) models.fetch(pack);
    if (missing.length > 0 || !room.past) return undefined;
    const group = new THREE.Group();
    const stood = (rows: Parameters<typeof placements>[0] = []) => {
      const { group: made, lights } = models.place(
        placements(rows).map((spot) => ({ ...spot, x: spot.x + sea.x, z: spot.z + sea.z })),
      );
      group.add(made);
      return { made, lights: [...lights] as LampSpot[] };
    };
    const before = stood(room.past.thenOnly);
    const now = stood(room.past.nowOnly);
    const people = (room.past.folk ?? []).map(
      ({ as, x, y, z, turn }): Memory => ({
        model: 'ghost-villager',
        variant: FIGURES[as],
        x: sea.x + x,
        y,
        z: sea.z + z,
        turn: (turn * Math.PI) / 180,
      }),
    );
    const folk = people.length > 0 ? new Remembered(models, people) : undefined;
    if (folk) {
      folk.stand.value = 1;
      // By their own fire they have more of their colour than out on the water.
      folk.wash.value.setRGB(1.5, 1.2, 0.95);
      group.add(folk.group);
    }
    const pool = ISLETS.find(({ id }) => id === room.id)?.pools?.find(({ drains }) => drains);
    const water = pool && this.fill(pool, room.shape.floor);
    if (water) group.add(water.group);
    const built: Built = {
      place,
      group,
      thenOnly: before.made,
      nowOnly: now.made,
      lights: { past: before.lights, now: now.lights },
      folk,
      water,
    };
    this.rooms.set(room.id, built);
    this.group.add(group);
    return built;
  }

  /** The water of a room that drains: its surface, and the sides of it that no wall hides. */
  private fill(pool: Pool, floor: number): { group: THREE.Group; deep: number } {
    const steps = buildPools([pool], []);
    let made = steps.next();
    while (!made.done) made = steps.next();
    const group = new THREE.Group();
    group.add(made.value);
    const deep = pool.y - floor;
    const positions: number[] = [];
    pool.outline.forEach(([ax, az], i) => {
      const [bx, bz] = pool.outline[(i + 1) % pool.outline.length] ?? [ax, az];
      const corners = [
        [ax, floor, az],
        [bx, floor, bz],
        [bx, pool.y, bz],
        [ax, pool.y, az],
      ] as const;
      for (const k of [0, 1, 2, 0, 2, 3]) positions.push(...(corners[k] ?? corners[0]));
    });
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    group.add(new THREE.Mesh(shape, sideMaterial(pool, deep)));
    return { group, deep };
  }
}

const seconds = uniform(0);
/** Moves the light in the sides of the water on. Set once a frame. */
export const runSides = (now: number): void => {
  seconds.value = now;
};

const colour = (hex: number): THREE.Node<'vec3'> => {
  const { r, g, b } = new THREE.Color(hex);
  return vec3(r, g, b);
};

/** The side of standing water, seen as through glass: pale at its top, and with gaps for the eye. */
function sideMaterial(pool: Pool, deep: number): THREE.MeshBasicNodeMaterial {
  const {
    rim,
    deep: dark,
    light,
  } = pool.glow ?? { rim: 0xffffff, deep: 0x336688, light: 0xffffff };
  const material = new THREE.MeshBasicNodeMaterial();
  material.side = THREE.DoubleSide;
  const under = float(pool.y).sub(positionWorld.y).div(deep);
  const along = positionWorld.x.add(positionWorld.z);
  const drift = mx_noise_float(vec2(along.mul(0.8), seconds.mul(0.3))).mul(0.1);
  // In four flat bands, as the surface has them.
  const band = step(0.1, under.add(drift))
    .add(step(0.34, under.add(drift)))
    .add(step(0.66, under.add(drift)))
    .div(3);
  const water = mix(colour(rim), colour(dark), band);
  const edge = step(under, 0.05);
  const lit = mix(water, colour(light), edge);
  material.colorNode = lit;
  glows(material, lit.mul(0.16));
  material.maskNode = float(SIDE).add(edge).greaterThan(bayerThreshold());
  return material;
}

/** The rooms that are not always the same, by their ids. */
export const PAST_ROOMS: ReadonlySet<string> = new Set(
  INSIDE_ROOMS.filter(({ room }) => room.past).map(({ room }) => room.id),
);
