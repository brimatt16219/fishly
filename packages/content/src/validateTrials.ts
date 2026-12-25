import { Entry, show } from './entry.ts';
import type { Content, TrialRule, TrialTask } from './types.ts';

/** Trials at the reel, and an exam for each main rod that hangs on nothing else. */

const LONGEST_LINE = 110;
/** The largest coins of an exam, as a share of what its rod costs: an honour, and no way to earn. */
const EXAM_PAYS = 0.15;
/** Under this a rod is too cheap for a share of it to say anything. */
const CHEAP = 1_000;

function checkRule(entry: Entry, rule: TrialRule): void {
  switch (rule.by) {
    case 'handsOff':
      entry.range('the seconds without a press', rule.seconds, 2, 8);
      break;
    case 'half':
      entry.range('the farthest right of the bar', rule.most, 0.4, 0.7);
      break;
    case 'blind':
      entry.range('the seconds in the dark', rule.seconds, 0.5, 2);
      break;
    case 'hammer':
      entry.range('the seconds from blow to blow', rule.every, 1.5, 5);
      entry.range('the width of a blow', rule.window, 0.05, 0.2);
      entry.range('what a blow costs', rule.costs, 0.05, 0.3);
      break;
    case 'gentle':
      entry.range('the speed that is gentle', rule.speed, 0.2, 0.8);
      break;
    case 'ends':
      entry.whole('the plates', rule.plates, 3, 14);
      break;
    case 'still':
      entry.range('the seconds of drumming', rule.seconds, 1, 4);
      entry.range('how far the bar may stray', rule.within, 0.05, 0.15);
      break;
    case 'gusts':
      entry.range('the seconds from gust to gust', rule.every, 1.5, 5);
      entry.range('the seconds of a gust', rule.lasts, 0.3, rule.every / 2);
      entry.range('how fast a gust is', rule.speed, 0.2, 1);
      entry.range('what a gust costs', rule.costs, 0.05, 0.3);
      break;
  }
}

/** One trial of a quest. */
export function checkTrial(entry: Entry, task: TrialTask, content: Content): void {
  const { person, rule, lands, path, rod, says, lines, lost } = task;
  if (!content.townsfolk.people.some(({ id }) => id === person)) {
    entry.fail(`${person} is not one of the townsfolk.`);
  }
  if (rod !== undefined && !content.rods.some(({ id }) => id === rod)) {
    entry.fail(`${show(rod)} is not a rod.`);
  }
  checkRule(entry, rule);
  entry.range('the seconds that bring it in', lands, 8, 25);
  if (path.length < 2) entry.fail('its paper fish goes nowhere.');
  for (const [to, seconds, stays = 0] of path) {
    entry.range('a place on its way', to, 0.05, 0.95);
    entry.range('the seconds of a move', seconds, 0.3, 6);
    entry.range('the seconds of a rest', stays, 0, 8);
  }
  for (const line of [...says, ...lines, lost]) {
    entry.text('what is said at the trial', line, LONGEST_LINE);
  }
  if (says.length < 1 || says.length > 4) entry.fail('the rule must have 1 to 4 lines.');
  if (lines.length < 1 || lines.length > 4) entry.fail('the praise must have 1 to 4 lines.');
}

export function checkExams({ quests, rods }: Content, problems: string[]): void {
  for (const quest of quests) {
    const entry = new Entry(`Quest ${show(quest.id)}`, problems);
    const { kind, exams, steps, prize } = quest;
    const trials = steps.filter(({ task }) => task.by === 'trial');
    // The page and the room know a trial by its quest alone.
    if (trials.length > 1) entry.fail('it has two trials, and a quest has room for one.');
    if ((kind === 'exam') !== (exams !== undefined)) entry.fail('an exam must say of which rod.');
    if (exams === undefined) continue;
    const rod = rods.find(({ id }) => id === exams);
    if (!rod || (rod.path !== 'main' && rod.twin === undefined)) {
      entry.fail(`${show(exams)} is no main rod.`);
      continue;
    }
    for (const { task } of steps) {
      const its = task.by === 'gather' ? task.parts.map((part) => part.task) : [task];
      if (its.some((one) => !('rod' in one) || one.rod !== exams)) {
        entry.fail('all of an exam is done with its own rod.');
      }
    }
    if (trials.length !== 1) entry.fail('an exam ends with a trial.');
    if (prize.rod || prize.gear || prize.trap) entry.fail('an exam gives no gear.');
    if (prize.coins > Math.max(CHEAP, rod.price) * EXAM_PAYS) entry.fail('it pays too much.');
  }
  for (const rod of rods) {
    if (rod.path !== 'main' && rod.twin === undefined) continue;
    const { length } = quests.filter(({ exams }) => exams === rod.id);
    if (length !== 1) problems.push(`Rod "${rod.id}": it must have one exam, and has ${length}.`);
  }
}
