import { Entry, show } from './entry.ts';
import { ANSWERED, HINTED } from './questHints.ts';
import type { Content } from './types.ts';
import { checkReplies, checkWhen } from './validateSays.ts';

/** Longest line in a talk and longest words on a button, on a phone held upright. */
const LONGEST_LINE = 110;
const LONGEST_ASK = 34;
/** The most to ask somebody at once: a thumb has to get past them. */
const MOST_TOPICS = 4;
/** The most a gift is worth, in coins: a small thing, that nobody has missed. */
const MOST_WORTH = 150;

/** Checks what people may be asked, what they give once, and the hints of quests. */
export function checkAsking(content: Content, problems: string[]): void {
  const { topics, onceGifts, townsfolk, quests, baits, sea, levels } = content;
  const personOf = (id: string) => townsfolk.people.find((one) => one.id === id);
  const seen = new Set<string>();
  const once = (entry: Entry, id: string): void => {
    if (seen.has(id)) entry.fail('is there twice.');
    seen.add(id);
  };

  for (const { person: id, line, topics: own } of topics) {
    const entry = new Entry(`Topics of ${show(id)}`, problems);
    once(entry, `topics/${id}`);
    const person = personOf(id);
    if (!person) {
      entry.fail('there is no such person.');
      continue;
    }
    entry.text('the line', line, LONGEST_LINE);
    if (own.length === 0 || own.length > MOST_TOPICS) {
      entry.fail(`there must be 1 to ${MOST_TOPICS} things to ask.`);
    }
    if (own.every(({ when }) => when)) entry.fail('there must be something to ask at any time.');
    for (const { ask, answer, when } of own) {
      once(entry, `topics/${id}/${ask}`);
      entry.text('a question', ask, LONGEST_ASK);
      if (answer.length === 0 || answer.length > 2) entry.fail('an answer has one line or two.');
      for (const words of answer) entry.text('an answer', words, LONGEST_LINE);
      if (when) checkWhen(entry, person, when, content);
    }
  }

  for (const { id, person, ask, needs, lines, gives, replies } of onceGifts) {
    const entry = new Entry(`Gift ${show(id)}`, problems);
    entry.id('id', id);
    once(entry, `gift/${id}`);
    if (!personOf(person)) entry.fail(`${show(person)}, who gives it, does not exist.`);
    entry.text('what one asks', ask, LONGEST_ASK);
    for (const words of lines) entry.text('a line', words, LONGEST_LINE);
    if (lines.length === 0) entry.fail('nothing is said with it.');
    if (Object.keys(needs).length === 0) entry.fail('it must say who it is for.');
    if (needs.level !== undefined) entry.whole('needs.level', needs.level, 1, levels.cap);
    if (needs.quest !== undefined && !quests.some((quest) => quest.id === needs.quest)) {
      entry.fail(`${show(needs.quest)} is not a quest.`);
    }
    const places = [...[...sea.places, ...sea.districts].map(({ id }) => id), ...sea.wanderers];
    if (needs.visited !== undefined && !places.includes(needs.visited)) {
      entry.fail(`${show(needs.visited)} is no place.`);
    }
    const bait = baits.find((one) => one.id === gives.bait?.id);
    if (gives.bait && !bait) entry.fail(`${show(gives.bait.id)} is not a bait.`);
    entry.whole('coins', gives.coins, 0, MOST_WORTH);
    if (gives.bait) entry.whole('bait', gives.bait.count, 1, 99);
    const worth = gives.coins + (bait?.price ?? 0) * (gives.bait?.count ?? 0);
    entry.range('what it is worth', worth, 1, MOST_WORTH);
    if (replies) checkReplies(entry, 'a gift', replies);
  }

  for (const { quest: id, step } of HINTED) {
    const quest = quests.find((one) => one.id === id);
    const entry = new Entry(`Hints of ${show(id)}`, problems);
    if (!quest) entry.fail('there is no such quest.');
    else if (!quest.steps[step]) entry.fail(`it has no step ${step + 1}.`);
  }
  for (const id of ANSWERED) {
    if (quests.some((quest) => quest.id === id)) continue;
    new Entry(`Answers of ${show(id)}`, problems).fail('there is no such quest.');
  }
  for (const { id, steps } of quests) {
    steps.forEach(({ hints }, at) => {
      if (!hints) return;
      const entry = new Entry(`Quest ${show(id)}, step ${at + 1}`, problems);
      for (const hint of hints) entry.text('a hint', hint, LONGEST_LINE);
      if (new Set(hints).size < hints.length) entry.fail('says the same hint twice.');
    });
  }
}
