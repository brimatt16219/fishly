import { ISLES, onQuay } from '@fishly/content';
import { abs, atan, length, positionLocal, step, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { fan } from '../isles/Beam';
import { lay, overlay } from '../render/light';

/** The lamp of the lighthouse on Lanternquay (`maps/quayPlaces.ts`): 6.95 m above its foot. */
const LAMP = { ...onQuay('lighthouse'), y: 9.35 };
/** Half as wide as the beam of the Snuffed Light, and far longer: it goes out over the last marks. */
const HALF = (7 * Math.PI) / 180;
const FAR = 150;
/** Past this far from the lamp there is nothing of it to see. */
const SEEN = FAR + 60;
/** Seconds in which it comes up at nightfall, and goes. */
const FADES = 3;

/**
 * The beam of the great light, as it goes out over the sea at night for whoever has had
 * it turned up again (`LONG_BEAM_QUEST`): a thin sheet of light in four flat steps, going round by the clock.
 */
export class LongBeam {
  readonly group = new THREE.Group();
  private readonly there = uniform(0);

  constructor() {
    this.group.name = 'long beam';
    this.group.position.set(LAMP.x, 0, LAMP.z);
    const air = overlay({ side: THREE.DoubleSide });
    air.fog = false;
    const away = length(positionLocal.xz);
    const aside = abs(atan(positionLocal.x, positionLocal.z)).div(HALF);
    const along = away.div(FAR).oneMinus().clamp(0, 1).mul(4).ceil().div(4);
    const strength = along.mul(0.2).add(0.05).mul(step(aside, 0.55).mul(0.5).add(0.5));
    lay(air, vec3(1, 0.9, 0.62), strength.mul(this.there), 0.24);
    const sheet = new THREE.Mesh(fan(1.2, FAR, LAMP.y, 0.4, HALF), air);
    sheet.renderOrder = 3;
    sheet.raycast = () => {};
    this.group.add(sheet);
    this.group.visible = false;
  }

  /** `lit` is whether it is turned up and dark enough. The hour says which way it looks. */
  update(
    { x, z }: { x: number; z: number },
    { lit, hour, delta }: { lit: boolean; hour: number; delta: number },
  ): void {
    const change = delta / FADES;
    this.there.value = Math.min(1, Math.max(0, this.there.value + (lit ? change : -change)));
    this.group.visible = this.there.value > 0 && Math.hypot(x - LAMP.x, z - LAMP.z) < SEEN;
    this.group.rotation.y = (hour / ISLES.beam.round) * Math.PI * 2;
  }
}
