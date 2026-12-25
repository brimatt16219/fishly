import type { LateRules } from '@fishly/content';
import { MOON_PAN } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { faceted, ToonMaterial } from '../render/toon';
import { type LateState, moonNow } from './state';

const PACK = 'islet-moon-basin';
/** Seconds that the pan takes to fill and to run dry. */
const FILLS = 5;
/** The water from the rim to the middle, by the share of its width: under a moon, and on the night without one. */
const BANDS = [
  { share: 1, over: 0, lit: 0x9fb8f0, black: 0x2c3468 },
  { share: 0.82, over: 0.008, lit: 0x5f7ed0, black: 0x1a2048 },
  { share: 0.58, over: 0.016, lit: 0x3a50a0, black: 0x0c1028 },
] as const;
/** From how near one is told of the moon, and from how near any of it is drawn. */
const NEAR = 24;
const SEEN = 120;

export interface MoonFrame {
  delta: number;
  seconds: number;
  player: { x: number; z: number };
}

export interface MoonHooks {
  say: (words: string, lasts?: number) => void;
  ripple: (x: number, z: number) => void;
}

/** The water of the Moon Basin, that comes at dusk and goes at sunrise, and the moon that lies in it. */
export class MoonShow {
  readonly group = new THREE.Group();
  private readonly water = new THREE.Group();
  private readonly bands: ToonMaterial[] = [];
  private discs: THREE.Object3D[] = [];
  private level = 0;
  private told: string | undefined;
  private isNear = false;
  private nextRipple = 0;

  constructor(
    private readonly rules: LateRules,
    private readonly models: ModelLibrary,
    private readonly state: LateState,
    private readonly hooks: MoonHooks,
  ) {
    const { moon } = rules;
    this.group.name = 'moon-basin-water';
    this.group.position.set(moon.x, 0, moon.z);
    for (const { share, over, lit } of BANDS) {
      const disc = new THREE.CircleGeometry(MOON_PAN.radius * share, share === 1 ? 32 : 16);
      disc.rotateX(-Math.PI / 2);
      const material = new ToonMaterial({ color: lit });
      const mesh = new THREE.Mesh(faceted(disc), material);
      mesh.position.y = over;
      // One wades in it: what is stood on is the pan below.
      mesh.raycast = () => {};
      this.bands.push(material);
      this.water.add(mesh);
    }
    this.water.visible = false;
    this.group.add(this.water);
  }

  update({ delta, seconds, player }: MoonFrame): void {
    const { moon } = this.rules;
    const far = Math.hypot(player.x - moon.x, player.z - moon.z);
    const near = far < NEAR;
    const phase = moonNow(this.rules, this.state);
    this.group.visible = far < SEEN;
    // Whoever has only just come did not see it fill.
    const step = near && this.isNear ? delta / FILLS : 1;
    this.level += Math.max(-step, Math.min(step, (phase ? 1 : 0) - this.level));
    this.water.visible = this.level > 0;
    this.water.position.y = MOON_PAN.floor - 0.03 + (MOON_PAN.water - MOON_PAN.floor) * this.level;
    if (phase) {
      const shade = phase.habitat === moon.habitat ? 'black' : 'lit';
      BANDS.forEach((band, i) => {
        this.bands[i]?.color.setHex(band[shade]);
      });
    }
    this.lay(phase ? moon.phases.indexOf(phase) : 0, seconds);
    const now = phase?.id ?? 'dry';
    if (near && (this.told !== now || !this.isNear)) {
      if (phase) this.hooks.say(phase.words, 6);
      else if (this.isNear && this.told !== undefined) {
        this.hooks.say('The basin runs dry. That was the night.', 5);
      }
      this.told = now;
    }
    this.isNear = near;
  }

  private lay(phase: number, seconds: number): void {
    if (this.discs.length === 0 && this.group.visible && this.models.holds(PACK)) {
      this.discs = Array.from({ length: this.rules.moon.phases.length - 1 }, (_, i) => {
        const disc = this.models.spawn('moon-disc', i);
        disc.traverse((part) => {
          part.raycast = () => {};
        });
        this.water.add(disc);
        return disc;
      });
    }
    this.discs.forEach((disc, i) => {
      disc.visible = i === phase - 1 && this.level > 0.6;
      // It lies in the water and not on it, and rocks a little, by steps.
      disc.rotation.y = -0.5 + Math.round(Math.sin(seconds * 0.35) * 5) * 0.03;
      disc.position.y = 0.04 + (Math.floor(seconds * 1.2) % 2) * 0.012;
    });
    if (phase > 0 && this.isNear && seconds >= this.nextRipple) {
      this.nextRipple = seconds + 4.5;
      this.hooks.ripple(this.rules.moon.x, this.rules.moon.z);
    }
  }
}
