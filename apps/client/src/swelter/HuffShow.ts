import { type HazardRules, SWELTER } from '@fishly/content';
import { type HazardRequest, inBloom, pickedAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { SwelterEffect } from '../audio/swelterRecipes';
import type { Sparks } from '../effects/Sparks';
import { Steam } from '../isles/Steam';
import { PALETTE, type Paint } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';

export interface HuffEvents {
  playAt: (effect: SwelterEffect, x: number, z: number, size?: number) => void;
  pick: (request: HazardRequest) => void;
}

const colours = (...paints: Paint[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const MOTES = colours('nightPetal', 'glimCap', 'nightViolet');
const NOD = colours('sparkWhite', 'nightPetal');
/** Trees farther off than this are not seen to breathe. */
const SEEN = 26;
/** Seconds between one breath of a tree and the next: of one who is cross, and of one among family. */
const BREATHS = { cross: 2.6, kind: 6.5 } as const;

/**
 * The Huff: its trees breathe out violet, towards whoever comes. For somebody
 * with sweet-nod behind an ear they only sigh. The room decides who is out in it
 * (`Hazards.ts`); this is what it looks like, and the button to pick a sprig.
 */
export class HuffShow {
  readonly group = new THREE.Group();
  private readonly breath = new Steam(90, PALETTE.nightViolet);
  private readonly due = SWELTER.huff.trees.map((_, i) => (i * 0.71) % BREATHS.cross);
  private nodded = 0;

  constructor(
    private readonly rules: HazardRules,
    private readonly sparks: Sparks,
    private readonly events: HuffEvents,
  ) {
    this.group.add(this.breath.mesh);
  }

  /** What there is to pick where the player stands, at an hour, if they have none. */
  use(x: number, z: number, hour: number, worn: string): TrapUse | undefined {
    const gear = pickedAt(this.rules, x, z);
    if (!gear?.picked || worn === gear.id || !inBloom(gear.picked, hour)) return undefined;
    const away = Math.min(...gear.picked.spots.map((one) => Math.hypot(one.x - x, one.z - z)));
    const use = () => this.events.pick({ type: 'pick', gear: gear.id });
    return { label: `Pick ${gear.name.toLowerCase()}`, away, use };
  }

  update(delta: number, seconds: number, player: THREE.Vector3, isKin: boolean): void {
    SWELTER.huff.trees.forEach(({ x, y, z, tall }, i) => {
      if (seconds < (this.due[i] ?? 0)) return;
      const far = Math.hypot(x - player.x, z - player.z);
      this.due[i] = seconds + (isKin ? BREATHS.kind : BREATHS.cross) * (0.8 + Math.random() * 0.5);
      if (far > SEEN) return;
      const [dx, dz] = [(player.x - x) / (far || 1), (player.z - z) / (far || 1)];
      const pace = isKin ? 0.25 : 0.9;
      for (let k = 0; k < (isKin ? 1 : 4); k++) {
        this.breath.add({
          x: x + dx * 0.9 + (Math.random() - 0.5) * 0.7,
          y: y + tall * (0.5 + Math.random() * 0.14),
          z: z + dz * 0.9 + (Math.random() - 0.5) * 0.7,
          vx: dx * pace * (0.7 + k * 0.25),
          vy: isKin ? 0.35 : -0.3,
          vz: dz * pace * (0.7 + k * 0.25),
          life: 2.6 + Math.random(),
          from: 0.1,
          to: 0.34 + Math.random() * 0.24,
        });
      }
      if (!isKin && far < 9) this.events.playAt('treesTut', x, z, 1);
      this.sparks.add({
        x: x + dx,
        y: y + tall * 0.6,
        z: z + dz,
        vx: dx * 0.5,
        vy: 0.2,
        vz: dz * 0.5,
        life: 1.8,
        ramp: MOTES,
        shapes: ['plus', 'dot'],
      });
    });
    this.nodded -= delta;
    if (this.nodded <= 0) {
      this.nodded = 0.7;
      for (const { x, z } of SWELTER.huff.nods) {
        if (Math.hypot(x - player.x, z - player.z) > 20 || Math.random() < 0.5) continue;
        this.sparks.add({
          x: x + (Math.random() - 0.5) * 1.2,
          y: SWELTER.huff.y + 0.8,
          z: z + (Math.random() - 0.5) * 1.2,
          vy: 0.3,
          life: 1.5,
          ramp: NOD,
          shapes: ['dot', 'plus', 'dot'],
        });
      }
    }
    this.breath.update(delta);
  }
}
