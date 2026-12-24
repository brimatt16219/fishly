import type { Content } from '@fishly/content/secret';
import {
  type CaseView,
  type ClueSeen,
  clueWord,
  culpritOf,
  type Done,
  judge,
  maySay,
  type QuestMessage,
  type QuestProblem,
  type QuestRecord,
  roundOf,
} from '@fishly/shared';
import type { Quests } from './Quests.ts';

/**
 * Talking somebody round, and what a player has found out in a case. What is right, and
 * who it was, is known here and nowhere on a page; both are judged by `persuade.ts`.
 */

type Told = Extract<QuestMessage, { type: 'persuaded' }>;

/** What comes of something said: what the page is told, and the record to save unless the step is over. */
export function persuade(
  quests: Quests,
  content: Pick<Content, 'persuasions' | 'cases'>,
  { quest, answer }: { quest: string; answer: string },
  done: Omit<Done, 'records' | 'places'>,
): { problem: QuestProblem } | { told: Told; kept?: QuestRecord } {
  const at = quests.stepOf(quest);
  const task = at?.step.task;
  const persuasion = content.persuasions[quest];
  if (!at || task?.by !== 'persuade' || !persuasion) return { problem: 'unknown' };
  const { found } = at.record;
  const said = roundOf(task, found)?.answers.find(({ id }) => id === answer);
  if (!said) return { problem: 'unknown' };
  if (!maySay(said, { ...done, records: quests.taken, places: quests.places })) {
    return { problem: 'now' };
  }
  const rules =
    persuasion.by === 'case' ? content.cases.find(({ id }) => id === persuasion.case) : undefined;
  const culprit = rules && culpritOf(rules, quests.owner);
  const came = judge(task, persuasion, found, answer, culprit);
  const told: Told = { type: 'persuaded', quest, answer, as: came.as };
  if (came.as === 'won') return { told };
  const kept = quests.keepSaid(quest, came.said);
  return { told, ...(kept && { kept }) };
}

/** What there is to be seen in each case a player is on, and what they have looked at and heard. */
export function casesOf(quests: Quests, { cases }: Pick<Content, 'cases'>): CaseView[] {
  return cases.flatMap((rules): CaseView[] => {
    const at = quests.stepOf(rules.id);
    const culprit = culpritOf(rules, quests.owner);
    if (!at || !culprit) return [];
    const { quest, record } = at;
    const isSeen = (spot: string): boolean =>
      quest.steps.some(
        ({ task }, step) =>
          task.by === 'find' &&
          task.spots.some(({ id }) => id === spot) &&
          (step < record.step || (step === record.step && record.found.includes(spot))),
      );
    const told = rules.clues.map((clue): ClueSeen & { stands: boolean } => ({
      spot: clue.spot,
      word: clueWord(clue, culprit),
      stands: clue.models !== undefined,
    }));
    const plain = ({ spot, word }: ClueSeen): ClueSeen => ({ spot, word });
    return [
      {
        case: rules.id,
        shows: told.filter(({ stands }) => stands).map(plain),
        // What a door lets out is told to nobody who has not listened at it.
        seen: told.filter(({ spot }) => isSeen(spot)).map(plain),
      },
    ];
  });
}
