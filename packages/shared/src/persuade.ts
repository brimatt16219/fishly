import type {
  CaseRules,
  Clue,
  PersuadeAnswer,
  PersuadeRound,
  Persuasion,
  QuestTask,
  Suspect,
} from '@fishly/content';
import { type Done, hasDone } from './insides.ts';
import { drawnOrder } from './quests.ts';

/**
 * Talking somebody round, and finding out who did it (`packages/content/src/persuadeTypes.ts`).
 * What a player has said so far in such a talk is kept with their quest, as the ids of the
 * answers. The room judges every one; the page knows neither which is right nor, in a case,
 * who it was.
 */

export type PersuadeTask = Extract<QuestTask, { by: 'persuade' }>;

/** What a player has said so far that got somewhere: only words that still fit the rounds. */
export function saidSoFar(task: PersuadeTask, found: readonly string[]): string[] {
  const said: string[] = [];
  for (const [at, id] of found.entries()) {
    if (at >= task.rounds.length - 1 || !task.rounds[at]?.answers.some((one) => one.id === id)) {
      break;
    }
    said.push(id);
  }
  return said;
}

/** The round of the talk a player is in. */
export const roundOf = (task: PersuadeTask, found: readonly string[]): PersuadeRound | undefined =>
  task.rounds[saidSoFar(task, found).length];

/** Whether somebody may say a thing: what it asks for is done or found. */
export const maySay = ({ opens }: Pick<PersuadeAnswer, 'opens'>, done: Done): boolean =>
  !opens || hasDone(opens, done);

/** Which of a case's suspects it was, for one player: the same always, and of no use to anybody else. */
export function culpritOf(rules: CaseRules, owner: string): Suspect | undefined {
  const [first = 0] = drawnOrder(owner, rules.id, rules.suspects.length);
  return rules.suspects[first];
}

/**
 * What comes of an answer. `on`: the talk goes on. `won`: they are talked round. `no`: it got
 * nowhere; in a case it begins again from the first round, and elsewhere stays where it is.
 */
export type Judged = { as: 'on' | 'no'; said: string[] } | { as: 'won' };

export function judge(
  task: PersuadeTask,
  persuasion: Persuasion,
  found: readonly string[],
  answer: string,
  culprit?: Suspect,
): Judged {
  const before = saidSoFar(task, found);
  const said = [...before, answer];
  const isLast = said.length >= task.rounds.length;
  if (persuasion.by === 'rounds') {
    if (!persuasion.goes[before.length]?.includes(answer)) return { as: 'no', said: before };
    return isLast ? { as: 'won' } : { as: 'on', said };
  }
  if (!isLast) return { as: 'on', said };
  const isRight = culprit !== undefined && said[0] === culprit.person && answer === culprit.alibi;
  return isRight ? { as: 'won' } : { as: 'no', said: [] };
}

/** What there is to see or to hear at one of the spots of a case, by who it was. */
export function clueWord({ spot, reads }: Clue, culprit: Suspect): string {
  const word = culprit.marks[spot] ?? (culprit.alibi === spot ? 'fails' : 'holds');
  return reads[word] ? word : 'same';
}

/** From the room: what was seen at a spot of a case, again each time a page comes in. */
export interface ClueSeen {
  spot: string;
  word: string;
}

/** What a player has found out in a case, as the room tells their page. */
export interface CaseView {
  case: string;
  /** What stands at the spots that can be seen from afar, seen to or not. */
  shows: readonly ClueSeen[];
  /** What has been looked at and listened to. */
  seen: readonly ClueSeen[];
}
