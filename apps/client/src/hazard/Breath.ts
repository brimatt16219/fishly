import * as THREE from 'three/webgpu';
import type { Ailment } from '../character/ailing';
import type { Sparks } from '../effects/Sparks';
import { PALETTE } from '../models/palette';

const colour = (...names: (keyof typeof PALETTE)[]): THREE.Color[] =>
  names.map((name) => new THREE.Color(PALETTE[name]));
const PUFF = colour('sparkWhite', 'snow', 'snowShade');
const BUBBLE = colour('poolFilm', 'poolMint');
const SPRAY = colour('sparkWhite', 'iceSheet', 'iceBlue');
const HUFF = colour('nightPetal', 'glimCap', 'nightViolet');

/** Seconds from one to the next at each step. */
const PUFFS = [1.7, 1.1, 0.7] as const;
const BUBBLES = [1.1, 0.6, 0.25] as const;
const DROPS = [0.2, 0.1, 0.05] as const;
const WISPS = [0.7, 0.4, 0.22] as const;
/** How high a mouth is over the feet, and how far it is before the middle of the head, in metres. */
const MOUTH = 1.42;
const BEFORE = 0.3;

/**
 * What is seen in the air about somebody whom cold, storm or depth has hold
 * of: breath that smokes, spray that flies past, or the air they are losing.
 */
export class Breath {
  private due = 0;

  constructor(private readonly sparks: Sparks) {}

  /** `feet` is where they stand and `facing` which way. Call each frame. */
  update(
    ailment: Ailment | undefined,
    seconds: number,
    { x, y, z }: { x: number; y: number; z: number },
    facing: number,
  ): void {
    if (!ailment || seconds < this.due) return;
    const at = Math.max(0, Math.min(2, ailment.step - 1)) as 0 | 1 | 2;
    const [ahead, aside] = [Math.sin(facing), Math.cos(facing)];
    const mouth = { x: x + ahead * BEFORE, y: y + MOUTH, z: z + aside * BEFORE };
    if (ailment.kind === 'cold') {
      this.due = seconds + PUFFS[at];
      for (let i = 0; i < 3; i++) {
        this.sparks.add({
          ...mouth,
          vx: ahead * (0.35 + i * 0.1),
          vy: 0.12 + i * 0.05,
          vz: aside * (0.35 + i * 0.1),
          life: 0.9,
          drag: 0.6,
          delay: i * 0.07,
          ramp: PUFF,
          shapes: ['dot', 'pair', 'plus', 'dot'],
        });
      }
    } else if (ailment.kind === 'huff') {
      this.due = seconds + WISPS[at];
      const round = Math.random() * Math.PI * 2;
      this.sparks.add({
        x: x + Math.cos(round) * 0.7,
        y: y + 0.5 + Math.random() * 1.1,
        z: z + Math.sin(round) * 0.7,
        vx: -Math.cos(round) * 0.4,
        vy: 0.15,
        vz: -Math.sin(round) * 0.4,
        life: 1.3,
        ramp: HUFF,
        shapes: ['pair', 'plus', 'dot'],
      });
    } else if (ailment.kind === 'depth') {
      this.due = seconds + BUBBLES[at];
      this.sparks.add({
        ...mouth,
        x: mouth.x + (Math.random() - 0.5) * 0.16,
        vy: 0.7 + Math.random() * 0.4,
        life: 1.5,
        ramp: BUBBLE,
        shapes: ['dot', 'pair', 'ring'],
      });
    } else {
      this.due = seconds + DROPS[at];
      // Always out of the same quarter, as the wind of one storm is.
      this.sparks.add({
        x: x - 1.1 + Math.random() * 0.4,
        y: y + 0.3 + Math.random() * 1.4,
        z: z - 0.5 + Math.random(),
        vx: 5 + Math.random() * 2,
        vy: -0.6,
        life: 0.42,
        ramp: SPRAY,
        shapes: ['dot'],
      });
    }
  }
}
