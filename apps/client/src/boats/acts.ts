import type { ActFlies, ActMove, BoatAct } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { Spark, Sparks } from '../effects/Sparks';

/** What each boat alone does (task 5.50), as it is drawn: how the hull goes, and what flies up. */

/** Seconds the hull moves. */
export const ACT_SECONDS = 1.6;

export interface Lean {
  y: number;
  turn: number;
  pitch: number;
  roll: number;
}
const STILL: Lean = { y: 0, turn: 0, pitch: 0, roll: 0 };

/** How a hull lies `since` seconds after its act began, over how it would lie. */
export function leanOf(move: ActMove, since: number): Lean {
  const t = since / ACT_SECONDS;
  if (t <= 0 || t >= 1) return STILL;
  const arch = Math.sin(t * Math.PI);
  switch (move) {
    case 'spin':
      return { ...STILL, turn: t * t * (3 - 2 * t) * Math.PI * 2 };
    case 'hop':
      return { ...STILL, y: arch * 0.7, pitch: Math.sin(t * Math.PI * 2) * -0.08 };
    case 'rock':
      return { ...STILL, roll: Math.sin(t * Math.PI * 4) * (1 - t) * 0.26 };
    case 'dip':
      return { ...STILL, pitch: arch * 0.17, y: arch * -0.08 };
    case 'shiver':
      return { ...STILL, roll: Math.sin(t * Math.PI * 16) * (1 - t) * 0.045 };
    case 'none':
      return STILL;
  }
}

const roll = (least: number, most: number): number => least + Math.random() * (most - least);

/** The speed and the way of one thing that is thrown, with the bow at `facing`. */
function flightOf(flies: ActFlies, facing: number): Partial<Spark> {
  const way = Math.random() * Math.PI * 2;
  switch (flies) {
    case 'up':
      return { vx: Math.sin(way) * 0.7, vy: roll(2.4, 4.2), vz: Math.cos(way) * 0.7, gravity: 4 };
    case 'out': {
      const far = roll(1.6, 3.2);
      const [vx, vz] = [Math.sin(way) * far, Math.cos(way) * far];
      return { vx, vy: roll(1.6, 3), vz, gravity: 6 };
    }
    case 'astern': {
      const back = facing + Math.PI + roll(-0.5, 0.5);
      const far = roll(2, 4);
      return { vx: Math.sin(back) * far, vy: roll(1.4, 2.6), vz: Math.cos(back) * far, gravity: 5 };
    }
    case 'drift':
      return { vx: roll(0.3, 1), vy: roll(0.5, 1.2), vz: roll(-0.4, 0.4), drag: 0.3 };
  }
}

/** Throws up what an act throws, from the middle of a boat. */
export function throwUp(
  { throws }: BoatAct,
  sparks: Sparks,
  at: { x: number; z: number; facing: number },
  beam: number,
  high = 1,
): void {
  const { shape, colors, count, flies } = throws;
  for (let i = 0; i < count; i++) {
    const color = new THREE.Color(colors[i % colors.length] ?? 0xffffff);
    const wide = beam * 0.45;
    sparks.add({
      x: at.x + roll(-wide, wide),
      y: high + roll(0, 0.4),
      z: at.z + roll(-wide, wide),
      ...flightOf(flies, at.facing),
      life: flies === 'drift' ? roll(1.6, 2.8) : roll(0.8, 1.5),
      delay: flies === 'drift' || flies === 'up' ? i * 0.045 : 0,
      ramp: [color],
      shapes: [shape],
    });
  }
}
