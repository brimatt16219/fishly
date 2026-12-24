import * as THREE from 'three/webgpu';
import { RARITY_COLORS, rarityOfFish } from '../ui/rarity';
import { type RibbonLook, type Ribbons, tonesOf } from './Ribbons';

/** Seconds it takes to wind round a fish, how often it goes round in them, and how far out. */
const LASTS = 1.1;
const TURNS = 2;
const OUT = 0.95;
/** From under the fish to over it, in metres. */
const RISES = { from: -0.55, to: 0.75 } as const;

const TONES: Readonly<Record<string, string>> = RARITY_COLORS;
const PLAIN: ReadonlySet<string> = new Set(['trash', 'common', 'uncommon']);

/** Where the head of the ribbon is round the middle of a fish, at a share of its way. */
export function windingAt(share: number, out: THREE.Vector3): THREE.Vector3 {
  const angle = share * TURNS * Math.PI * 2;
  // It closes in as it goes up.
  const far = OUT * (1 - share * 0.55);
  return out.set(
    Math.cos(angle) * far,
    RISES.from + (RISES.to - RISES.from) * share,
    Math.sin(angle) * far,
  );
}

/** A ribbon in a rare fish's own colour that winds up round it, once, as it is held up. */
export class Winding {
  private look: RibbonLook | undefined;
  private since = 0;
  private readonly at = new THREE.Vector3();

  constructor(private readonly ribbons: Ribbons) {}

  /** For a fish that has just been landed. `calm`: with flashes turned off there is none. */
  begin(fishId: string, calm: boolean): void {
    const rarity = rarityOfFish(fishId);
    this.look =
      calm || !rarity || PLAIN.has(rarity)
        ? undefined
        : { colors: tonesOf(TONES[rarity] ?? '#ffffff'), wide: 3, lasts: 0.38 };
    this.since = 0;
  }

  update(delta: number, middle: THREE.Vector3 | undefined): void {
    if (!this.look) return;
    this.since += delta;
    if (!middle || this.since >= LASTS) {
      this.look = undefined;
      return;
    }
    this.ribbons.trail('winding', windingAt(this.since / LASTS, this.at).add(middle), this.look);
  }
}
