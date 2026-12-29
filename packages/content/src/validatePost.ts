import { placeNamed } from './districts.ts';
import { DRAWABLE, Entry, repeated } from './entry.ts';
import { type JobAsk, type JobTag, type LetterText, type Present, TOWN_IDS } from './postTypes.ts';
import type { Content } from './types.ts';

const LONGEST_WORDS = 48;
const LONGEST_NOTE = 76;
/** Jobs are small: nobody should have to make an evening of one. */
const MOST_MINUTES = 12;

/** The checks of mailboxes, boards of jobs, favours and letters. `validate.ts` runs them with the rest. */
export function checkPost(content: Content, problems: string[]): void {
  const { towns, jobs, sea, townsfolk } = content;
  const rules = new Entry('The boards of jobs', problems);
  // The table in the database numbers the places on a board from 0 to 7.
  rules.whole('hang', jobs.hang, jobs.plain, 8);
  rules.whole('hands', jobs.hands, 1, 9);
  rules.whole('level', jobs.level, 1, content.levels.cap);
  rules.range('pays.beside', jobs.pays.beside, 0.05, 0.3);
  rules.range('pays.instead', jobs.pays.instead, 1, 1.3);
  if (jobs.favours.wait % jobs.favours.aDay !== 0) {
    rules.fail('whole days of favours have to fit into those that wait.');
  }
  if (towns.map(({ id }) => id).join() !== TOWN_IDS.join()) {
    rules.fail('the towns are not those of TOWN_IDS, in their order.');
  }
  for (const town of towns) {
    const one = new Entry(`Town "${town.id}"`, problems);
    const place = placeNamed(sea, town.id);
    if (!place) one.fail('is no place in the sea.');
    for (const spot of [town.mailbox, town.board]) {
      if (place && Math.hypot(spot.x - place.x, spot.z - place.z) > place.radius) {
        one.fail('its mailbox or its board is not there.');
      }
    }
    one.text('says', town.says, LONGEST_NOTE);
    const tags = jobs.tags[town.id] ?? [];
    if (tags.length < jobs.hang + 2) one.fail('has too few tags for its days to differ.');
    for (const tag of tags) checkTag(tag, content, new Entry(`Job "${tag.id}"`, problems));
  }
  const all = [...Object.values(jobs.tags).flat(), ...jobs.asked].map(({ id }) => id);
  const twice = repeated(all);
  if (twice) rules.fail(`two of them are called "${twice}".`);
  for (const favour of jobs.asked) {
    const one = new Entry(`Favour "${favour.id}"`, problems);
    checkTag(favour, content, one);
    one.text('thanks', favour.thanks, LONGEST_NOTE);
    if (!townsfolk.people.some(({ id }) => id === favour.person)) {
      one.fail(`is asked by ${favour.person}, who is not one of the townsfolk.`);
    }
  }
  checkRound(content, new Entry('The parcel round', problems));
  const letter = new Entry('The first letter', problems);
  for (const wrong of letterProblems(content.post.welcome, content)) letter.fail(wrong);
}

function checkRound({ round, towns, levels }: Content, entry: Entry): void {
  entry.whole('level', round.level, 1, levels.cap);
  // One lies in a mailbox at most, and the first goes to one of the nearest.
  entry.whole('lie', round.lie, 1, towns.length);
  entry.whole('hands', round.hands, 1, round.lie);
  entry.range('pays', round.pays, 1, 4);
  if (round.things.length < round.lie * 2) entry.fail('its weeks would hardly differ.');
  const twice = repeated(round.things.map(({ id }) => id));
  if (twice) entry.fail(`two of its things are called "${twice}".`);
  for (const { id, what, note } of round.things) {
    entry.id('the id of a thing', id);
    entry.text(`what "${id}" is`, what, LONGEST_WORDS);
    entry.text(`the note on "${id}"`, note, LONGEST_NOTE);
  }
}

function checkTag(tag: JobTag, content: Content, entry: Entry): void {
  const { ask } = tag;
  entry.id('id', tag.id);
  entry.text('words', tag.words, LONGEST_WORDS);
  entry.text('note', tag.note, LONGEST_NOTE);
  entry.range('minutes', tag.minutes, ask.by === 'carry' ? 0 : 1, MOST_MINUTES);
  const isDrawn =
    ask.by === 'bring' ||
    ask.by === 'meet' ||
    ask.by === 'carry' ||
    (ask.by === 'catch' && Boolean(ask.waters ?? ask.fish));
  if (tag.words.includes('{x}') !== isDrawn) entry.fail('its words and what is drawn disagree.');
  if (tag.words.includes('{n}') !== ('count' in ask && ask.count > 1)) {
    entry.fail('its words and how many it asks for disagree.');
  }
  checkAsk(ask, content, entry);
}

