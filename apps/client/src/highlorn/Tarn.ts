import { HIGHLORN_AT, HIGHLORN_LEVEL, TARN_WATER } from '@fishly/content/lanternquay';
import { inside } from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import { Mirror } from '../skyglass/Mirror';
import type { SkyglassFrame } from '../skyglass/Skyglass';
import { acrossTheSky, mirroredSkyAt } from '../skyglass/skyColors';
import { SEEN_FAR } from '../view/seen';

/** Its middle, from the middle of the island, and how far from there things are mirrored in it, in metres. */
const MIDDLE = { x: -20, z: -43.4 } as const;
const MIRRORS_WITHIN = 46;
/** From this far under its water on a player is up beside it. */
const UNDER = 5;
/** What it keeps of the sky: it is deep, and black at the bottom. */
const KEEPS = [0.2, 0.28, 0.38] as const;

/**
 * The tarn on the Crown of Highlorn, round the Upbeat: black water that lies quite still, with the
 * summit upside down in it. It is made as the mirror of Skyglass Flats is, only darker.
 */
export class Tarn {
  readonly mesh: THREE.Mesh;
  private readonly mirror: Mirror;
  private readonly x = HIGHLORN_AT.x + MIDDLE.x;
  private readonly z = HIGHLORN_AT.z + MIDDLE.z;
  private isNear = false;

  constructor(pictures: { color: THREE.Texture; glow: THREE.Texture }) {
    const { x, z } = HIGHLORN_AT;
    this.mirror = new Mirror(TARN_WATER, { x, y: HIGHLORN_LEVEL.tarn, z }, pictures, KEEPS);
    this.mesh = this.mirror.mesh;
    this.mesh.name = 'tarn';
    this.mesh.visible = false;
  }

  /** Whether the mirrored picture is taken from its height, and not from the sea's. */
  get near(): boolean {
    return this.isNear;
  }

  get level(): number {
    return HIGHLORN_LEVEL.tarn;
  }

  covers(x: number, z: number): boolean {
    return inside(TARN_WATER, x - HIGHLORN_AT.x, z - HIGHLORN_AT.z);
  }

  ring(x: number, z: number): void {
    this.mirror.ring(x, z);
  }

  update(frame: Omit<SkyglassFrame, 'others' | 'dark'>): void {
    const { player, hour, picture } = frame;
    const away = Math.hypot(player.x - this.x, player.z - this.z);
    this.isNear = away < MIRRORS_WITHIN && player.y > HIGHLORN_LEVEL.tarn - UNDER;
    this.mesh.visible = away < SEEN_FAR + MIRRORS_WITHIN;
    if (!this.mesh.visible) return;
    this.mirror.update(
      frame,
      mirroredSkyAt(hour),
      { across: acrossTheSky(hour), isMoon: hour < 5.8 || hour >= 20 },
      frame.weather,
      { ...picture, mirrored: picture.mirrored && this.isNear },
    );
  }
}
