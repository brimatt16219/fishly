import { INSIDE_ROOMS, type Lodger, type ShelterRules } from '@fishly/content';
import { lodgersOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';

const PACK = 'inside-lie-down';
const DRAWN_WITHIN = 40;
/** How high a mattress lies over the floor (`BED` in `tools/models/inside_lie_down.py`). */
const MATTRESS = 0.42;
/** One breath: seconds, and how much rounder it makes them. */
const BREATH = { takes: 3.4, by: 0.05 } as const;
/** How long one is awake for whoever spoke to it, and how far it comes up for that, in metres. */
const AWAKE = { for: 5, up: 0.05 } as const;

export interface ShelterHooks {
  say: (words: string, lasts?: number) => void;
  /** Opens a list with a title. */
  open: (title: string, lines: readonly string[]) => void;
  stopFishing: () => void;
}

interface Bed {
  lodger: Lodger;
  x: number;
  z: number;
  turn: number;
  figure?: THREE.Group;
}

/** The list on the wall: who is in, and for everybody else what the label on their bed says. */
export function listOf({ lodgers }: ShelterRules, lie: ReadonlySet<string>): string[] {
  const isIn = ({ hunt }: Lodger): boolean => lie.has(hunt);
  const missing = lodgers.filter((one) => !isIn(one));
  return [
    missing.length === 0
      ? `All ${lodgers.length} beds are slept in.`
      : `${lodgers.length - missing.length} of ${lodgers.length} beds are slept in. Help in a hunt that is new to you, and somebody follows you home.`,
    ...lodgers.filter(isIn).map(({ name }) => `${name}. In.`),
    ...missing.map(({ label }) => `Empty. "${label}"`),
  ];
}

/**
 * The tired animals in the Lie-Down of Lanternquay (`shelter.ts`): the player's own, one from
 * every hunt that they have had a part in, and nobody else sees them.
 */
export class ShelterShow {
  readonly group = new THREE.Group();
  private readonly beds: readonly Bed[];
  private readonly middle: { x: number; z: number };
  private lie: ReadonlySet<string> = new Set();
  private knows = false;
  private spoke: { hunt: string; at: number } | undefined;
  private now = 0;

  constructor(
    private readonly rules: ShelterRules,
    private readonly models: Pick<ModelLibrary, 'holds' | 'spawn'>,
    private readonly hooks: ShelterHooks,
  ) {
    const placed = INSIDE_ROOMS.find(({ room }) => room.id === rules.room);
    this.middle = placed?.sea ?? { x: 0, z: 0 };
    this.beds = rules.lodgers.flatMap((lodger, i) => {
      const bed = rules.beds[i];
      return bed ? [{ lodger, ...bed }] : [];
    });
    this.group.name = 'the Lie-Down';
    const floor = placed?.room.shape.floor ?? 0;
    this.group.position.set(this.middle.x, floor + MATTRESS, this.middle.z);
    this.group.visible = false;
  }

  /** The player's records of hunts, on joining and whenever one changes. */
  hear(records: readonly { hunt: string; met: number }[]): void {
    const { lodgers, name, where } = this.rules;
    const before = this.lie;
    this.lie = new Set(lodgersOf(this.rules, records));
    const came = lodgers.find(({ hunt }) => this.lie.has(hunt) && !before.has(hunt));
    // What was there on joining is no news.
    if (this.knows && came) {
      this.hooks.say(
        `${came.name} has followed you home, and lies in ${name} now: ${where}. ${this.lie.size} of ${lodgers.length}.`,
        10,
      );
    }
    this.knows = true;
  }

  use(x: number, z: number): TrapUse | undefined {
    const [px, pz] = [x - this.middle.x, z - this.middle.z];
    const { list, reach } = this.rules;
    const byList = Math.hypot(list.x - px, list.z - pz);
    if (byList <= list.reach) {
      return {
        label: 'Read the list',
        away: byList,
        use: () => {
          this.hooks.stopFishing();
          this.hooks.open(this.rules.name, listOf(this.rules, this.lie));
        },
      };
    }
    let near: { bed: Bed; away: number } | undefined;
    for (const bed of this.beds) {
      const away = Math.hypot(bed.x - px, bed.z - pz);
      if (away <= reach && away < (near?.away ?? Number.POSITIVE_INFINITY)) near = { bed, away };
    }
    if (!near) return undefined;
    const { lodger } = near.bed;
    const isIn = this.lie.has(lodger.hunt);
    return {
      label: isIn ? 'Listen' : 'Read the label',
      away: near.away,
      use: () => {
        this.hooks.stopFishing();
        if (isIn) {
          this.spoke = { hunt: lodger.hunt, at: this.now };
          this.hooks.say(`${lodger.name}: "${lodger.line}"`, 8);
        } else this.hooks.say(`An empty bed. "${lodger.label}"`, 5);
      },
    };
  }

  update(seconds: number, player: { x: number; z: number }): void {
    this.now = seconds;
    const { group, middle } = this;
    const isNear = Math.hypot(player.x - middle.x, player.z - middle.z) < DRAWN_WITHIN;
    group.visible = isNear;
    if (!isNear || !this.models.holds(PACK)) return;
    this.beds.forEach((bed, i) => {
      const { hunt } = bed.lodger;
      const isIn = this.lie.has(hunt);
      if (isIn && !bed.figure) bed.figure = this.lay(bed);
      const { figure } = bed;
      if (!figure) return;
      figure.visible = isIn;
      // Each breathes in its own time, by sixteen steps to a breath.
      const breath = Math.floor(((seconds / BREATH.takes + i * 0.37) % 1) * 16) / 16;
      const isUp = this.spoke?.hunt === hunt && seconds - this.spoke.at < AWAKE.for;
      figure.position.y = isUp ? AWAKE.up : 0;
      figure.scale.y = 1 + (0.5 - Math.cos(breath * Math.PI * 2) / 2) * BREATH.by;
    });
  }

  private lay({ lodger, x, z, turn }: Bed): THREE.Group {
    const figure = this.models.spawn(`tired-${lodger.hunt}`);
    figure.traverse((part) => {
      part.raycast = () => {};
    });
    figure.position.set(x, 0, z);
    figure.rotation.y = (turn * Math.PI) / 180;
    this.group.add(figure);
    return figure;
  }
}