function checkAsk(ask: JobAsk, content: Content, entry: Entry): void {
  const isPerson = (person: string): void => {
    if (!content.townsfolk.people.some(({ id }) => id === person)) {
      entry.fail(`names ${person}, who is not one of the townsfolk.`);
    }
  };
  if ('count' in ask) entry.whole('count', ask.count, 1, 20);
  if (ask.by === 'catch') {
    const area = content.areas.find(({ id }) => id === ask.area);
    for (const water of ask.waters ?? []) {
      if (!area?.habitats.some(({ id }) => id === water)) entry.fail(`names no water ${water}.`);
    }
  }
  if (ask.by === 'catch' || ask.by === 'bring') {
    for (const id of ask.fish ?? []) {
      const fish = content.fish.find((one) => one.id === id);
      const secret = content.secrets[id];
      if (!fish || !secret) entry.fail(`names no fish ${id}.`);
      else {
        if (fish.rarity !== 'common') entry.fail(`${id} is not Common: that may take all day.`);
        if (secret.only || secret.under) entry.fail(`${id} bites only now and then.`);
      }
    }
  }
  if (ask.by === 'meet') ask.people.forEach(isPerson);
  if (ask.by === 'emote' || ask.by === 'still') isPerson(ask.person);
  if (ask.by === 'emote' && !content.social.emotes.some(({ id }) => id === ask.emote)) {
    entry.fail(`names no emote ${ask.emote}.`);
  }
}

// ---------------------------------------------------------------- letters

/** What is wrong with a letter, if anything. `pnpm post` asks the same before it sends one. */
export function letterProblems({ title, lines, presents }: LetterText, content: Content): string[] {
  const { most } = content.post;
  const wrong: string[] = [];
  const text = (what: string, words: string, longest: number): void => {
    if (words.trim() === '') wrong.push(`${what} is empty.`);
    else if (words.length > longest) {
      wrong.push(`${what} has ${words.length} letters, and ${longest} fit.`);
    } else if (!DRAWABLE.test(words)) {
      const odd = [...words].filter((letter) => !DRAWABLE.test(letter));
      wrong.push(`${what} has letters the game cannot draw: ${[...new Set(odd)].join(' ')}`);
    }
  };
  text('The title', title, most.title);
  if (lines.length === 0) wrong.push('There is nothing in it.');
  if (lines.length > most.lines) wrong.push(`It has more than ${most.lines} paragraphs.`);
  lines.forEach((line, i) => {
    text(`Paragraph ${i + 1}`, line, most.line);
  });
  if (presents.length > most.presents) wrong.push(`More than ${most.presents} presents.`);
  // Two of one kind of bait would be one line too many, and two of a bobber one bobber.
  const twice = repeated(presents.map((one) => ('id' in one ? `${one.give} ${one.id}` : one.give)));
  if (twice) wrong.push(`It has ${twice} twice.`);
  for (const present of presents) wrong.push(...presentProblems(present, content));
  return wrong;
}

function presentProblems(present: Present, content: Content): string[] {
  const whole = (what: string, value: number, most: number): string[] =>
    Number.isInteger(value) && value >= 1 && value <= most
      ? []
      : [`${what}: from 1 to ${most.toLocaleString('en-GB')}.`];
  const known = (list: readonly { id: string }[], id: string): string[] =>
    list.some((one) => one.id === id)
      ? []
      : [`There is no ${present.give} "${id}". There are: ${list.map((one) => one.id).join(', ')}`];
  switch (present.give) {
    case 'coins':
      return whole('Coins', present.coins, 100_000);
    case 'bait':
      return [...known(content.baits, present.id), ...whole('Pieces of bait', present.count, 100)];
    case 'part':
      return [
        ...known([...content.parts, ...content.relics], present.id),
        ...whole('Parts', present.count, 50),
      ];
    case 'bobber':
      return known(content.bobbers.slice(1), present.id);
    case 'look':
      return known(postLooks(content), present.id);
    case 'decor':
      // A guild's trophy has a sign of its own, which no letter can write.
      return known(
        content.aquarium.decor.filter(({ id }) => !id.startsWith('trophy-')),
        present.id,
      );
    case 'fish': {
      const fish = known(content.fish, present.id);
      const { coat } = present;
      return coat !== undefined && !content.variants.coats.some(({ id }) => id === coat)
        ? [...fish, `There is no coat "${coat}".`]
        : fish;
    }
  }
}

/** Clothes that come only with a letter, by their own ids. */
export const postLooks = ({ looks }: Pick<Content, 'looks'>): { id: string; name: string }[] =>
  Object.values(looks.styles).flatMap((styles) =>
    styles.flatMap(({ name, earn }) => (earn?.by === 'post' ? [{ id: earn.thing, name }] : [])),
  );
