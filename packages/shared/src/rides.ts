import type { Boat, Quest, RideTask, Townsperson } from '@fishly/content';
import { deckSpots } from './pets.ts';
import { ABOARD, type QuestRecord, stepOf, whereNow } from './quests.ts';
import { fitsDeck } from './sail.ts';

/**
 * People taken along by boat: who waits at a landing, who is aboard, where they sit,
 * and where everybody is for a player whose quests stand as they do. The room decides
 * by these, and the page draws by them.
 */

/** Somebody who is to be taken along now, or sits in the boat already. */
export interface RideNow {
  quest: Quest;
  task: RideTask;
  aboard: boolean;
}

/** How far a player may stand from somebody to help them into the boat, in metres. */
export const RIDE_REACH = 3;
/** How far from them the boat may lie: at any berth of the same landing. */
export const RIDE_BOAT = 34;

/** Every ride a player has in hand, in the order of their quests. */
export function ridesNow(quests: readonly Quest[], records: Iterable<QuestRecord>): RideNow[] {
  const rides: RideNow[] = [];
  for (const record of records) {
    if (record.done) continue;
    const quest = quests.find(({ id }) => id === record.quest);
    const task = quest && stepOf(quest, record)?.task;
    if (quest && task?.by === 'ride')
      rides.push({ quest, task, aboard: record.found.includes(ABOARD) });
  }
  return rides;
}

/**
 * Where somebody is for a player: waiting at a landing, where a step puts them, or
 * where they live. Nothing while they sit in the boat, and nothing for one who is
 * about only for a quest (`called`) while no step says where.
 */
export function whereAbouts<
  P extends Pick<Townsperson, 'id' | 'x' | 'y' | 'z' | 'turn' | 'later' | 'called' | 'gone'>,
>(person: P, quests: readonly Quest[], records: readonly QuestRecord[]): P | undefined {
  for (const record of records) {
    if (record.done) continue;
    const quest = quests.find(({ id }) => id === record.quest);
    const step = quest && stepOf(quest, record);
    if (step?.task.by === 'ride' && step.task.person === person.id) {
      return record.found.includes(ABOARD) ? undefined : { ...person, ...step.task.from };
    }
    const stands = step?.stands?.find((one) => one.person === person.id);
    if (stands) {
      const { x, y, z, turn } = stands;
      return { ...person, x, y, z, turn };
    }
  }
  if (person.called) return undefined;
  if (records.some(({ quest, done }) => done && quest === person.gone)) return undefined;
  return whereNow(
    person,
    records.filter(({ done }) => done).map(({ quest }) => quest),
  );
}

/** How much of the way of a ride is behind a boat that lies here, from 0 to 1. */
export function shareOfWay({ from, to }: RideTask, at: { x: number; z: number }): number {
  const whole = Math.hypot(to.x - from.x, to.z - from.z);
  const left = Math.hypot(to.x - at.x, to.z - at.z);
  return whole > 0 ? Math.min(1, Math.max(0, 1 - left / whole)) : 1;
}

/** Metres to the helm that a passenger would like best, and to the animal at the bow. */
const FROM_HELM = 1.1;
const FROM_PET = 0.6;

/** Where a passenger sits on a deck: near the helm, out of the way of whoever sails and of a pet. */
export function riderSeat(boat: Boat): { x: number; z: number } {
  const [pet] = deckSpots(boat, 1);
  const along = (from: number, to: number): number[] =>
    Array.from({ length: 9 }, (_, i) => from + ((to - from) * (i + 0.5)) / 9);
  const cost = ({ x, z }: { x: number; z: number }): number => {
    const helm = Math.hypot(x - boat.helm.x, z - boat.helm.z);
    const animal = pet ? Math.hypot(x - pet.x, z - pet.z) : FROM_PET;
    // Before the helm, where whoever sails can see them.
    const behind = z < boat.helm.z ? 0.3 : 0;
    return Math.abs(helm - FROM_HELM) + Math.max(0, FROM_PET - animal) + behind + Math.abs(x) * 0.1;
  };
  const [best] = boat.deck
    .flatMap(([ax, az, bx, bz]) =>
      along(ax, bx).flatMap((x) => along(az, bz).map((z) => ({ x, z }))),
    )
    .filter(({ x, z }) => fitsDeck(boat, x, z))
    .sort((a, b) => cost(a) - cost(b));
  return best ?? pet ?? { x: boat.helm.x, z: boat.helm.z + 0.5 };
}
