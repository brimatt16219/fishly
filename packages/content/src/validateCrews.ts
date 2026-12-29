import { CREW_IDS, PARROT_SUBJECTS } from './crewTypes.ts';
import { placeNamed } from './districts.ts';
import { Entry, repeated, show } from './entry.ts';
import type { Content, QuestTask } from './types.ts';

const LONGEST_NAME = 24;
const LONGEST_GOAL = 46;
const LONGEST_LINE = 110;
const LONGEST_LABEL = 24;
/** So that a player sees another job each time one is done, whatever they have or lack. */
const FEWEST_JOBS = 5;

type CheckTask = (entry: Entry, where: string, task: QuestTask) => void;

/** The three crews of Lashings and their jobs, Jethro's barrow and the parrot. */
export function checkCrews(content: Content, problems: string[], checkTask: CheckTask): void {
  const { crews: rules, townsfolk, levels, looks, social, boats, sea } = content;
  const isPerson = (id: string): boolean => townsfolk.people.some((person) => person.id === id);

  if (rules.crews.map(({ id }) => id).join() !== CREW_IDS.join()) {
    problems.push(`Crews: must be ${CREW_IDS.join(', ')}, in this order.`);
  }
  for (const crew of rules.crews) {
    const entry = new Entry(`Crew ${show(crew.id)}`, problems);
    entry.text('name', crew.name, LONGEST_NAME);
    entry.text('note', crew.note, 60);
    if (!isPerson(crew.captain)) entry.fail(`${show(crew.captain)} is not one of the townsfolk.`);
    if (crew.ranks.length !== 5) entry.fail('it must have five ranks.');
    if (crew.after && crew.shut === undefined) entry.fail('it is shut at first, and says nothing.');
    if (crew.shut !== undefined) entry.text('what is said while shut', crew.shut, LONGEST_LINE);
    if (crew.board) entry.text('the label of its board', crew.board.label, LONGEST_LABEL);
    const { rows } = crew.flag;
    if (rows.length !== 7 || rows.some((row) => !/^[.#]{7}$/.test(row))) {
      entry.fail('its flag must be seven rows of seven, of . and #.');
    }
    crew.ranks.forEach(({ title, trust, words, gift }, i) => {
      const which = `rank ${i + 1}`;
      entry.text(`the title of ${which}`, title, LONGEST_NAME);
      entry.text(`the words of ${which}`, words, LONGEST_LINE);
      entry.whole(`the trust of ${which}`, trust, (crew.ranks[i - 1]?.trust ?? 0) + 1, 1_000);
      const names = (list: readonly { id: string; earn?: unknown }[], id: string): boolean =>
        JSON.stringify(list.find((one) => one.id === id)?.earn) ===
        JSON.stringify({ by: 'crew', crew: crew.id, rank: i + 1 });
      const isThere =
        gift === undefined ||
        gift.is === 'flag' ||
        (gift.is === 'look' && names(looks.styles.hat, gift.style)) ||
        (gift.is === 'tool' && names(social.emotes, gift.emote)) ||
        (gift.is === 'boat' && names(boats, gift.boat));
      if (!isThere) entry.fail(`what ${which} gives is not earned by that rank, or is nothing.`);
    });
    for (const rank of [1, 2, 3, 4, 5]) {
      const own = rules.jobs.filter((job) => job.crew === crew.id && job.rank === rank);
      const plain = own.filter(({ needs }) => !needs);
      if (own.length < 10) entry.fail(`rank ${rank} has only ${own.length} jobs.`);
      // Whoever has no boat, and has been nowhere, still finds work.
      if (plain.length < FEWEST_JOBS) {
        entry.fail(`rank ${rank} has only ${plain.length} jobs that ask for nothing first.`);
      }
    }
  }

  const twice = repeated(rules.jobs.map(({ quest }) => quest.id));
  if (twice) problems.push(`Crews: two jobs are called ${twice}.`);
  for (const { quest, needs, minutes } of rules.jobs) {
    const entry = new Entry(`Job ${show(quest.id)}`, problems);
    entry.id('id', quest.id);
    if (quest.id.length > 40) entry.fail('its id is longer than 40 letters.');
    if (content.quests.some(({ id }) => id === quest.id)) entry.fail('a quest has the same id.');
    entry.text('name', quest.name, LONGEST_NAME);
    if (!isPerson(quest.giver)) entry.fail(`${show(quest.giver)} is not one of the townsfolk.`);
    for (const line of quest.ask) entry.text('ask', line, LONGEST_LINE);
    entry.range('minutes', minutes.fishing + minutes.away, 1, 60);
    if (needs?.level !== undefined) entry.whole('needs.level', needs.level, 2, levels.cap);
    if (needs?.visited !== undefined && !placeNamed(sea, needs.visited)) {
      entry.fail(`${show(needs.visited)} is no place in the sea.`);
    }
    if (quest.steps.length === 0) entry.fail('there is nothing to do.');
    quest.steps.forEach(({ goal, task }, at) => {
      entry.text(`the goal of step ${at + 1}`, goal, LONGEST_GOAL);
      if (task.by === 'solve') entry.fail('a puzzle is solved once and for all.');
      checkTask(entry, `step ${at + 1}`, task);
    });
  }

  checkBarrow(content, problems, isPerson);
  checkParrot(content, problems, isPerson);
}

function checkBarrow(
  { haggle: rules, baits, parts, levels }: Content,
  problems: string[],
  isPerson: (id: string) => boolean,
): void {
  const entry = new Entry('Haggling', problems);
  if (!isPerson(rules.seller)) entry.fail(`${show(rules.seller)} is not one of the townsfolk.`);
  entry.text('the label', rules.place.label, LONGEST_LABEL);
  entry.whole('wares', rules.wares, 1, 6);
  entry.range('hours', rules.hours, 1, 24);
  if (rules.goods.filter(({ level = 1 }) => level === 1).length < 2) {
    entry.fail('there is too little for a first level.');
  }
  for (const { id, name, pitch, gives, worth, level = 1 } of rules.goods) {
    const ware = new Entry(`Ware ${show(id)}`, problems);
    ware.id('id', id);
    ware.text('name', name, LONGEST_NAME);
    ware.text('pitch', pitch, LONGEST_LINE);
    ware.whole('level', level, 1, levels.cap);
    ware.whole('worth', worth, 1, 1_000_000);
    ware.whole('count', gives.count, 1, 200);
    if (gives.kind === 'bait') {
      const bait = baits.find((one) => one.id === gives.id);
      if (!bait) ware.fail(`${show(gives.id)} is not a bait.`);
      else if (worth !== bait.price * gives.count) ware.fail('it is not worth what a shop asks.');
    } else {
      const part = parts.find((one) => one.id === gives.id);
      if (!part || part.worth === 0) ware.fail(`${show(gives.id)} is no part that has a worth.`);
      // A part counts as a fifth of what fishing for one brings.
      else ware.range('worth', worth, part.worth * gives.count * 3, part.worth * gives.count * 5);
    }
  }
  entry.range('opens.first', rules.opens.first, 1, 3);
  entry.range('opens.full', rules.opens.full, rules.opens.first, 5);
  entry.range('the floor', rules.floor[0], 0.5, rules.floor[1]);
  entry.range('the floor', rules.floor[1], rules.floor[0], 1);
  entry.whole('patience', rules.patience[0], 2, rules.patience[1]);
  for (const { id, label, share, gives, hurts, answers } of rules.offers) {
    entry.text(`the label of ${id}`, label, LONGEST_LABEL);
    if (!label.includes('{n}')) entry.fail(`the label of ${id} does not say how much.`);
    entry.range(`the share of ${id}`, share, 0.1, rules.near - 0.01);
    entry.range(`what ${id} gives`, gives, 0, 1);
    entry.whole(`what ${id} hurts`, hurts, 1, rules.patience[0]);
    for (const line of answers) entry.text(`an answer to ${id}`, line, LONGEST_LINE);
  }
  const { leaves, looks, offended, sold } = rules;
  const said = [
    ...leaves.calls,
    leaves.lets,
    ...looks.map(({ words }) => words),
    ...offended,
    ...Object.values(sold).flat(),
  ];
  for (const line of said) entry.text('a line', line, LONGEST_LINE);
  if (looks.at(-1)?.least !== 0) entry.fail('he has nothing to say of an empty purse.');
}

function checkParrot(
  { parrot, quests }: Content,
  problems: string[],
  isPerson: (id: string) => boolean,
): void {
  const entry = new Entry('The parrot', problems);
  if (!isPerson(parrot.person)) entry.fail(`${show(parrot.person)} is not one of the townsfolk.`);
  const steps = quests.find(({ id }) => id === parrot.quest)?.steps.length;
  if (steps === undefined) entry.fail(`${show(parrot.quest)} is not a quest.`);
  else entry.whole('to', parrot.to, parrot.from + 1, steps);
  entry.range('stays', parrot.stays, 1, 120);
  for (const subject of PARROT_SUBJECTS) {
    if (parrot.says[subject].length === 0) entry.fail(`he has nothing to say of ${subject}.`);
    for (const line of parrot.says[subject]) entry.text('a remark', line, LONGEST_LINE);
  }
}
