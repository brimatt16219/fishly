import type { BeastPiece, BonePit, BoneRules } from '@fishly/content';
import { createRandom } from './random.ts';

/**
 * Digging for bones on Old Daylight (task 5.80). Where a bone lies follows from a seed
 * that the room alone has; how near a hole came to it is all that a page is told.
 */

/** What a player dug, kept as a quest without an end: how many bones ever, and the holes of the last day. */
export const BONES_RECORD = 'old-bones';
/** How far a player has laid out the beast on the slab: so many pieces. */
export const BEAST_RECORD = 'laid-beast';

/** 0 cold, 1 warm, 2 hot, and 3 where the bone was. */
export type Near = 0 | 1 | 2 | 3;
export interface Hole {
  pit: string;
  /** Metres from the middle of its pit. */
  x: number;
  z: number;
  near: Near;
}
export interface Dug {
  count: number;
  day: string;
  holes: readonly Hole[];
}

const isNear = (near: number): near is Near => near === 0 || near === 1 || near === 2 || near === 3;

export const readDug = (count: number, [day = '', ...holes]: readonly string[]): Dug => ({
  count,
  day,
  holes: holes.flatMap((written) => {
    const [pit = '', x, z, near] = written.split('|');
    const hole = { pit, x: Number(x), z: Number(z), near: Number(near) };
    const { near: how } = hole;
    if (!Number.isFinite(hole.x) || !Number.isFinite(hole.z) || !isNear(how)) return [];
    return [{ ...hole, near: how }];
  }),
});
export const dugFound = ({ day, holes }: Dug): string[] => [
  day,
  ...holes.map(({ pit, x, z, near }) => [pit, x, z, near].join('|')),
];

/** The holes of a day. */
export const holesOn = ({ day, holes }: Dug, today: string): readonly Hole[] =>
  day === today ? holes : [];

/** The pit that a spot lies in. */
export const pitAt = (
  { pits, wide }: Pick<BoneRules, 'pits' | 'wide'>,
  x: number,
  z: number,
  slack = 0,
): BonePit | undefined => pits.find((pit) => Math.hypot(pit.x - x, pit.z - z) <= wide + slack);

/** Where the bone lies, in metres from the middle of its pit: anywhere in it, the same for the same seed. */
export function boneSpot({ wide, apart }: Pick<BoneRules, 'wide' | 'apart'>, seed: number) {
  const random = createRandom(seed);
  const out = wide - apart;
  for (;;) {
    const x = (random() * 2 - 1) * out;
    const z = (random() * 2 - 1) * out;
    if (x * x + z * z <= out * out) return { x, z };
  }
}

export type DigProblem = 'emptied' | 'hole';

const tenth = (metres: number): number => Math.round(metres * 10) / 10;

/** One hole more where a player stands in a pit: what they have then, and how many bones came up. */
export function dig(
  rules: BoneRules,
  had: Dug,
  pit: BonePit,
  at: { x: number; z: number },
  today: string,
  seed: number,
): DigProblem | { dug: Dug; near: Near; bones: number } {
  // A clock set back must not fill the pits again.
  const day = had.day > today ? had.day : today;
  const holes = holesOn(had, day);
  const here = holes.filter((hole) => hole.pit === pit.id);
  if (here.some(({ near }) => near === 3)) return 'emptied';
  const [x, z] = [tenth(at.x - pit.x), tenth(at.z - pit.z)];
  if (here.some((hole) => Math.hypot(hole.x - x, hole.z - z) < rules.apart)) return 'hole';
  const bone = boneSpot(rules, seed);
  const away = Math.hypot(bone.x - x, bone.z - z);
  const count = here.length + 1;
  const found = away <= rules.finds || count >= rules.holes;
  const near: Near = found ? 3 : away <= rules.hot ? 2 : away <= rules.warm ? 1 : 0;
  const bones = found ? (count <= rules.clean ? 2 : 1) : 0;
  return {
    dug: { count: had.count + bones, day, holes: [...holes, { pit: pit.id, x, z, near }] },
    near,
    bones,
  };
}

/** The piece of the beast that is laid next, or nothing once it is whole. */
export const nextPiece = (
  { beast }: Pick<BoneRules, 'beast'>,
  laid: number,
): BeastPiece | undefined => beast[laid];
