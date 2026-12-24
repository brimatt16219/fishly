import { Entry, repeated, show } from './entry.ts';
import type { CaseRules, Content, QuestTask } from './types.ts';
import { checkOpens } from './validateInsides.ts';

/** The checks of the Unpaid Bill, of cases, and of whoever has to be talked round. */

const LONGEST_NAME = 24;
const LONGEST_CALL = 32;
const LONGEST_LINE = 110;
const LONGEST_SAY = 34;
const MOST_ANSWERS = 6;

type PersuadeTask = Extract<QuestTask, { by: 'persuade' }>;

function checkBill({ bill, areas, insides }: Content, problems: string[]): void {
  const entry = new Entry('The Unpaid Bill', problems);
  if (!insides.some(({ rooms }) => rooms.some(({ id }) => id === bill.room))) {
    entry.fail(`${show(bill.room)} is no room.`);
  }
  if (!areas.some(({ id }) => id === bill.quiet.area)) entry.fail('its quiet is in no water.');
  entry.range('the wait', bill.quiet.wait, 0.2, 1);
  entry.range('the seconds of quiet', bill.quiet.seconds, 60, 900);
  const twice = repeated(bill.guests.map(({ id }) => id));
  if (twice !== undefined) entry.fail(`two of its guests are called ${show(twice)}.`);
  for (const { id, name, call } of bill.guests) {
    entry.id('the id of a guest', id);
    entry.text('the name of a guest', name, LONGEST_NAME);
    entry.text('what a guest calls', call, LONGEST_CALL);
  }
  for (const count of bill.servings) {
    entry.whole('the count of a serving', count, 2, bill.guests.length - 1);
  }
  entry.range('the seconds between calls', bill.callEvery, 0.8, 4);
  entry.range('how long they wait', bill.patience, 15, 90);
  entry.whole('the count of slips', bill.slips, 1, 9);
  const { begins, slips, ends, late, done } = bill.says;
  for (const line of [begins, ...slips, ends, late, ...done]) {
    entry.text('what the landlord says', line, LONGEST_LINE);
  }
}

/** Whether what one can see leaves one suspect of all, and so does what one can hear. */
function checkCase(rules: CaseRules, { quests, townsfolk }: Content, problems: string[]): void {
  const entry = new Entry(`Case ${show(rules.id)}`, problems);
  const quest = quests.find(({ id }) => id === rules.id);
  const steps = quest?.steps.map(({ task }) => task) ?? [];
  const spots = steps.flatMap((task) => (task.by === 'find' ? task.spots.map(({ id }) => id) : []));
  const accusing = steps.find((task) => task.by === 'persuade');
  if (accusing?.rounds.length !== 2)
    entry.fail('it must be ended by who it was and how one knows.');
  const [who, how] = accusing?.rounds ?? [];
  for (const { spot, reads, name } of rules.clues) {
    entry.text('the name of a clue', name, LONGEST_NAME + 4);
    if (!spots.includes(spot)) entry.fail(`its quest has no spot ${show(spot)}.`);
    const isAlibi = rules.suspects.some(({ alibi }) => alibi === spot);
    if (isAlibi && !(reads.holds && reads.fails)) {
      entry.fail(`${show(spot)} must say what is heard there if an alibi holds, and if it fails.`);
    }
    for (const lines of Object.values(reads)) {
      for (const line of lines)
        entry.text(`what is read at ${show(spot)}`, line, LONGEST_LINE + 10);
    }
  }
  const signs = rules.suspects.map(({ marks }) => JSON.stringify(marks));
  const same = repeated(signs);
  if (same !== undefined) entry.fail(`two of the suspects leave the same marks, ${same}.`);
  const alibis = repeated(rules.suspects.map(({ alibi }) => alibi));
  if (alibis !== undefined) entry.fail(`two of the suspects were at ${show(alibis)}.`);
  for (const { person, marks, alibi, truth, thanks } of rules.suspects) {
    if (!townsfolk.people.some(({ id }) => id === person)) {
      entry.fail(`${person} is not one of the townsfolk.`);
    }
    for (const [spot, word] of Object.entries(marks)) {
      const clue = rules.clues.find((one) => one.spot === spot);
      if (!clue?.reads[word]) entry.fail(`there is nothing to read of ${word} at ${show(spot)}.`);
    }
    if (!who?.answers.some(({ id }) => id === person)) entry.fail(`${person} cannot be accused.`);
    if (!how?.answers.some(({ id }) => id === alibi)) entry.fail(`${alibi} cannot be named.`);
    if (truth.length < 1 || truth.length > 3) entry.fail(`the truth of ${person} is too long.`);
    for (const line of [...truth, thanks]) entry.text('the truth', line, LONGEST_LINE + 10);
  }
  for (const { id } of who?.answers ?? []) {
    if (!rules.suspects.some(({ person }) => person === id) && !rules.others[id]) {
      entry.fail(`nothing is said of accusing ${id}.`);
    }
  }
  for (const line of Object.values(rules.others))
    entry.text('what is said', line, LONGEST_LINE + 10);
}

function checkTalk(
  quest: string,
  { rounds }: PersuadeTask,
  content: Content,
  problems: string[],
): void {
  const entry = new Entry(`Talk of ${show(quest)}`, problems);
  const way = content.persuasions[quest];
  if (!way) {
    entry.fail('nothing says which answers get anywhere (`secret/persuasions.ts`).');
    return;
  }
  if (rounds.length === 0) entry.fail('it has no rounds.');
  if (way.by === 'case' && !content.cases.some(({ id }) => id === way.case)) {
    entry.fail(`${show(way.case)} is no case.`);
  }
  if (way.by === 'rounds' && way.goes.length !== rounds.length) {
    entry.fail('there must be a list of right answers for each round.');
  }
  rounds.forEach(({ says, answers }, at) => {
    for (const line of says) entry.text('what they say', line, LONGEST_LINE);
    if (answers.length < 2 || answers.length > MOST_ANSWERS) {
      entry.fail(`a round must have 2 to ${MOST_ANSWERS} answers.`);
    }
    const twice = repeated(answers.map(({ id }) => id));
    if (twice !== undefined) entry.fail(`two answers of a round are called ${show(twice)}.`);
    for (const { id, say, answer, opens, hint } of answers) {
      entry.id('the id of an answer', id);
      entry.text('an answer', say, LONGEST_SAY);
      if (way.by === 'rounds' || at === 0) entry.text('what is said to it', answer, LONGEST_LINE);
      if (opens) {
        checkOpens(entry, opens, content);
        if (hint === undefined) entry.fail(`${show(id)} may be shut, but hints at nothing.`);
        else entry.text('its hint', hint, LONGEST_LINE);
      }
    }
    if (way.by !== 'rounds') return;
    const right = way.goes[at] ?? [];
    if (right.length === 0 || right.some((id) => !answers.some((one) => one.id === id))) {
      entry.fail(`round ${at + 1} has no right answer, or one that nobody can give.`);
    }
  });
}

export function checkBillAndCases(content: Content, problems: string[]): void {
  checkBill(content, problems);
  for (const rules of content.cases) checkCase(rules, content, problems);
  for (const { id, steps } of content.quests) {
    const talks = steps.flatMap(({ task }) => (task.by === 'persuade' ? [task] : []));
    // What talks somebody round is kept by the quest, so a quest has room for one.
    if (talks.length > 1)
      problems.push(`Quest ${show(id)}: only one step may talk somebody round.`);
    for (const task of talks) checkTalk(id, task, content, problems);
  }
}
