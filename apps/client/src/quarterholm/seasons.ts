import { QUARTERS, SEA, type Season } from '@fishly/content';
import { placeSky } from '@fishly/shared';
import { float, length, mix, smoothstep, step, vec2, vec3 } from 'three/tsl';
import type * as THREE from 'three/webgpu';
import type { SeasonLook } from '../weather/looks';

/**
 * Where each season of Quarterholm lies, for whatever draws it: the light on
 * the ground, what drifts in the air, the grass and the wash of the picture.
 *
 * The light and what drifts follow each spot in the world, so they meet on
 * the kerb stones and nothing changes as a player steps over. Only the wash
 * of the whole picture goes by where the player is, and it turns over a few
 * steps.
 */

const PLACE = SEA.places.find(({ id }) => id === QUARTERS.place);
if (!PLACE) throw new Error('Quarterholm is not in the sea');
/** Its middle, where the lines cross, in the world. */
export const MIDDLE = { x: PLACE.x, z: PLACE.z } as const;
/** As far out as its seasons drift in the air, in metres: just past its shore. */
export const AIR_REACH = 30;
/** Over these distances its light gives way to the sea's. */
const LIGHT_FADES = { from: 27, to: 37 } as const;
/** How far either side of a line the wash of the picture turns, in metres. */
const TURNS_WITHIN = 2.5;
/** Farther from its middle than this, nothing of it is in any picture. */
export const SEEN_WITHIN = 85;

/** The season on each side: +x +z, -x +z, -x -z and +x -z, as the place's own sky has them. */
const seasonAt = (x: number, z: number): Season =>
  placeSky(SEA, MIDDLE.x + x, MIDDLE.z + z).season ?? 'summer';
export const CORNERS = {
  frontRight: seasonAt(5, 5),
  frontLeft: seasonAt(-5, 5),
  backLeft: seasonAt(-5, -5),
  backRight: seasonAt(5, -5),
} as const;
/** Which way each season lies from the middle, in radians: 0 is +z, and a quarter turn is +x. */
export const LIES: Readonly<Record<Season, number>> = {
  spring: 0,
  summer: 0,
  autumn: 0,
  winter: 0,
  [CORNERS.frontRight]: Math.PI / 4,
  [CORNERS.backRight]: (Math.PI * 3) / 4,
  [CORNERS.backLeft]: (Math.PI * 5) / 4,
  [CORNERS.frontLeft]: (Math.PI * 7) / 4,
};

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;
type Vec3Node = THREE.Node<'vec3'>;

/** 1 where a spot of the world lies in a season's quarter and within reach, and 0 elsewhere. */
export function inQuarter(xz: Vec2Node, season: Season): FloatNode {
  const from = xz.sub(vec2(MIDDLE.x, MIDDLE.z));
  const [x, z] = [Math.sin(LIES[season]), Math.cos(LIES[season])];
  return step(0, from.x.mul(Math.sign(x)))
    .mul(step(0, from.y.mul(Math.sign(z))))
    .mul(step(length(from), AIR_REACH));
}

/** 1 where the air is the open sea's, and 0 over the island. */
export const outsideIt = (xz: Vec2Node): FloatNode =>
  step(float(AIR_REACH), length(xz.sub(vec2(MIDDLE.x, MIDDLE.z))));

/** What the sun or the moon is multiplied by in each season: how strong it is, and its colour. */
const LIGHT: Readonly<Record<Season, readonly [number, number, number]>> = {
  spring: [1.02, 1.03, 0.97],
  summer: [1.1, 1.06, 0.9],
  autumn: [1.08, 0.94, 0.82],
  winter: [0.84, 0.95, 1.14],
};

/** The light of the season a spot lies in: 1 all over the rest of the sea. */
export function seasonLight(xz: Vec2Node): Vec3Node {
  const from = xz.sub(vec2(MIDDLE.x, MIDDLE.z));
  const right = step(0, from.x);
  const light = (season: Season): Vec3Node => vec3(...LIGHT[season]);
  const front = mix(light(CORNERS.frontLeft), light(CORNERS.frontRight), right);
  const back = mix(light(CORNERS.backLeft), light(CORNERS.backRight), right);
  const here = float(1).sub(smoothstep(LIGHT_FADES.from, LIGHT_FADES.to, length(from)));
  return mix(vec3(1, 1, 1), mix(back, front, step(0, from.y)), here);
}

const smooth = (t: number): number => {
  const share = Math.min(1, Math.max(0, t));
  return share * share * (3 - 2 * share);
};

/** How much of each season there is in the picture for a player at a spot. They add up to 1, or to 0 out at sea. */
export function seasonShares(x: number, z: number): Record<Season, number> {
  const [dx, dz] = [x - MIDDLE.x, z - MIDDLE.z];
  const right = smooth(0.5 + dx / (2 * TURNS_WITHIN));
  const front = smooth(0.5 + dz / (2 * TURNS_WITHIN));
  const { from, to } = LIGHT_FADES;
  const here = 1 - smooth((Math.hypot(dx, dz) - from) / (to - from));
  const shares: Record<Season, number> = { spring: 0, summer: 0, autumn: 0, winter: 0 };
  shares[CORNERS.frontRight] = here * right * front;
  shares[CORNERS.frontLeft] = here * (1 - right) * front;
  shares[CORNERS.backRight] = here * right * (1 - front);
  shares[CORNERS.backLeft] = here * (1 - right) * (1 - front);
  return shares;
}

/** The wash of the picture at a spot: the real season's out at sea, and each quarter's own on the island. */
export function washAt(
  looks: Readonly<Record<Season, SeasonLook>>,
  real: SeasonLook,
  x: number,
  z: number,
): SeasonLook {
  if (Math.hypot(x - MIDDLE.x, z - MIDDLE.z) >= LIGHT_FADES.to) return real;
  const shares = seasonShares(x, z);
  const seasons = Object.keys(shares) as Season[];
  const rest = 1 - seasons.reduce((sum, season) => sum + shares[season], 0);
  const blend = (value: (look: SeasonLook) => number): number =>
    seasons.reduce(
      (sum, season) => sum + shares[season] * value(looks[season]),
      value(real) * rest,
    );
  return {
    ...real,
    tint: [
      blend(({ tint }) => tint[0]),
      blend(({ tint }) => tint[1]),
      blend(({ tint }) => tint[2]),
    ],
    saturation: blend(({ saturation }) => saturation),
  };
}

/** The colours of the tufts in each season. Snow has none coming through it. */
const TUFTS: Readonly<Record<Season, readonly number[] | undefined>> = {
  spring: [0x68b257, 0x86cc66, 0xb6e28a, 0x9fd878],
  summer: [0x7f9a48, 0xa3b85c, 0xc4bb62, 0x93aa52],
  autumn: [0x8a6242, 0xa97c54, 0xc98a48, 0x9a6a44],
  winter: undefined,
};
/** The paving round the basin, where no grass comes up. */
const PAVED = 4.9;
export const tuftsAt = (x: number, z: number): readonly number[] | undefined =>
  Math.hypot(x - MIDDLE.x, z - MIDDLE.z) < PAVED
    ? undefined
    : TUFTS[placeSky(SEA, x, z).season ?? 'summer'];
