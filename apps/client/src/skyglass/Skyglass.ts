import { SEA, SHADOWS } from '@fishly/content';
import { FLATS, FLATS_PAN } from '@fishly/content/lanternquay';
import { inside } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { SEEN_FAR } from '../view/seen';
import { FlatShadows } from './FlatShadows';
import { Mirror, type MirrorWeather } from './Mirror';
import { acrossTheSky, mirroredSkyAt } from './skyColors';

/** Farther from its shore than this, nothing of it is in any picture. */
const SEEN_WITHIN = SEEN_FAR;
/** Metres between the rings of somebody wading. */
const RING_EVERY = 0.55;

export interface SkyglassFrame {
  delta: number;
  seconds: number;
  hour: number;
  dark: number;
  player: THREE.Vector3;
  /** How many whole times nearer the camera itself has come. */
  magnified: number;
  weather: MirrorWeather;
  /** Everybody else on their feet. */
  others: Iterable<{ x: number; z: number }>;
  /** The small picture, and how large its pixels are against those of the usual view. */
  picture: { width: number; height: number; mirrored: boolean; nearer: number };
}

/**
 * Skyglass Flats as far as it moves: the water that mirrors the sky, the shadows
 * of fish over it, and the rings round whoever wades in it.
 */
export class Skyglass {
  readonly group = new THREE.Group();
  readonly shadows: FlatShadows;
  private readonly at = SEA.places.find(({ id }) => id === SHADOWS.place) ?? {
    x: 0,
    z: 0,
    radius: 0,
  };
  private readonly mirror: Mirror;
  private readonly waded = new Map<string, { x: number; z: number }>();
  private isNear = false;

  constructor(pictures: { color: THREE.Texture; glow: THREE.Texture }) {
    this.group.name = 'skyglass flats';
    this.mirror = new Mirror(FLATS_PAN, { x: this.at.x, y: FLATS.water, z: this.at.z }, pictures);
    this.shadows = new FlatShadows(SHADOWS, FLATS.water);
    this.group.add(this.mirror.mesh, this.shadows.group);
    this.group.visible = false;
  }

  /** Whether its water is, or may soon be, in the picture. */
  get near(): boolean {
    return this.isNear;
  }

  /** How high the water stands that things are mirrored in: this one's here, and the sea's elsewhere. */
  get level(): number {
    return this.isNear ? FLATS.water : 0;
  }

  /** Left out of the mirrored picture: a mirror does not show itself. */
  get unmirrored(): THREE.Object3D[] {
    return [this.mirror.mesh, this.shadows.group];
  }

  /** Whether a spot is on this water. */
  covers(x: number, z: number): boolean {
    return inside(FLATS_PAN, x - this.at.x, z - this.at.z);
  }

  ring(x: number, z: number, share = 1): void {
    this.mirror.ring(x, z, share);
  }

  update(frame: SkyglassFrame): void {
    const { player, seconds, delta, hour } = frame;
    this.isNear =
      Math.hypot(player.x - this.at.x, player.z - this.at.z) - this.at.radius < SEEN_WITHIN;
    this.group.visible = this.isNear;
    if (!this.isNear) return;
    this.wade('own', player);
    let index = 0;
    for (const other of frame.others) this.wade(String(index++), other);
    const isMoon = hour < 5.8 || hour >= 20;
    this.mirror.update(
      frame,
      mirroredSkyAt(hour),
      { across: acrossTheSky(hour), isMoon },
      frame.weather,
      frame.picture,
    );
    this.shadows.update(delta, seconds, frame.dark);
  }

  /** A small ring every step or so. */
  private wade(who: string, { x, z }: { x: number; z: number }): void {
    const last = this.waded.get(who);
    if (last && Math.hypot(x - last.x, z - last.z) < RING_EVERY) return;
    this.waded.set(who, { x, z });
    if (last && this.covers(x, z)) this.mirror.ring(x, z, 0.32);
  }
}
