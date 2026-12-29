import type { CrewJob, CrewJobPlan, CrewRank } from '../../crewTypes.ts';
import type { CrewId, GatherPart, QuestSpot, QuestStep, QuestTask, RarityId } from '../../types.ts';
import { inSea, LEVEL, onShip, QUAY } from '../lashings/at.ts';
import { type WreckId, wreckAngle } from '../lashings/ships.ts';

/**
 * Short words to write the jobs of the crews with, and what makes jobs of the plans.
 * How to add one is in `packages/content/README.md`, "The crews of Lashings".
 */

const { deck: DECK, quay: Q } = LEVEL;

/** A spot on a ship of the ring: `v` from -12 at her stern to 12 at her bow. */
export const aboard = (id: string, ship: WreckId, u: number, v: number, turn = 0): QuestSpot => ({
  id,
  ...inSea(onShip(wreckAngle(ship)).at(u, v)),
  y: DECK,
  turn,
});
/** A spot on the quay. */
export const onQuay = (id: string, x: number, z: number, turn = 0): QuestSpot => ({
  id,
  ...inSea(QUAY.at(x, z)),
  y: Q,
  turn,
});
/** Anywhere else, where nothing is put down that would need the height of the ground. */
export const spot = (id: string, x: number, z: number, y = 1): QuestSpot => ({ id, x, y, z });

/** Of a spot, only where it is. */
export const at = ({ x, z }: { x: number; z: number }): { x: number; z: number } => ({ x, z });

type Catch = Omit<Extract<QuestTask, { by: 'catch' }>, 'by' | 'count'>;
export const land = (goal: string, count: number, which: Catch = {}): QuestStep => ({
  goal,
  task: { by: 'catch', count, ...which },
});
type Find = Omit<Extract<QuestTask, { by: 'find' }>, 'by' | 'label' | 'spots' | 'reach'>;
export const see = (
  goal: string,
  label: string,
  spots: readonly QuestSpot[],
  more: Find = {},
): QuestStep => ({ goal, task: { by: 'find', label, reach: 1.8, spots, ...more } });
export const tell = (goal: string, person: string, ...lines: string[]): QuestStep => ({
  goal,
  task: { by: 'talk', person, lines },
});
export const parts = (goal: string, list: readonly GatherPart[]): QuestStep => ({
  goal,
  task: { by: 'gather', parts: list },
});
/** A part of several: somebody to have a word with. */
export const word = (person: string, goal: string, ...lines: string[]): GatherPart => ({
  id: person,
  goal,
  task: { by: 'talk', person, lines },
});
/** So many of a list for each rank, the first ones first. */
export const some = <T>(list: readonly T[], from: number, rank: CrewRank): T[] =>
  list.slice(0, Math.min(list.length, from + rank - 1));

/** Minutes to a landed fish, all in, and in how many casts one so rare or rarer comes up. */
const A_FISH = 0.6;
const CASTS: Partial<Record<RarityId, number>> = { uncommon: 2.5, rare: 8, epic: 30 };
/** Of those landed, about this share is landed clean. */
const CLEAN = 0.6;

function fishing(task: QuestTask): number {
  switch (task.by) {
    case 'catch':
      return (
        (task.count * A_FISH * (CASTS[task.rarity ?? 'common'] ?? 1)) / (task.clean ? CLEAN : 1)
      );
    case 'bring':
      // One kind among the common ones of a water.
      return task.count * A_FISH * 4;
    case 'show':
      // One is often in the bag already.
      return A_FISH * (CASTS[task.wants.rarity ?? 'common'] ?? 1) * (task.wants.special ? 6 : 0.5);
    case 'gather':
      return task.parts.reduce((sum, part) => sum + fishing(part.task), 0);
    default:
      return 0;
  }
}

/** Trust by what a job takes out of somebody's day. */
const trustFor = (minutes: number): 1 | 2 | 3 => (minutes < 8 ? 1 : minutes < 18 ? 2 : 3);

/** Every plan as a job for each of its ranks. */
export const jobsOf = (crew: CrewId, plans: readonly CrewJobPlan[]): CrewJob[] =>
  plans.flatMap(({ id, ranks: [from, to], name, by, ask, steps, away, needs }) =>
    ([1, 2, 3, 4, 5] as const)
      .filter((rank) => rank >= from && rank <= to)
      .map((rank): CrewJob => {
        const all = steps(rank);
        const inWater = all.reduce((sum, { task }) => sum + fishing(task), 0);
        return {
          quest: {
            id: `${crew}-${id}-${rank}`,
            name,
            kind: 'job',
            giver: by,
            ask: [ask],
            steps: all,
            prize: { coins: 0, xp: 0 },
          },
          crew,
          rank,
          trust: trustFor(inWater + away),
          minutes: { fishing: Math.round(inWater * 10) / 10, away },
          ...(needs && { needs }),
        };
      }),
  );
