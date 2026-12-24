import {
  floor,
  length,
  mod,
  positionLocal,
  sin,
  smoothstep,
  step,
  uniform,
  uv,
  vertexColor,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { glows } from '../render/glow';
import { inBlocks, inSteps, lay, overlay, rings, toneOf, type Vec3 } from '../render/light';
import { ToonMaterial } from '../render/toon';

/*
 * What the great fish of the hunts are drawn with besides their models: paper
 * and pearl that shine by themselves, and light and shade that lie on the sea.
 * Light and shade are blended in a few flat steps, which keeps their edges as
 * crisp as the rest: a pattern of dots there reads as a net (the owner, 2026-12-24).
 */

type Level = ReturnType<typeof uniform<'float', number>>;

/**
 * Skin, shell and wood, painted as in Blender. `there`: how much of it there is, 0 to 1.
 * `own`: the share of its colour that it has by itself, so that it is not lost in the dark.
 */
export function bodyMaterial(there: Level, own: number): THREE.Material {
  const material = new ToonMaterial({ vertexColors: true });
  material.emissiveNode = vertexColor().rgb.mul(own);
  material.maskNode = inBlocks(there);
  return material;
}

/** What gives off light of its own, in the colour it is painted. It breathes in steps, slowly. */
export function lightMaterial(there: Level, level: Level, seconds: Level): THREE.Material {
  const material = new THREE.MeshBasicNodeMaterial();
  const own = vertexColor().rgb;
  const breath = floor(
    sin(seconds.mul(1.7).add(positionLocal.z.mul(0.6)))
      .mul(1.5)
      .add(1.5),
  )
    .mul(0.05)
    .add(0.9);
  material.colorNode = own.mul(breath).mul(level.mul(0.35).add(0.65));
  material.maskNode = inBlocks(there);
  glows(material, own.mul(breath).mul(level).mul(0.5));
  return material;
}

const flat = (size: number): THREE.PlaneGeometry => {
  const plane = new THREE.PlaneGeometry(size, size);
  plane.rotateX(-Math.PI / 2);
  return plane;
};

const onWater = (
  color: THREE.ColorRepresentation,
): { material: THREE.MeshBasicNodeMaterial; tone: Vec3 } => ({
  material: overlay(),
  tone: toneOf(color),
});

/** Height over the sea at which light lies on it, clear of the waves. */
export const ON_WATER = 0.14;

/**
 * A round of light on the water, brightest in the middle, in three flat steps. `share`: how much
 * of its strength each has, for copies side by side, whose light adds up where they lie over
 * each other.
 */
export function poolOfLight(
  color: THREE.ColorRepresentation,
  reach: number,
  level: Level,
  share = 1,
): { geometry: THREE.BufferGeometry; material: THREE.Material } {
  const { material, tone } = onWater(color);
  // From its own middle, whatever the copy's place.
  const away = length(uv().sub(0.5)).mul(2);
  lay(material, tone, rings(away).mul(level).mul(share), 0.35 / share);
  return { geometry: flat(reach * 2), material };
}

/** A dark shape under the water: a round that thins out towards its edge. */
export function shade(color: THREE.ColorRepresentation, level: Level): THREE.Material {
  const { material, tone } = onWater(color);
  const away = length(uv().sub(0.5)).mul(2);
  lay(material, tone, inSteps(smoothstep(1, 0.35, away), 4).mul(level), 0);
  return material;
}

/**
 * Rings that go out over the water one after another, `every` seconds apart and at
 * `speed`. `since` is the seconds since the first set out: none has got farther than that.
 */
export class Rings {
  readonly mesh: THREE.Mesh;
  readonly since = uniform(0);
  readonly level = uniform(1);

  constructor(
    color: THREE.ColorRepresentation,
    {
      every,
      speed,
      reach,
      thick = 0.3,
    }: { every: number; speed: number; reach: number; thick?: number },
  ) {
    const { material, tone } = onWater(color);
    const away = length(positionLocal.xz);
    // How far behind the last ring this spot is, in metres.
    const behind = mod(this.since.mul(speed).sub(away), every * speed);
    const reached = step(away, this.since.mul(speed));
    const fades = inSteps(smoothstep(reach, reach * 0.15, away), 5);
    const ring = step(behind, thick).add(step(behind, thick * 3).mul(0.35));
    lay(material, tone, ring.mul(reached).mul(fades).mul(this.level), 0.5);
    this.mesh = new THREE.Mesh(flat(reach * 2), material);
    this.mesh.position.y = ON_WATER;
    this.mesh.renderOrder = 2;
  }
}

/** A shaft of light that stands on something, thinning out as it goes up. */
export function shaft(
  color: THREE.ColorRepresentation,
  { low, high, tall }: { low: number; high: number; tall: number },
  level: Level,
  seconds: Level,
): THREE.Mesh {
  const { material, tone } = onWater(color);
  material.side = THREE.DoubleSide;
  const up = uv().y;
  // Slow streaks run up it.
  const streaks = step(
    0.2,
    sin(
      uv()
        .x.mul(50)
        .add(floor(up.mul(9).sub(seconds.mul(2.5))).mul(1.7)),
    ),
  );
  // Its near and its far side are both drawn, so each has half of the light.
  const strength = inSteps(smoothstep(1, 0.05, up), 5).mul(streaks.mul(0.14).add(0.1));
  lay(material, tone, strength.mul(level), 0.4);
  const geometry = new THREE.CylinderGeometry(high, low, tall, 18, 1, true);
  geometry.translate(0, tall / 2, 0);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 3;
  return mesh;
}

export const levelOf = (value: number): Level => uniform(value);
export type { Level };
