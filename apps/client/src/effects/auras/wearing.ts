import {
  BOAT_AURAS,
  type Boat,
  type CharacterLook,
  type GearAura,
  LOOK_AURAS,
} from '@fishly/content';
import type * as THREE from 'three/webgpu';
import type { AuraHolder, GearAuras } from './GearAuras';

/** Who and what auras go about: where the line of each runs in the world. */

/** The parts of a look that may have one. */
const DRESSY = ['back', 'hat', 'topStyle', 'glasses', 'neck', 'hands', 'shoeStyle'] as const;
/** Metres from the feet to the crown of the head. */
const TALL = 1.8;

/** What goes about somebody's clothes: of several things, the greatest alone. */
export function auraOfLook(look: CharacterLook): GearAura | undefined {
  let best: GearAura | undefined;
  for (const part of DRESSY) {
    const aura = LOOK_AURAS[`${part}:${look[part]}`];
    if (aura && aura.power > (best?.power ?? 0)) best = aura;
  }
  return best;
}

/** What this module needs to know of a character. */
interface Wearer {
  rodPoint(along: number, out: THREE.Vector3): THREE.Vector3;
  bodyAt(out: THREE.Vector3): THREE.Vector3;
}

export function rodAura(auras: GearAuras, wearer: Wearer, own: boolean): AuraHolder {
  return auras.hold('rod', own, (along, _side, _over, out) => {
    wearer.rodPoint(along, out);
  });
}

export function clothesAura(auras: GearAuras, wearer: Wearer, own: boolean): AuraHolder {
  return auras.hold('clothes', own, (along, _side, _over, out) => {
    wearer.bodyAt(out).y += along * TALL;
  });
}

/** A boat's, or nothing for one that has none. It rides the waves with the boat. */
export function boatAura(
  auras: GearAuras | undefined,
  boat: Boat,
  root: THREE.Object3D,
): AuraHolder | undefined {
  const aura = BOAT_AURAS[boat.id];
  if (!auras || !aura) return undefined;
  const deck = Math.max(0.2, ...boat.deck.map((piece) => piece[4]));
  const holder = auras.hold('boat', false, (along, side, over, out) => {
    out
      .set((side * boat.beam) / 2, deck + over, (along - 0.5) * boat.length)
      .applyMatrix4(root.matrixWorld);
  });
  holder.aura = aura;
  return holder;
}
